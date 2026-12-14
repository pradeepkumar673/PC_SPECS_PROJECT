import { evaluateCompatibility } from './compatibilityEngine.js';
import { evaluateFpsEstimate } from './fpsEstimationEngine.js';

export const OVERVIEW_ENGINE_VERSION = '1.0.0-overview';

function collectMissingFields(laptop) {
  const missing = [];
  if (laptop.gpuTgpW === null || laptop.gpuTgpW === undefined) {
    missing.push('gpuTgpW (Laptop GPU power limit unknown)');
  }
  if (!laptop.ramType) {
    missing.push('ramType (RAM speed/channel configuration undisclosed)');
  }
  if (laptop.refreshRateHz === null || laptop.refreshRateHz === undefined) {
    missing.push('refreshRateHz (Display refresh rate undisclosed)');
  }
  if (!laptop.cpu?.baseClockMhz || !laptop.cpu?.boostClockMhz) {
    missing.push('CPU clock specifications partially undisclosed');
  }
  return missing;
}

function collectSources(laptop, games) {
  const map = new Map();
  if (laptop.source?.name) {
    map.set(laptop.source.name, laptop.source);
  }
  for (const g of games) {
    if (g.source?.name) {
      map.set(g.source.name, g.source);
    }
    for (const r of g.requirements || []) {
      if (r.source?.name) {
        map.set(r.source.name, r.source);
      }
    }
  }
  return [...map.values()];
}

/**
 * Classifies one game deterministically into one of:
 *   - 'meets_target'
 *   - 'playable_with_compromises'
 *   - 'below_target'
 *   - 'insufficient_data'
 *
 * Unknown/insufficient evidence NEVER silently counts as playable OR unplayable; it is isolated
 * in 'insufficient_data' and excluded from both numerator and denominator of X of Y evaluated games.
 */
function classifySingleGame({ laptopConfiguration, game, benchmarks, context }) {
  const hardwareInput = { laptopConfiguration };
  const targetFps = Number(context.targetFps) || 60;
  const resolution = context.resolution || laptopConfiguration.displayResolution || '1920x1080';
  const preset = context.preset || 'High';

  const compatibility = evaluateCompatibility({
    hardwareInput,
    game,
    requirements: game.requirements || [],
    context: { resolution, targetFps, preference: 'balanced' },
  });

  const fps = evaluateFpsEstimate({
    hardwareInput,
    game,
    benchmarks,
    context: {
      resolution,
      preset,
      upscaling: 'none',
      frameGeneration: false,
    },
  });

  // Check if an alternate lower preset or upscaling exists when selected preset misses targetFps
  const altLowFps =
    fps.averageFps !== null && fps.averageFps < targetFps
      ? evaluateFpsEstimate({
          hardwareInput,
          game,
          benchmarks,
          context: { resolution, preset: 'Low', upscaling: 'none', frameGeneration: false },
        })
      : null;

  let group = 'insufficient_data';
  let statusReason =
    'No verified benchmark FPS measurements exist for this title on this GPU class.';
  let countsAsEvaluated = false;
  let countsAsPlayable = false;

  const playableFloor = Math.min(30, targetFps);

  if (fps.method !== 'unavailable' && fps.averageFps !== null) {
    countsAsEvaluated = true;

    if (compatibility.compatibilityKey === 'below_minimum') {
      group = 'below_target';
      statusReason = `Hardware falls below minimum requirements (${compatibility.rationale[0]}).`;
      countsAsPlayable = false;
    } else if (fps.averageFps >= targetFps) {
      group = 'meets_target';
      statusReason = `${fps.averageFps} FPS average (${fps.method}) meets >= ${targetFps} FPS target at ${resolution} ${preset}.`;
      countsAsPlayable = true;
    } else if (
      fps.averageFps >= playableFloor ||
      (altLowFps?.averageFps !== null && altLowFps?.averageFps >= targetFps)
    ) {
      group = 'playable_with_compromises';
      statusReason =
        altLowFps?.averageFps >= targetFps
          ? `Below ${targetFps} FPS at ${preset} (${fps.averageFps} FPS), but reaches ${altLowFps.averageFps} FPS at Low preset.`
          : `Reaches ${fps.averageFps} FPS (>= ${playableFloor} FPS floor), short of ${targetFps} FPS target.`;
      countsAsPlayable = context.policy === 'include_compromises';
    } else {
      group = 'below_target';
      statusReason = `Measured/estimated ${fps.averageFps} FPS falls below playable threshold (< ${playableFloor} FPS).`;
      countsAsPlayable = false;
    }
  } else if (compatibility.compatibilityKey === 'below_minimum') {
    // Hard minimum requirement failure (e.g. insufficient VRAM or RAM) rules out target even before benchmarks
    group = 'below_target';
    countsAsEvaluated = true;
    countsAsPlayable = false;
    statusReason =
      compatibility.rationale[0] ||
      'Hardware falls below minimum system requirements (FPS benchmarks unavailable).';
  }

  return {
    gameId: game.id,
    title: game.title,
    slug: game.slug,
    genres: game.genres || [],
    verificationStatus: game.verificationStatus,
    group,
    countsAsEvaluated,
    countsAsPlayable,
    statusReason,
    compatibilityCategory: compatibility.compatibilityCategory,
    compatibilityKey: compatibility.compatibilityKey,
    fpsMethod: fps.method,
    fpsConfidence: fps.confidence,
    averageFps: fps.averageFps,
    fpsRange: fps.fpsRange,
    low1PercentFps: fps.low1PercentFps,
    sampleCount: fps.sampleCount,
    evidenceUrl: `/games/${game.slug}`,
  };
}

