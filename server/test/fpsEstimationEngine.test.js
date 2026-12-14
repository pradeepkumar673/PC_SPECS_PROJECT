import { describe, expect, it } from 'vitest';
import { analyzeBenchmarkQuality } from '../src/domain/benchmarkQuality.js';
import {
  evaluateFpsEstimate,
  FPS_ENGINE_VERSION,
  runHeldOutValidationReport,
} from '../src/domain/fpsEstimationEngine.js';

const LAPTOP_4060 = {
  laptopConfiguration: {
    id: 'cfg-4060-140w',
    exactModelCode: 'TEST-LEGION-4060',
    ramGb: 16,
    storageGb: 512,
    displayResolution: '1920x1080',
    gpuTgpW: 140,
    verificationStatus: 'verified',
    cpu: {
      id: 'cpu-7840hs',
      vendor: 'AMD',
      model: 'Ryzen 7 7840HS',
      cores: 8,
      threads: 16,
      verificationStatus: 'verified',
    },
    gpu: {
      id: 'gpu-4060-laptop',
      vendor: 'NVIDIA',
      model: 'GeForce RTX 4060 Laptop GPU',
      deviceClass: 'laptop',
      vramGb: 8,
      benchmarkScore: 10500,
      benchmarkSource: '3dmark_timespy',
      verificationStatus: 'verified',
    },
  },
};

const SOURCE_VERIFIED = {
  id: 'src-verified',
  name: 'TEST_CURATED_BENCHMARK',
  url: 'https://example.invalid/curated-bench',
  retrievedAt: '2026-12-10T00:00:00.000Z',
};

function makeBench(overrides = {}) {
  return {
    id: `b-${Math.random().toString(36).slice(2, 8)}`,
    gameId: 'game-1',
    gpuId: 'gpu-4060-laptop',
    gpuDeviceClass: 'laptop',
    cpuId: 'cpu-7840hs',
    laptopConfigurationId: 'cfg-4060-140w',
    gpuTgpW: 140,
    gameVersion: '2.1',
    resolution: '1920x1080',
    preset: 'High',
    upscaling: 'none',
    frameGeneration: false,
    averageFps: 74,
    low1PercentFps: 58,
    sampleCount: 4,
    observedAt: '2026-12-10T00:00:00.000Z',
    verificationStatus: 'verified',
    source: SOURCE_VERIFIED,
    ...overrides,
  };
}

