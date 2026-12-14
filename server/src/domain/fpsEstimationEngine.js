import { analyzeBenchmarkQuality } from './benchmarkQuality.js';
import { normalizeHardwareForEvaluation } from './compatibilityEngine.js';

export const FPS_ENGINE_VERSION = '1.0.0-benchmark-hierarchy';

const PRESET_ORDER = ['low', 'medium', 'high', 'ultra'];

const CONFIDENCE_RANK = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3,
};

function lowerConfidence(current, maxAllowed) {
  const curRank = CONFIDENCE_RANK[current] ?? 0;
  const maxRank = CONFIDENCE_RANK[maxAllowed] ?? 0;
  if (curRank <= maxRank) return current;
  return maxAllowed;
}

function parseResolutionPixels(res) {
  const m = typeof res === 'string' ? res.trim().match(/^(\d{3,4})x(\d{3,4})$/) : null;
  if (!m) return null;
  return Number(m[1]) * Number(m[2]);
}

function weightedMean(items) {
  const totalWeight = items.reduce((acc, item) => acc + item.weight, 0);
  if (totalWeight <= 0) return null;
  return items.reduce((acc, item) => acc + item.value * item.weight, 0) / totalWeight;
}

function normalizeBenchmarkRecord(b) {
  return {
    ...b,
    gpuDeviceClass: b.gpuDeviceClass || b.gpu?.deviceClass || null,
    gpuTgpW: b.gpuTgpW ?? b.laptopConfiguration?.gpuTgpW ?? null,
    cpuId: b.cpuId || b.cpu?.id || b.laptopConfiguration?.cpuId || null,
    presetNormalized: String(b.preset || '')
      .trim()
      .toLowerCase(),
    upscalingNormalized: String(b.upscaling || 'none')
      .trim()
      .toLowerCase(),
    frameGeneration: Boolean(b.frameGeneration),
    pixels: parseResolutionPixels(b.resolution),
  };
}