/**
 * Pure domain builder for Step 11 Laptop Gaming Overview.
 * Strictly computes X of Y evaluated games within the disclosed catalog/filter.
 */
export function evaluateLaptopOverview({
  laptopConfiguration,
  allGames = [],
  availableGenres = [],
  benchmarks = [],
  context = {},
  evaluatedAt = new Date().toISOString(),
}) {
  if (!laptopConfiguration) {
    throw new Error('Laptop configuration is required to build overview.');
  }

  const genreFilter = context.genre ? String(context.genre).trim() : '';
  const resolution = context.resolution || laptopConfiguration.displayResolution || '1920x1080';
  const targetFps = Number(context.targetFps) || 60;
  const preset = context.preset || 'High';
  const policy = context.policy === 'include_compromises' ? 'include_compromises' : 'strict_target';

  const normalizedFilter = genreFilter.toLowerCase();
  const filteredGames = normalizedFilter
    ? allGames.filter((g) =>
        (g.genres || []).some((genre) => genre.toLowerCase() === normalizedFilter)
      )
    : allGames;

  const groups = {
    meets_target: [],
    playable_with_compromises: [],
    below_target: [],
    insufficient_data: [],
  };

  let playableCount = 0;
  let evaluatedCount = 0;
  let unknownCount = 0;

  for (const game of filteredGames) {
    const item = classifySingleGame({
      laptopConfiguration,
      game,
      benchmarks,
      context: { resolution, targetFps, preset, policy },
    });

    groups[item.group].push(item);

    if (item.countsAsEvaluated) {
      evaluatedCount += 1;
      if (item.countsAsPlayable) {
        playableCount += 1;
      }
    } else {
      unknownCount += 1;
    }
  }

  const playablePercentage =
    evaluatedCount > 0 ? Number(((playableCount / evaluatedCount) * 100).toFixed(1)) : null;

  const missingFields = collectMissingFields(laptopConfiguration);
  const sources = collectSources(laptopConfiguration, filteredGames);

  return {
    engineVersion: OVERVIEW_ENGINE_VERSION,
    evaluatedAt,
    laptop: {
      id: laptopConfiguration.id,
      exactModelCode: laptopConfiguration.exactModelCode,
      verificationStatus: laptopConfiguration.verificationStatus,
      manufacturer: laptopConfiguration.family?.manufacturer?.name || null,
      series: laptopConfiguration.family?.series || null,
      modelFamily: laptopConfiguration.family?.modelFamily || null,
      ramGb: laptopConfiguration.ramGb,
      ramType: laptopConfiguration.ramType || null,
      storageGb: laptopConfiguration.storageGb,
      displayResolution: laptopConfiguration.displayResolution,
      refreshRateHz: laptopConfiguration.refreshRateHz ?? null,
      gpuTgpW: laptopConfiguration.gpuTgpW ?? null,
      cpu: laptopConfiguration.cpu || null,
      gpu: laptopConfiguration.gpu || null,
      source: laptopConfiguration.source || null,
    },
    missingFields,
    sources,
    catalogScope: {
      totalCatalogGames: allGames.length,
      filteredCatalogGames: filteredGames.length,
      genreFilter: genreFilter || null,
      availableGenres,
      scopeDisclosure:
        'Coverage reflects ONLY evaluated games in this platform catalog/filter and NEVER implies all PC games.',
    },
    thresholdPolicy: {
      resolution,
      preset,
      targetFps,
      policy,
      policyDescription:
        policy === 'include_compromises'
          ? `Counts games meeting >= ${targetFps} FPS OR playable >= 30 FPS with preset compromises; unknown data excluded from numerator and denominator.`
          : `Counts games meeting strict >= ${targetFps} FPS with hardware passing minimum specs; unknown data excluded from numerator and denominator.`,
    },
    summary: {
      playableCount,
      evaluatedCount,
      unknownCount,
      meetsTargetCount: groups.meets_target.length,
      playableWithCompromisesCount: groups.playable_with_compromises.length,
      belowTargetCount: groups.below_target.length,
      playablePercentage,
      displayRatio: `${playableCount} of ${evaluatedCount} evaluated games`,
    },
    groups,
  };
}