describe('Step 09 FPS Estimation Hierarchy & Data Integrity', () => {
  it('ranks direct_benchmark > interpolation > model_estimate > unavailable cleanly', () => {
    const benchmarks = [
      makeBench({ id: 'b-1080', resolution: '1920x1080', averageFps: 84, low1PercentFps: 66 }),
      makeBench({ id: 'b-4k', resolution: '3840x2160', averageFps: 34, low1PercentFps: 27 }),
    ];

    const calibration = {
      datasetName: 'Calibrated Test Curve v1',
      benchmarkSource: '3dmark_timespy',
      deviceClass: 'laptop',
      sampleSize: 20,
      maeFps: 5.5,
      mapePercent: 8.2,
      slope: 0.006,
      intercept: 10,
      minScore: 4000,
      maxScore: 22000,
      resolution: '1920x1080',
      preset: 'Low',
      documentedAt: '2026-12-01T00:00:00.000Z',
    };

    // 1. Direct match wins over interpolation & model
    const direct = evaluateFpsEstimate({
      hardwareInput: LAPTOP_4060,
      game: { id: 'game-1' },
      benchmarks,
      calibrationModel: calibration,
      context: { resolution: '1920x1080', preset: 'High', gameVersion: '2.1' },
      referenceDate: '2026-12-14T00:00:00.000Z',
    });
    expect(direct.engineVersion).toBe(FPS_ENGINE_VERSION);
    expect(direct.method).toBe('direct_benchmark');
    expect(direct.isMeasured).toBe(true);
    expect(direct.confidence).toBe('high');
    expect(direct.low1PercentFps).toBe(66);

    // 2. Missing 2560x1440 at High interpolates cleanly between 1080p and 4K, without 1% low
    const interp = evaluateFpsEstimate({
      hardwareInput: LAPTOP_4060,
      game: { id: 'game-1' },
      benchmarks,
      calibrationModel: calibration,
      context: { resolution: '2560x1440', preset: 'High' },
      referenceDate: '2026-12-14T00:00:00.000Z',
    });
    expect(interp.method).toBe('interpolation');
    expect(interp.isMeasured).toBe(false);
    expect(interp.averageFps).toBeGreaterThan(34);
    expect(interp.averageFps).toBeLessThan(84);
    expect(interp.low1PercentFps).toBeNull();

    // 3. Calibrated model applies ONLY when calibrated dataset covers resolution/preset & no bench exists
    const modelEst = evaluateFpsEstimate({
      hardwareInput: LAPTOP_4060,
      game: { id: 'game-1' },
      benchmarks: [],
      calibrationModel: calibration,
      context: { resolution: '1920x1080', preset: 'Low' },
    });
    expect(modelEst.method).toBe('model_estimate');
    expect(modelEst.confidence).toBe('low');
    expect(modelEst.low1PercentFps).toBeNull();
    expect(modelEst.validationMetrics.maeFps).toBe(5.5);

    // 4. Without calibration or benchmarks -> strictly unavailable (no uncalibrated score scaling)
    const noData = evaluateFpsEstimate({
      hardwareInput: LAPTOP_4060,
      game: { id: 'game-1' },
      benchmarks: [],
      calibrationModel: null,
      context: { resolution: '1920x1080', preset: 'High' },
    });
    expect(noData.method).toBe('unavailable');
    expect(noData.confidence).toBe('none');
    expect(noData.averageFps).toBeNull();
    expect(noData.fpsRange).toBeNull();
  });

  it('refuses desktop benchmarks for laptop GPUs and guards unknown/extreme TGP, stale build, and low samples', () => {
    const desktopOnly = [
      makeBench({ gpuId: 'gpu-4060-desktop', gpuDeviceClass: 'desktop', averageFps: 90 }),
    ];

    const mismatch = evaluateFpsEstimate({
      hardwareInput: LAPTOP_4060,
      game: { id: 'game-1' },
      benchmarks: desktopOnly,
      context: { resolution: '1920x1080', preset: 'High' },
    });
    expect(mismatch.method).toBe('unavailable');
    expect(mismatch.testConditionDifferences.join(' ')).toMatch(/desktop and laptop GPUs/i);

    // Unknown TGP lowers confidence to low and widens range
    const unknownTgpRig = {
      laptopConfiguration: { ...LAPTOP_4060.laptopConfiguration, gpuTgpW: null },
    };
    const unknownTgpRes = evaluateFpsEstimate({
      hardwareInput: unknownTgpRig,
      game: { id: 'game-1' },
      benchmarks: [makeBench({ averageFps: 80 })],
      context: { resolution: '1920x1080', preset: 'High' },
      referenceDate: '2026-12-14T00:00:00.000Z',
    });
    expect(unknownTgpRes.confidence).toBe('low');
    expect(unknownTgpRes.fpsRange.max - unknownTgpRes.fpsRange.min).toBeGreaterThan(25);

    // Extreme TGP gap (> 50W, e.g., 45W ultrabook vs 140W benchmark) refuses match
    const lowWattLaptop = {
      laptopConfiguration: { ...LAPTOP_4060.laptopConfiguration, gpuTgpW: 45 },
    };
    const refusedTgp = evaluateFpsEstimate({
      hardwareInput: lowWattLaptop,
      game: { id: 'game-1' },
      benchmarks: [makeBench({ gpuTgpW: 140 })],
      context: { resolution: '1920x1080', preset: 'High' },
      referenceDate: '2026-12-14T00:00:00.000Z',
    });
    expect(refusedTgp.method).toBe('unavailable');
    expect(refusedTgp.matchExplanation).toMatch(/extreme laptop TGP gap/i);

    // Stale version + low sample count drops confidence
    const staleAndSparse = evaluateFpsEstimate({
      hardwareInput: LAPTOP_4060,
      game: { id: 'game-1' },
      benchmarks: [makeBench({ sampleCount: 1, gameVersion: '1.0' })],
      context: { resolution: '1920x1080', preset: 'High', gameVersion: '2.5' },
      referenceDate: '2026-12-14T00:00:00.000Z',
    });
    expect(staleAndSparse.confidence).toBe('medium');
    expect(staleAndSparse.testConditionDifferences.join(' ')).toMatch(/Low measured sample count/i);
    expect(staleAndSparse.testConditionDifferences.join(' ')).toMatch(/older game build/i);
  });

  it('flags impossible values, duplicates, inconsistent units, outliers, pending user reports, and stale versions', () => {
    const dirtyRecords = [
      makeBench({ id: 'clean-1', averageFps: 80 }),
      makeBench({ id: 'clean-2', averageFps: 82, observedAt: '2026-12-11T00:00:00.000Z' }),
      makeBench({ id: 'dup-1', averageFps: 80 }),
      makeBench({ id: 'bad-low1', averageFps: 60, low1PercentFps: 90 }),
      makeBench({ id: 'bad-res', resolution: ' 1920x1080 ', preset: 'TurboMega' }),
      makeBench({ id: 'outlier-high', averageFps: 250, observedAt: '2026-12-12T00:00:00.000Z' }),
      makeBench({
        id: 'stale-old',
        gameVersion: '0.9',
        averageFps: 79,
        observedAt: '2024-01-01T00:00:00.000Z',
      }),
      {
        id: 'community-pending',
        gameId: 'game-1',
        gpuId: 'gpu-4060-laptop',
        gpuDeviceClass: 'laptop',
        resolution: '1920x1080',
        preset: 'High',
        averageFps: 190,
        moderationStatus: 'pending',
        observedAt: '2026-12-13T00:00:00.000Z',
      },
    ];

    const quality = analyzeBenchmarkQuality(dirtyRecords, {
      referenceDate: '2026-12-14T00:00:00.000Z',
      latestKnownGameVersion: '2.1',
    });

    expect(quality.totalRecords).toBe(8);
    expect(quality.flagsByType.impossible_value).toBeGreaterThanOrEqual(1);
    expect(quality.flagsByType.inconsistent_units).toBeGreaterThanOrEqual(1);
    expect(quality.flagsByType.duplicate_run).toBeGreaterThanOrEqual(1);
    expect(quality.flagsByType.outlier).toBeGreaterThanOrEqual(1);
    expect(quality.flagsByType.suspicious_user_report).toBeGreaterThanOrEqual(1);
    expect(quality.flagsByType.stale_game_version).toBeGreaterThanOrEqual(1);
    expect(quality.flaggedRecords).toHaveLength(6);
    expect(quality.acceptedForEstimationCount).toBe(3);
  });

  it('computes MAE and MAPE only when a genuine held-out labeled test set exists', () => {
    const emptyReport = runHeldOutValidationReport({ heldOutRecords: [] });
    expect(emptyReport.status).toBe('unavailable');
    expect(emptyReport.maeFps).toBeNull();

    const training = [
      makeBench({ id: 'tr-1080', resolution: '1920x1080', averageFps: 90, low1PercentFps: 70 }),
      makeBench({ id: 'tr-4k', resolution: '3840x2160', averageFps: 30, low1PercentFps: 24 }),
    ];
    const heldOut = [
      makeBench({
        id: 'ho-1440',
        resolution: '2560x1440',
        averageFps: 60,
        gpu: LAPTOP_4060.laptopConfiguration.gpu,
        laptopConfiguration: LAPTOP_4060.laptopConfiguration,
      }),
    ];

    const report = runHeldOutValidationReport({
      heldOutRecords: heldOut,
      trainingBenchmarks: training,
    });

    expect(report.status).toBe('computed');
    expect(report.coveredCount).toBe(1);
    expect(typeof report.maeFps).toBe('number');
    expect(typeof report.mapePercent).toBe('number');
  });
});