function buildSourceReferences(records) {
  const seen = new Set();
  const refs = [];
  for (const r of records) {
    const key = `${r.id || ''}|${r.source?.id || r.sourceId || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    refs.push({
      benchmarkId: r.id || null,
      resolution: r.resolution,
      preset: r.preset,
      upscaling: r.upscaling || 'none',
      frameGeneration: Boolean(r.frameGeneration),
      averageFps: r.averageFps,
      low1PercentFps: r.low1PercentFps ?? null,
      sampleCount: r.sampleCount ?? 1,
      observedAt: r.observedAt || null,
      gameVersion: r.gameVersion || null,
      verificationStatus: r.verificationStatus || 'unverified',
      source: r.source
        ? {
            id: r.source.id || null,
            name: r.source.name,
            url: r.source.url,
            retrievedAt: r.source.retrievedAt || null,
          }
        : null,
    });
  }
  return refs;
}

function getLatestObservedIso(records) {
  let latest = 0;
  for (const r of records) {
    if (!r.observedAt) continue;
    const ms = new Date(r.observedAt).getTime();
    if (Number.isFinite(ms) && ms > latest) latest = ms;
  }
  return latest > 0 ? new Date(latest).toISOString() : null;
}

function evaluateDirectMatches({
  hw,
  exactMatches,
  targetGameVersion,
  referenceDate,
  staleDaysThreshold,
}) {
  const totalSamples = exactMatches.reduce((sum, m) => sum + (m.sampleCount || 1), 0);
  const measuredAvg = weightedMean(
    exactMatches.map((m) => ({ value: m.averageFps, weight: m.sampleCount || 1 }))
  );

  const lowRows = exactMatches.filter(
    (m) => m.low1PercentFps !== null && m.low1PercentFps !== undefined
  );
  const lowSampleCount = lowRows.reduce((sum, m) => sum + (m.sampleCount || 1), 0);
  const measuredLow1 =
    lowRows.length === exactMatches.length && lowRows.length > 0
      ? Number(
          weightedMean(
            lowRows.map((m) => ({ value: m.low1PercentFps, weight: m.sampleCount || 1 }))
          ).toFixed(1)
        )
      : null;

  const avgFpsValues = exactMatches.map((m) => m.averageFps);
  let minFps = Math.min(...avgFpsValues);
  let maxFps = Math.max(...avgFpsValues);

  let confidence = 'high';
  const differences = [];
  const caveats = [];
  let widenFactor = 0.05; // +/- 5% minimal variance for single verified observation

  // Strict check: only verified rows achieve high/medium; sample/unverified drop to low
  const hasNonVerified = exactMatches.some((m) => m.verificationStatus !== 'verified');
  if (hasNonVerified) {
    confidence = lowerConfidence(confidence, 'low');
    caveats.push(
      'Backing benchmark observations are marked sample or unverified rather than production verified.'
    );
    widenFactor = Math.max(widenFactor, 0.15);
  }

  if (totalSamples < 3) {
    confidence = lowerConfidence(confidence, 'medium');
    differences.push(`Low measured sample count (n=${totalSamples} < 3 runs).`);
    widenFactor = Math.max(widenFactor, 0.12);
  }

  // CPU mismatch check
  if (hw.cpu.id) {
    const cpuExact = exactMatches.some((m) => m.cpuId === hw.cpu.id);
    if (!cpuExact) {
      confidence = lowerConfidence(confidence, 'medium');
      differences.push('Benchmark CPU differs from target hardware CPU.');
      widenFactor = Math.max(widenFactor, 0.12);
    }
  } else {
    confidence = lowerConfidence(confidence, 'medium');
    differences.push('Hardware CPU ID is unverified; CPU bottleneck risk cannot be ruled out.');
    widenFactor = Math.max(widenFactor, 0.12);
  }

  // Laptop TGP mismatch / unknown check
  if (hw.deviceClass === 'laptop') {
    const benchTgps = exactMatches
      .map((m) => m.gpuTgpW)
      .filter((t) => t !== null && t !== undefined);

    if (hw.gpuTgpW === null || hw.gpuTgpW === undefined) {
      confidence = lowerConfidence(confidence, 'low');
      differences.push(
        'Target laptop GPU TGP is unknown; chassis wattage limits can shift FPS significantly.'
      );
      widenFactor = Math.max(widenFactor, 0.22);
    } else if (benchTgps.length === 0) {
      confidence = lowerConfidence(confidence, 'medium');
      differences.push('Matching benchmark record does not disclose measured laptop TGP.');
      widenFactor = Math.max(widenFactor, 0.15);
    } else {
      const nearestDiff = Math.min(...benchTgps.map((t) => Math.abs(t - hw.gpuTgpW)));
      if (nearestDiff > 35) {
        confidence = lowerConfidence(confidence, 'low');
        differences.push(
          `Large laptop TGP gap (${nearestDiff} W difference vs ${hw.gpuTgpW} W target).`
        );
        widenFactor = Math.max(widenFactor, 0.25);
      } else if (nearestDiff > 15) {
        confidence = lowerConfidence(confidence, 'medium');
        differences.push(`Moderate laptop TGP delta (${nearestDiff} W difference).`);
        widenFactor = Math.max(widenFactor, 0.15);
      }
    }
  }

  // Stale game version or observation age
  const staleThresholdMs = staleDaysThreshold * 24 * 60 * 60 * 1000;
  const refMs = new Date(referenceDate).getTime();
  const hasStaleAge = exactMatches.some((m) => {
    if (!m.observedAt) return false;
    return refMs - new Date(m.observedAt).getTime() > staleThresholdMs;
  });
  const hasVersionMismatch =
    targetGameVersion &&
    exactMatches.every((m) => m.gameVersion && m.gameVersion !== targetGameVersion);

  if (hasVersionMismatch) {
    confidence = lowerConfidence(confidence, 'medium');
    differences.push(
      `Measured against older game build (${exactMatches[0].gameVersion}) rather than "${targetGameVersion}".`
    );
    widenFactor = Math.max(widenFactor, 0.15);
  }
  if (hasStaleAge) {
    confidence = lowerConfidence(confidence, 'medium');
    differences.push(`Measured data is older than ${staleDaysThreshold} days.`);
    widenFactor = Math.max(widenFactor, 0.12);
  }

  if (exactMatches.length === 1 || minFps === maxFps) {
    minFps = measuredAvg * (1 - widenFactor);
    maxFps = measuredAvg * (1 + widenFactor);
  } else {
    minFps = Math.min(minFps, measuredAvg * (1 - widenFactor));
    maxFps = Math.max(maxFps, measuredAvg * (1 + widenFactor));
  }

  if (differences.length === 0) {
    differences.push('Exact verified condition match (GPU class, resolution, preset, upscaling).');
  }

  caveats.push(
    measuredLow1 !== null
      ? `1% low (${measuredLow1} FPS) is directly measured from ${lowSampleCount} verified sample(s).`
      : '1% low FPS is omitted because some matching runs did not measure frame-time lows.'
  );

  return {
    method: 'direct_benchmark',
    isMeasured: true,
    confidence,
    averageFps: Number(measuredAvg.toFixed(1)),
    fpsRange: {
      min: Math.max(1, Number(minFps.toFixed(1))),
      max: Number(maxFps.toFixed(1)),
    },
    low1PercentFps: measuredLow1,
    sampleCount: totalSamples,
    matchExplanation: `Matched ${exactMatches.length} benchmark observation(s) (${totalSamples} sample(s)) on ${hw.gpu.label || 'matching GPU'} [${hw.deviceClass}] at the requested resolution and preset.`,
    testConditionDifferences: differences,
    dataFreshness: getLatestObservedIso(exactMatches),
    sourceReferences: buildSourceReferences(exactMatches),
    caveats,
  };
}

function tryInterpolateSameGpu({ hw, sameGpuCandidates, targetPixels, targetPreset }) {
  if (sameGpuCandidates.length < 2) return null;

  // Strategy A: Resolution interpolation at the same preset (bracketing or pixel curve from >=2 points)
  const samePresetRows = sameGpuCandidates.filter(
    (m) => m.presetNormalized === targetPreset && m.pixels && m.pixels > 0
  );
  if (samePresetRows.length >= 2 && targetPixels) {
    const sorted = [...samePresetRows].sort((a, b) => a.pixels - b.pixels);
    const lower = [...sorted].reverse().find((r) => r.pixels <= targetPixels);
    const upper = sorted.find((r) => r.pixels >= targetPixels);

    if (lower && upper && lower.pixels !== upper.pixels) {
      const ratio =
        (Math.log(targetPixels) - Math.log(lower.pixels)) /
        (Math.log(upper.pixels) - Math.log(lower.pixels));
      const interpAvg = lower.averageFps + ratio * (upper.averageFps - lower.averageFps);
      const totalSamples = lower.sampleCount + upper.sampleCount;
      const spread = hw.gpuTgpW === null && hw.deviceClass === 'laptop' ? 0.22 : 0.14;
      const confidence =
        hw.gpuTgpW === null && hw.deviceClass === 'laptop'
          ? 'low'
          : totalSamples >= 4
            ? 'medium'
            : 'low';

      const diffs = [
        `Interpolated between ${lower.resolution} (${lower.averageFps} FPS) and ${upper.resolution} (${upper.averageFps} FPS) at ${targetPreset} preset.`,
      ];
      if (hw.deviceClass === 'laptop' && (hw.gpuTgpW === null || hw.gpuTgpW === undefined)) {
        diffs.push('Target laptop GPU TGP is unknown; interval widened conservatively.');
      }

      return {
        method: 'interpolation',
        isMeasured: false,
        confidence,
        averageFps: Number(interpAvg.toFixed(1)),
        fpsRange: {
          min: Math.max(1, Number((interpAvg * (1 - spread)).toFixed(1))),
          max: Number((interpAvg * (1 + spread)).toFixed(1)),
        },
        low1PercentFps: null, // NEVER predict 1% low via interpolation
        sampleCount: totalSamples,
        matchExplanation: `Interpolated from ${sorted.length} same-GPU benchmarks across resolutions at ${targetPreset} preset.`,
        testConditionDifferences: diffs,
        dataFreshness: getLatestObservedIso([lower, upper]),
        sourceReferences: buildSourceReferences([lower, upper]),
        caveats: [
          'Interpolated across verified resolution benchmarks on identical GPU hardware class.',
          '1% low FPS is omitted because non-direct predictions do not fabricate frame-time lows.',
        ],
      };
    }
  }

  // Strategy B: Preset interpolation at the target resolution across bracketing quality presets
  const sameResRows = sameGpuCandidates.filter(
    (m) => m.pixels === targetPixels && PRESET_ORDER.includes(m.presetNormalized)
  );
  const targetPresetIdx = PRESET_ORDER.indexOf(targetPreset);
  if (sameResRows.length >= 2 && targetPresetIdx !== -1) {
    const withIdx = sameResRows
      .map((r) => ({ ...r, pIdx: PRESET_ORDER.indexOf(r.presetNormalized) }))
      .sort((a, b) => a.pIdx - b.pIdx);

    const lowerPreset = [...withIdx].reverse().find((r) => r.pIdx < targetPresetIdx);
    const higherPreset = withIdx.find((r) => r.pIdx > targetPresetIdx);
    if (lowerPreset && higherPreset) {
      const ratio = (targetPresetIdx - lowerPreset.pIdx) / (higherPreset.pIdx - lowerPreset.pIdx);
      const interpAvg =
        lowerPreset.averageFps + ratio * (higherPreset.averageFps - lowerPreset.averageFps);
      const totalSamples = lowerPreset.sampleCount + higherPreset.sampleCount;
      const spread = 0.16;

      return {
        method: 'interpolation',
        isMeasured: false,
        confidence: totalSamples >= 4 ? 'medium' : 'low',
        averageFps: Number(interpAvg.toFixed(1)),
        fpsRange: {
          min: Math.max(1, Number((interpAvg * (1 - spread)).toFixed(1))),
          max: Number((interpAvg * (1 + spread)).toFixed(1)),
        },
        low1PercentFps: null,
        sampleCount: totalSamples,
        matchExplanation: `Interpolated between "${lowerPreset.preset}" (${lowerPreset.averageFps} FPS) and "${higherPreset.preset}" (${higherPreset.averageFps} FPS) presets on identical GPU class and resolution.`,
        testConditionDifferences: [
          `Interpolated preset step (${lowerPreset.preset} -> ${targetPreset} -> ${higherPreset.preset}).`,
        ],
        dataFreshness: getLatestObservedIso([lowerPreset, higherPreset]),
        sourceReferences: buildSourceReferences([lowerPreset, higherPreset]),
        caveats: [
          'Preset interpolation assumes smooth frame-time scaling between verified adjacent presets.',
          '1% low FPS is omitted because non-direct predictions do not fabricate frame-time lows.',
        ],
      };
    }
  }

  // Strategy C: Laptop GPU TGP interpolation when >=2 runs bracket target gpuTgpW
  if (hw.deviceClass === 'laptop' && hw.gpuTgpW !== null && hw.gpuTgpW !== undefined) {
    const tgpRows = sameGpuCandidates
      .filter(
        (m) =>
          m.pixels === targetPixels &&
          m.presetNormalized === targetPreset &&
          m.gpuTgpW !== null &&
          m.gpuTgpW !== undefined
      )
      .sort((a, b) => a.gpuTgpW - b.gpuTgpW);

    const lowTgp = [...tgpRows].reverse().find((r) => r.gpuTgpW <= hw.gpuTgpW);
    const highTgp = tgpRows.find((r) => r.gpuTgpW >= hw.gpuTgpW);

    if (lowTgp && highTgp && lowTgp.gpuTgpW !== highTgp.gpuTgpW) {
      const ratio = (hw.gpuTgpW - lowTgp.gpuTgpW) / (highTgp.gpuTgpW - lowTgp.gpuTgpW);
      const interpAvg = lowTgp.averageFps + ratio * (highTgp.averageFps - lowTgp.averageFps);
      const totalSamples = lowTgp.sampleCount + highTgp.sampleCount;

      return {
        method: 'interpolation',
        isMeasured: false,
        confidence: totalSamples >= 4 ? 'medium' : 'low',
        averageFps: Number(interpAvg.toFixed(1)),
        fpsRange: {
          min: Math.max(1, Number((interpAvg * 0.88).toFixed(1))),
          max: Number((interpAvg * 1.12).toFixed(1)),
        },
        low1PercentFps: null,
        sampleCount: totalSamples,
        matchExplanation: `Interpolated between ${lowTgp.gpuTgpW} W (${lowTgp.averageFps} FPS) and ${highTgp.gpuTgpW} W (${highTgp.averageFps} FPS) laptop TGP benchmarks.`,
        testConditionDifferences: [`Bracketed target laptop GPU TGP (${hw.gpuTgpW} W).`],
        dataFreshness: getLatestObservedIso([lowTgp, highTgp]),
        sourceReferences: buildSourceReferences([lowTgp, highTgp]),
        caveats: [
          'TGP interpolation requires verified bracketing wattage benchmarks on the same GPU variant.',
          '1% low FPS is omitted because non-direct predictions do not fabricate frame-time lows.',
        ],
      };
    }
  }

  return null;
}

function tryCalibratedModelEstimate({ hw, calibrationModel, context }) {
  if (
    !calibrationModel ||
    typeof calibrationModel !== 'object' ||
    calibrationModel.sampleSize < 5 ||
    typeof calibrationModel.maeFps !== 'number' ||
    typeof calibrationModel.mapePercent !== 'number' ||
    typeof calibrationModel.slope !== 'number' ||
    typeof calibrationModel.intercept !== 'number'
  ) {
    return null;
  }

  if (!hw.gpu.benchmarkScore || hw.gpu.benchmarkSource !== calibrationModel.benchmarkSource) {
    return null;
  }

  if (calibrationModel.deviceClass && calibrationModel.deviceClass !== hw.deviceClass) {
    return null;
  }

  const resMatch =
    !calibrationModel.resolution || calibrationModel.resolution === context.resolution;
  const presetMatch =
    !calibrationModel.preset ||
    calibrationModel.preset.toLowerCase() === String(context.preset || 'high').toLowerCase();

  if (!resMatch || !presetMatch) {
    return null;
  }

  const score = hw.gpu.benchmarkScore;
  if (
    (calibrationModel.minScore && score < calibrationModel.minScore) ||
    (calibrationModel.maxScore && score > calibrationModel.maxScore)
  ) {
    return null;
  }

  const predictedAvg = Math.max(1, calibrationModel.slope * score + calibrationModel.intercept);
  const errorBand = Math.max(calibrationModel.maeFps * 1.5, predictedAvg * 0.18);
  const extraTgpBand = hw.deviceClass === 'laptop' && hw.gpuTgpW === null ? 0.15 : 0;

  return {
    method: 'model_estimate',
    isMeasured: false,
    confidence: 'low',
    averageFps: Number(predictedAvg.toFixed(1)),
    fpsRange: {
      min: Math.max(1, Number((predictedAvg - errorBand * (1 + extraTgpBand)).toFixed(1))),
      max: Number((predictedAvg + errorBand * (1 + extraTgpBand)).toFixed(1)),
    },
    low1PercentFps: null,
    sampleCount: calibrationModel.sampleSize,
    matchExplanation: `Calibrated empirical regression (${calibrationModel.datasetName}, n=${calibrationModel.sampleSize}, held-out MAE=${calibrationModel.maeFps} FPS, MAPE=${calibrationModel.mapePercent}%).`,
    testConditionDifferences: [
      'Estimated from empirically calibrated GPU score regression rather than direct game benchmarks.',
      ...(hw.deviceClass === 'laptop' && hw.gpuTgpW === null
        ? ['Target laptop TGP is unknown; interval widened for thermal variance.']
        : []),
    ],
    dataFreshness: calibrationModel.documentedAt || null,
    sourceReferences: [],
    validationMetrics: {
      datasetName: calibrationModel.datasetName,
      sampleSize: calibrationModel.sampleSize,
      maeFps: calibrationModel.maeFps,
      mapePercent: calibrationModel.mapePercent,
    },
    caveats: [
      'Model estimate only — never treat calibrated predictions as measured game benchmarks.',
      '1% low FPS is omitted because no validated 1% low prediction model exists.',
    ],
  };
}

/**
 * Pure benchmark hierarchy engine enforcing:
 *   1. direct_benchmark (verified matching GPU + class + conditions)
 *   2. interpolation (comparable verified runs for the same GPU/class)
 *   3. model_estimate (ONLY with documented calibrated dataset & validation metrics)
 *   4. unavailable (honest refusal when evidence is absent or mismatches are large)
 */
export function evaluateFpsEstimate({
  hardwareInput,
  game,
  benchmarks = [],
  calibrationModel = null,
  context = {},
  referenceDate = new Date(),
  staleDaysThreshold = 365,
}) {
  const hw = normalizeHardwareForEvaluation(hardwareInput);
  if (!hw) {
    throw new Error('Hardware configuration is required for FPS estimation.');
  }

  const resolution = context.resolution || hw.displayResolution || '1920x1080';
  const preset = context.preset || 'High';
  const targetPreset = String(preset).trim().toLowerCase();
  const targetUpscaling = String(context.upscaling || 'none')
    .trim()
    .toLowerCase();
  const targetFrameGen = Boolean(context.frameGeneration);
  const targetGameVersion = context.gameVersion || null;
  const targetPixels = parseResolutionPixels(resolution);

  const qualityReport = analyzeBenchmarkQuality(benchmarks, {
    referenceDate,
    staleDaysThreshold,
    latestKnownGameVersion: targetGameVersion,
  });

  const cleanRows = qualityReport.acceptedRecords
    .map(normalizeBenchmarkRecord)
    .filter((b) => !game?.id || b.gameId === game.id);

  // Enforce strict laptop / desktop / integrated GPU isolation!
  const classMatchedRows = cleanRows.filter(
    (b) => b.gpuDeviceClass === hw.deviceClass && hw.gpu.id && b.gpuId === hw.gpu.id
  );

  const differentClassSameGpu = cleanRows.filter(
    (b) => hw.gpu.id && b.gpuId !== hw.gpu.id && b.gpuDeviceClass !== hw.deviceClass
  );
  const hasDeviceClassMismatchOnly =
    classMatchedRows.length === 0 && (cleanRows.length > 0 || differentClassSameGpu.length > 0);

  // Tier 1: Direct matching benchmark (require exact resolution, preset, upscaling, frameGeneration, and verified status)
  const verifiedClassRows = classMatchedRows.filter((b) => b.verificationStatus === 'verified');
  const directCandidates = verifiedClassRows.filter(
    (b) =>
      b.resolution === resolution &&
      b.presetNormalized === targetPreset &&
      b.upscalingNormalized === targetUpscaling &&
      b.frameGeneration === targetFrameGen
  );

  let outcome = null;

  if (directCandidates.length > 0) {
    // Check if laptop TGP mismatch is unacceptably large (> 50W) AND no closer benchmark exists
    if (hw.deviceClass === 'laptop' && hw.gpuTgpW !== null && hw.gpuTgpW !== undefined) {
      const disclosedTgps = directCandidates
        .map((m) => m.gpuTgpW)
        .filter((t) => t !== null && t !== undefined);
      const minTgpDelta =
        disclosedTgps.length > 0
          ? Math.min(...disclosedTgps.map((t) => Math.abs(t - hw.gpuTgpW)))
          : null;

      if (minTgpDelta !== null && minTgpDelta > 50) {
        outcome = {
          method: 'unavailable',
          isMeasured: false,
          confidence: 'none',
          averageFps: null,
          fpsRange: null,
          low1PercentFps: null,
          sampleCount: 0,
          matchExplanation: `Refused direct benchmark match due to extreme laptop TGP gap (${minTgpDelta} W vs ${hw.gpuTgpW} W).`,
          testConditionDifferences: [
            `Nearest benchmark differs by ${minTgpDelta} W TGP, exceeding the 50 W reliable similarity limit.`,
          ],
          dataFreshness: getLatestObservedIso(directCandidates),
          sourceReferences: [],
          caveats: [
            'Laptop GPU performance scales heavily with power budget; extreme TGP mismatches are refused rather than producing misleading numbers.',
          ],
        };
      }
    }

    if (!outcome) {
      outcome = evaluateDirectMatches({
        hw,
        exactMatches: directCandidates,
        targetGameVersion,
        referenceDate,
        staleDaysThreshold,
      });
    }
  }

  // Tier 2: Interpolation from multiple verified measurements for same GPU & device class
  if (!outcome) {
    const interpPool = verifiedClassRows.filter(
      (b) => b.upscalingNormalized === targetUpscaling && b.frameGeneration === targetFrameGen
    );
    outcome = tryInterpolateSameGpu({
      hw,
      sameGpuCandidates: interpPool,
      targetPixels,
      targetPreset,
    });
  }

  // Tier 3: Calibrated model estimate ONLY if empirical validation metrics & dataset are documented
  if (!outcome) {
    outcome = tryCalibratedModelEstimate({
      hw,
      calibrationModel,
      context: { resolution, preset },
    });
  }

  // Tier 4: Unavailable (do not fabricate FPS)
  if (!outcome) {
    const reasons = [];
    if (benchmarks.length === 0) {
      reasons.push('Zero benchmark observations are recorded for this game.');
    } else if (hasDeviceClassMismatchOnly) {
      reasons.push(
        `Existing benchmarks do not match target GPU hardware (${hw.gpu.label || 'Unknown'}) in the "${hw.deviceClass}" device class; desktop and laptop GPUs are never conflated.`
      );
    } else {
      reasons.push(
        'No verified matching benchmark, comparable interpolation set, or calibrated empirical model is available for these test conditions.'
      );
    }
    if (hw.gpu.benchmarkScore && !calibrationModel) {
      reasons.push(
        'Synthetic PassMark/GPU score scaling is disabled unless backed by an empirically calibrated dataset with held-out validation metrics.'
      );
    }

    outcome = {
      method: 'unavailable',
      isMeasured: false,
      confidence: 'none',
      averageFps: null,
      fpsRange: null,
      low1PercentFps: null,
      sampleCount: 0,
      matchExplanation: 'Insufficient benchmark evidence to produce a responsible FPS range.',
      testConditionDifferences: reasons,
      dataFreshness: getLatestObservedIso(cleanRows),
      sourceReferences: [],
      caveats: [
        'Official system requirements and synthetic GPU scores never replace empirical benchmark measurements.',
      ],
    };
  }

  return {
    engineVersion: FPS_ENGINE_VERSION,
    gameId: game?.id || null,
    context: {
      resolution,
      preset,
      upscaling: targetUpscaling,
      frameGeneration: targetFrameGen,
      gameVersion: targetGameVersion,
    },
    hardwareSummary: {
      deviceClass: hw.deviceClass,
      gpuLabel: hw.gpu.label,
      cpuLabel: hw.cpu.label,
      gpuTgpW: hw.gpuTgpW,
      verificationStatus: hw.verificationStatus,
    },
    qualityAudit: {
      totalInspected: qualityReport.totalRecords,
      acceptedCount: qualityReport.acceptedForEstimationCount,
      flaggedCount: qualityReport.flaggedCount,
      flagsByType: qualityReport.flagsByType,
    },
    ...outcome,
  };
}

/**
 * Evaluates estimation accuracy ONLY when a genuine held-out labeled test set is supplied.
 * Never reports fabricated accuracy metrics on empty or synthetic self-evaluations.
 */
export function runHeldOutValidationReport({
  heldOutRecords = [],
  trainingBenchmarks = [],
  calibrationModel = null,
}) {
  if (!Array.isArray(heldOutRecords) || heldOutRecords.length === 0) {
    return {
      status: 'unavailable',
      evaluatedCount: 0,
      coveredCount: 0,
      maeFps: null,
      mapePercent: null,
      note: 'No held-out labeled test set provided; validation accuracy metrics are omitted.',
    };
  }

  const errors = [];
  const pctErrors = [];
  const rows = [];

  for (const target of heldOutRecords) {
    const hardwareInput = target.laptopConfiguration
      ? { laptopConfiguration: target.laptopConfiguration }
      : {
          customSpecs: {
            deviceClass: target.gpuDeviceClass || target.gpu?.deviceClass || 'laptop',
            gpuId: target.gpuId,
            cpuId: target.cpuId || null,
            ramGb: target.ramGb || 16,
            vramGb: target.gpu?.vramGb ?? 8,
            gpuTgpW: target.gpuTgpW ?? null,
            displayResolution: target.resolution,
          },
          catalogGpu: target.gpu || null,
          catalogCpu: target.cpu || null,
        };

    const prediction = evaluateFpsEstimate({
      hardwareInput,
      game: { id: target.gameId },
      benchmarks: trainingBenchmarks,
      calibrationModel,
      context: {
        resolution: target.resolution,
        preset: target.preset,
        upscaling: target.upscaling || 'none',
        frameGeneration: Boolean(target.frameGeneration),
      },
    });

    if (prediction.method !== 'unavailable' && prediction.averageFps !== null) {
      const absErr = Math.abs(prediction.averageFps - target.averageFps);
      const pctErr = (absErr / Math.max(1, target.averageFps)) * 100;
      errors.push(absErr);
      pctErrors.push(pctErr);
      rows.push({
        id: target.id || null,
        actualFps: target.averageFps,
        predictedFps: prediction.averageFps,
        absError: Number(absErr.toFixed(2)),
        method: prediction.method,
      });
    }
  }

  if (errors.length === 0) {
    return {
      status: 'no_predictions_produced',
      evaluatedCount: heldOutRecords.length,
      coveredCount: 0,
      maeFps: null,
      mapePercent: null,
      note: 'Estimator honestly refused predictions across all held-out records due to insufficient matching training evidence.',
      rows: [],
    };
  }

  const maeFps = errors.reduce((a, b) => a + b, 0) / errors.length;
  const mapePercent = pctErrors.reduce((a, b) => a + b, 0) / pctErrors.length;

  return {
    status: 'computed',
    evaluatedCount: heldOutRecords.length,
    coveredCount: errors.length,
    maeFps: Number(maeFps.toFixed(2)),
    mapePercent: Number(mapePercent.toFixed(2)),
    note: `Computed over ${errors.length} predicted out of ${heldOutRecords.length} held-out labeled records.`,
    rows,
  };
}