/**
 * Pure side-by-side comparison across two or more laptop overview objects.
 * Never invents a single synthetic "overall hardware score".
 */
export function compareLaptopOverviews(overviews = []) {
  if (!Array.isArray(overviews) || overviews.length < 2) {
    throw new Error('At least two laptop configurations are required for comparison.');
  }

  const hardwareMatrix = overviews.map((ov) => ({
    id: ov.laptop.id,
    exactModelCode: ov.laptop.exactModelCode,
    family: `${ov.laptop.manufacturer || ''} ${ov.laptop.modelFamily || ''}`.trim(),
    verificationStatus: ov.laptop.verificationStatus,
    cpu: ov.laptop.cpu ? `${ov.laptop.cpu.vendor} ${ov.laptop.cpu.model}`.trim() : 'Unknown',
    cpuCoresThreads: ov.laptop.cpu
      ? `${ov.laptop.cpu.cores}C / ${ov.laptop.cpu.threads}T`
      : 'Unknown',
    gpu: ov.laptop.gpu ? `${ov.laptop.gpu.vendor} ${ov.laptop.gpu.model}`.trim() : 'Unknown',
    gpuDeviceClass: ov.laptop.gpu?.deviceClass || 'Unknown',
    vramGb: ov.laptop.gpu?.vramGb ?? null,
    gpuTgpW: ov.laptop.gpuTgpW ?? null,
    ramGb: ov.laptop.ramGb,
    ramType: ov.laptop.ramType || 'Unknown',
    storageGb: ov.laptop.storageGb,
    displayResolution: ov.laptop.displayResolution,
    refreshRateHz: ov.laptop.refreshRateHz ?? null,
    missingFields: ov.missingFields,
    summary: ov.summary,
  }));

  // Build game-by-game diff rows across all evaluated games present in the first overview
  const baseGames = new Map();
  for (const ov of overviews) {
    const allItems = [
      ...ov.groups.meets_target,
      ...ov.groups.playable_with_compromises,
      ...ov.groups.below_target,
      ...ov.groups.insufficient_data,
    ];
    for (const g of allItems) {
      if (!baseGames.has(g.gameId)) {
        baseGames.set(g.gameId, { gameId: g.gameId, title: g.title, slug: g.slug, perLaptop: {} });
      }
      baseGames.get(g.gameId).perLaptop[ov.laptop.id] = {
        group: g.group,
        compatibilityCategory: g.compatibilityCategory,
        averageFps: g.averageFps,
        fpsMethod: g.fpsMethod,
        confidence: g.fpsConfidence,
        statusReason: g.statusReason,
      };
    }
  }

  const gameDifferences = [...baseGames.values()].map((entry) => {
    const verdicts = overviews.map(
      (ov) => entry.perLaptop[ov.laptop.id]?.group || 'insufficient_data'
    );
    const hasDifference = new Set(verdicts).size > 1;
    return {
      ...entry,
      hasDifference,
    };
  });

  return {
    comparedCount: overviews.length,
    thresholdPolicy: overviews[0].thresholdPolicy,
    catalogScope: overviews[0].catalogScope,
    evaluatedAt: overviews[0].evaluatedAt,
    hardwareMatrix,
    gameDifferences,
    noMagicScoreDisclosure:
      'No synthetic overall hardware score is fabricated. Compare exact CPU, GPU class, VRAM, TGP wattage, and per-game evidence directly.',
  };
}
