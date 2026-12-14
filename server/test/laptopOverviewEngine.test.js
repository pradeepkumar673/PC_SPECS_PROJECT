import { describe, expect, it } from 'vitest';
import {
  compareLaptopOverviews,
  evaluateLaptopOverview,
  OVERVIEW_ENGINE_VERSION,
} from '../src/domain/laptopOverviewEngine.js';

const LAPTOP_A = {
  id: 'cfg-140w',
  exactModelCode: 'SAMPLE-82Y90001US',
  ramGb: 16,
  ramType: 'DDR5-5600',
  storageGb: 512,
  displayResolution: '1920x1080',
  refreshRateHz: 165,
  gpuTgpW: 140,
  verificationStatus: 'verified',
  family: { series: 'Legion', modelFamily: 'Legion 5', manufacturer: { name: 'Lenovo' } },
  cpu: {
    id: 'cpu-1',
    vendor: 'AMD',
    model: 'Ryzen 7 7840HS',
    cores: 8,
    threads: 16,
    baseClockMhz: 3800,
    boostClockMhz: 5100,
    verificationStatus: 'verified',
  },
  gpu: {
    id: 'gpu-4060',
    vendor: 'NVIDIA',
    model: 'RTX 4060 Laptop',
    deviceClass: 'laptop',
    vramGb: 8,
    verificationStatus: 'verified',
  },
  source: { id: 's1', name: 'CURATED_HW', url: 'https://example.invalid/hw' },
};

const LAPTOP_B_NO_TGP = {
  ...LAPTOP_A,
  id: 'cfg-notgp',
  exactModelCode: 'SAMPLE-GA402XV-G14',
  ramType: null,
  refreshRateHz: null,
  gpuTgpW: null,
  gpu: {
    id: 'gpu-780m',
    vendor: 'AMD',
    model: 'Radeon 780M Integrated',
    deviceClass: 'integrated',
    vramGb: 2,
    verificationStatus: 'verified',
  },
};

const SRC_BENCH = { id: 'sb1', name: 'BENCH_SRC', url: 'https://example.invalid/bench' };

const FIXTURE_GAMES = [
  {
    id: 'g1',
    title: 'Esports Arena',
    slug: 'esports-arena',
    genres: ['Esports', 'Action'],
    verificationStatus: 'verified',
    requirements: [
      {
        id: 'r1',
        requirementType: 'minimum',
        cpuText: '4-core CPU',
        gpuText: '4 GB VRAM GPU',
        ramGb: 8,
        storageGb: 40,
        source: SRC_BENCH,
      },
    ],
  },
  {
    id: 'g2',
    title: 'Apex Racing Sim',
    slug: 'apex-racing-sim',
    genres: ['Racing', 'Simulation'],
    verificationStatus: 'verified',
    requirements: [
      {
        id: 'r2',
        requirementType: 'minimum',
        cpuText: '6-core CPU',
        gpuText: '6 GB VRAM GPU',
        ramGb: 16,
        storageGb: 60,
        source: SRC_BENCH,
      },
    ],
  },
  {
    id: 'g3',
    title: 'Heavy Raytraced Epic',
    slug: 'heavy-raytraced-epic',
    genres: ['Action', 'RPG'],
    verificationStatus: 'verified',
    requirements: [
      {
        id: 'r3',
        requirementType: 'minimum',
        cpuText: '8-core CPU',
        gpuText: '8 GB VRAM GPU',
        ramGb: 16,
        storageGb: 100,
        source: SRC_BENCH,
      },
    ],
  },
  {
    id: 'g4',
    title: 'Undocumented Indie',
    slug: 'undocumented-indie',
    genres: ['Indie'],
    verificationStatus: 'unverified',
    requirements: [],
  },
  {
    id: 'g5',
    title: 'Another Unknown RPG',
    slug: 'another-unknown-rpg',
    genres: ['RPG'],
    verificationStatus: 'unverified',
    requirements: [
      {
        id: 'r5',
        requirementType: 'minimum',
        cpuText: '6-core CPU',
        gpuText: '6 GB VRAM GPU',
        ramGb: 16,
        storageGb: 50,
        source: SRC_BENCH,
      },
    ],
  },
];

const FIXTURE_BENCHMARKS = [
  // g1: 95 FPS (meets 60 FPS & 90 FPS target)
  {
    id: 'b1',
    gameId: 'g1',
    gpuId: 'gpu-4060',
    gpuDeviceClass: 'laptop',
    gpuTgpW: 140,
    resolution: '1920x1080',
    preset: 'High',
    upscaling: 'none',
    frameGeneration: false,
    averageFps: 95,
    low1PercentFps: 74,
    sampleCount: 4,
    observedAt: '2026-12-10T00:00:00.000Z',
    verificationStatus: 'verified',
    source: SRC_BENCH,
  },
  // g2: 72 FPS (meets 60 FPS, compromises or below at 90 FPS)
  {
    id: 'b2',
    gameId: 'g2',
    gpuId: 'gpu-4060',
    gpuDeviceClass: 'laptop',
    gpuTgpW: 140,
    resolution: '1920x1080',
    preset: 'High',
    upscaling: 'none',
    frameGeneration: false,
    averageFps: 72,
    low1PercentFps: 55,
    sampleCount: 4,
    observedAt: '2026-12-10T00:00:00.000Z',
    verificationStatus: 'verified',
    source: SRC_BENCH,
  },
  // g3: 24 FPS at High (<30 FPS floor -> below_target)
  {
    id: 'b3',
    gameId: 'g3',
    gpuId: 'gpu-4060',
    gpuDeviceClass: 'laptop',
    gpuTgpW: 140,
    resolution: '1920x1080',
    preset: 'High',
    upscaling: 'none',
    frameGeneration: false,
    averageFps: 24,
    low1PercentFps: 18,
    sampleCount: 4,
    observedAt: '2026-12-10T00:00:00.000Z',
    verificationStatus: 'verified',
    source: SRC_BENCH,
  },
];

describe('Step 11 Laptop Gaming Overview & Side-by-Side Comparison', () => {
  it('calculates X of Y evaluated games strictly excluding unknown games from numerator & denominator', () => {
    const overview = evaluateLaptopOverview({
      laptopConfiguration: LAPTOP_A,
      allGames: FIXTURE_GAMES,
      availableGenres: ['Action', 'Esports', 'Indie', 'RPG', 'Racing', 'Simulation'],
      benchmarks: FIXTURE_BENCHMARKS,
      context: { resolution: '1920x1080', targetFps: 60, preset: 'High', policy: 'strict_target' },
      evaluatedAt: '2026-12-14T12:00:00.000Z',
    });

    expect(overview.engineVersion).toBe(OVERVIEW_ENGINE_VERSION);
    expect(overview.summary.playableCount).toBe(2); // g1, g2
    expect(overview.summary.evaluatedCount).toBe(3); // g1, g2, g3 (excludes g4 & g5!)
    expect(overview.summary.unknownCount).toBe(2); // g4 & g5 excluded cleanly
    expect(overview.summary.playablePercentage).toBe(66.7); // 2/3 = 66.7%, NOT 2/5 = 40%!
    expect(overview.summary.displayRatio).toBe('2 of 3 evaluated games');
    expect(overview.groups.meets_target).toHaveLength(2);
    expect(overview.groups.below_target).toHaveLength(1);
    expect(overview.groups.insufficient_data).toHaveLength(2);
    expect(overview.catalogScope.scopeDisclosure).toMatch(/NEVER implies all PC games/i);
  });

  it('updates counts dynamically when targetFps, compromise policy, and genre filter change', () => {
    // Raising target to 90 FPS moves g2 (72 FPS) into playable_with_compromises
    const strict90 = evaluateLaptopOverview({
      laptopConfiguration: LAPTOP_A,
      allGames: FIXTURE_GAMES,
      benchmarks: FIXTURE_BENCHMARKS,
      context: { resolution: '1920x1080', targetFps: 90, preset: 'High', policy: 'strict_target' },
    });
    expect(strict90.summary.meetsTargetCount).toBe(1);
    expect(strict90.summary.playableWithCompromisesCount).toBe(1);
    expect(strict90.summary.playableCount).toBe(1);
    expect(strict90.summary.evaluatedCount).toBe(3);
    expect(strict90.summary.playablePercentage).toBe(33.3);

    // Compromise-inclusive policy at 90 FPS includes g2 cleanly
    const comp90 = evaluateLaptopOverview({
      laptopConfiguration: LAPTOP_A,
      allGames: FIXTURE_GAMES,
      benchmarks: FIXTURE_BENCHMARKS,
      context: {
        resolution: '1920x1080',
        targetFps: 90,
        preset: 'High',
        policy: 'include_compromises',
      },
    });
    expect(comp90.summary.playableCount).toBe(2);
    expect(comp90.summary.playablePercentage).toBe(66.7);

    // Genre filter = Racing isolates Apex Racing Sim (1 of 1 evaluated games = 100%)
    const racingOnly = evaluateLaptopOverview({
      laptopConfiguration: LAPTOP_A,
      allGames: FIXTURE_GAMES,
      benchmarks: FIXTURE_BENCHMARKS,
      context: { genre: 'Racing', targetFps: 60 },
    });
    expect(racingOnly.catalogScope.filteredCatalogGames).toBe(1);
    expect(racingOnly.summary.displayRatio).toBe('1 of 1 evaluated games');
    expect(racingOnly.summary.playablePercentage).toBe(100);
  });

  it('compares multiple variants, highlights missing TGP/RAM fields, and omits any magic score', () => {
    const ovA = evaluateLaptopOverview({
      laptopConfiguration: LAPTOP_A,
      allGames: FIXTURE_GAMES,
      benchmarks: FIXTURE_BENCHMARKS,
      context: { targetFps: 60 },
    });
    const ovB = evaluateLaptopOverview({
      laptopConfiguration: LAPTOP_B_NO_TGP,
      allGames: FIXTURE_GAMES,
      benchmarks: FIXTURE_BENCHMARKS,
      context: { targetFps: 60 },
    });

    const comparison = compareLaptopOverviews([ovA, ovB]);
    expect(comparison.comparedCount).toBe(2);
    expect(comparison.hardwareMatrix[0].gpuTgpW).toBe(140);
    expect(comparison.hardwareMatrix[1].gpuTgpW).toBeNull();
    expect(comparison.hardwareMatrix[1].missingFields.join(' ')).toMatch(/gpuTgpW/i);
    expect(comparison.noMagicScoreDisclosure).toMatch(/No synthetic overall hardware score/i);
    // g1 differs: meets_target on 4060 vs below_target (2GB VRAM < 4GB min) on 780M
    const g1Diff = comparison.gameDifferences.find((d) => d.gameId === 'g1');
    expect(g1Diff.hasDifference).toBe(true);
    expect(g1Diff.perLaptop['cfg-140w'].group).toBe('meets_target');
    expect(g1Diff.perLaptop['cfg-notgp'].group).toBe('below_target');
  });
});
