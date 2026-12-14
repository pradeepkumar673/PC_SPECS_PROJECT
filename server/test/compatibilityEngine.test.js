import { describe, expect, it } from 'vitest';
import {
  COMPATIBILITY_RULE_VERSION,
  describeResolutionLoad,
  evaluateCompatibility,
} from '../src/domain/compatibilityEngine.js';

const BASE_GAME = {
  id: 'game-1',
  title: 'Sample Action RPG (Dev Fixture)',
  slug: 'sample-action-rpg-dev-fixture',
  verificationStatus: 'sample',
};

const BASE_REQUIREMENTS = [
  {
    id: 'req-min',
    requirementType: 'minimum',
    cpuText: 'Sample 6-core x86_64 CPU',
    gpuText: 'Sample 6 GB VRAM GPU',
    ramGb: 16,
    storageGb: 70,
    notes: 'DEVELOPMENT SAMPLE ONLY',
    retrievedAt: '2026-12-14T00:00:00.000Z',
    source: {
      id: 'src-1',
      name: 'DEVELOPMENT_SAMPLE_FIXTURES',
      url: 'https://example.invalid/dev-fixtures',
      licenseNotes: 'SAMPLE',
      retrievedAt: '2026-12-14T00:00:00.000Z',
    },
  },
  {
    id: 'req-rec',
    requirementType: 'recommended',
    cpuText: 'Sample 8-core x86_64 CPU',
    gpuText: 'Sample 8 GB VRAM GPU',
    ramGb: 16,
    storageGb: 70,
    notes: 'DEVELOPMENT SAMPLE ONLY',
    retrievedAt: '2026-12-14T00:00:00.000Z',
    source: {
      id: 'src-1',
      name: 'DEVELOPMENT_SAMPLE_FIXTURES',
      url: 'https://example.invalid/dev-fixtures',
      licenseNotes: 'SAMPLE',
      retrievedAt: '2026-12-14T00:00:00.000Z',
    },
  },
];

const STRONG_LAPTOP = {
  laptopConfiguration: {
    id: 'cfg-strong',
    exactModelCode: 'SAMPLE-82Y90001US',
    ramGb: 16,
    storageGb: 512,
    displayResolution: '2560x1600',
    gpuTgpW: 140,
    verificationStatus: 'verified',
    cpu: {
      id: 'cpu-1',
      vendor: 'AMD',
      model: 'Ryzen 7 7840HS',
      cores: 8,
      threads: 16,
      verificationStatus: 'verified',
    },
    gpu: {
      id: 'gpu-1',
      vendor: 'NVIDIA',
      model: 'GeForce RTX 4060 Laptop GPU',
      deviceClass: 'laptop',
      vramGb: 8,
      verificationStatus: 'verified',
    },
  },
};

describe('Step 08 pure compatibilityEngine domain rules', () => {
  it('returns Meets recommended when all evaluated thresholds meet recommended and disclaims FPS', () => {
    const res = evaluateCompatibility({
      hardwareInput: STRONG_LAPTOP,
      game: BASE_GAME,
      requirements: BASE_REQUIREMENTS,
      context: { resolution: '2560x1440', targetFps: 60, preference: 'balanced' },
    });

    expect(res.ruleVersion).toBe(COMPATIBILITY_RULE_VERSION);
    expect(res.compatibilityCategory).toBe('Meets recommended');
    expect(res.compatibilityKey).toBe('meets_recommended');
    expect(res.checks.cpu.status).toBe('meets_recommended');
    expect(res.checks.ram.status).toBe('meets_recommended');
    expect(res.checks.vram.status).toBe('meets_recommended');
    expect(res.checks.storage.status).toBe('meets_recommended');
    expect(res.method).toBe('unavailable');
    expect(res.fpsEstimate.status).toBe('unavailable');
    expect(res.fpsEstimate.caveat).toMatch(/do not establish expected FPS/i);
    expect(res.context.resolutionRelativeTo1080p).toBe(1.78);
    expect(res.evidenceReferences).toHaveLength(2);
  });

  it('returns Minimum-level when hardware satisfies minimum but falls short of recommended', () => {
    const midLaptop = {
      laptopConfiguration: {
        ...STRONG_LAPTOP.laptopConfiguration,
        cpu: { ...STRONG_LAPTOP.laptopConfiguration.cpu, cores: 6, threads: 12 },
        gpu: { ...STRONG_LAPTOP.laptopConfiguration.gpu, vramGb: 6 },
      },
    };

    const res = evaluateCompatibility({
      hardwareInput: midLaptop,
      game: BASE_GAME,
      requirements: BASE_REQUIREMENTS,
      context: { resolution: '1920x1080', targetFps: 60 },
    });

    expect(res.compatibilityCategory).toBe('Minimum-level');
    expect(res.checks.cpu.status).toBe('meets_minimum');
    expect(res.checks.vram.status).toBe('meets_minimum');
  });

  it('returns Below minimum when RAM or VRAM falls below minimum requirement', () => {
    const lowVramRes = evaluateCompatibility({
      hardwareInput: {
        laptopConfiguration: {
          ...STRONG_LAPTOP.laptopConfiguration,
          gpuTgpW: null,
          gpu: {
            id: 'gpu-igpu',
            vendor: 'AMD',
            model: 'Radeon 780M',
            deviceClass: 'integrated',
            vramGb: 2,
          },
        },
      },
      game: BASE_GAME,
      requirements: BASE_REQUIREMENTS,
    });

    expect(lowVramRes.compatibilityCategory).toBe('Below minimum');
    expect(lowVramRes.checks.vram.status).toBe('below_minimum');

    const lowRamRes = evaluateCompatibility({
      hardwareInput: {
        customSpecs: {
          deviceClass: 'laptop',
          cpuLabel: 'Custom CPU',
          gpuLabel: 'Custom GPU',
          ramGb: 8,
          vramGb: 8,
          displayResolution: '1920x1080',
        },
      },
      game: BASE_GAME,
      requirements: BASE_REQUIREMENTS,
    });

    expect(lowRamRes.compatibilityCategory).toBe('Below minimum');
    expect(lowRamRes.checks.ram.status).toBe('below_minimum');
  });

  it('returns Insufficient data (never a false positive) when CPU or GPU equivalence is unknown', () => {
    const unmatchedReq = [
      {
        ...BASE_REQUIREMENTS[0],
        cpuText: 'Intel Core i7-10700K',
        gpuText: 'NVIDIA GeForce RTX 2070 Super',
      },
    ];

    const res = evaluateCompatibility({
      hardwareInput: STRONG_LAPTOP,
      game: BASE_GAME,
      requirements: unmatchedReq,
    });

    expect(res.compatibilityCategory).toBe('Insufficient data');
    expect(res.confidence).toBe('none');
    expect(res.checks.cpu.status).toBe('unknown');
    expect(res.checks.gpu.status).toBe('unknown');
    expect(res.missingDataWarnings.length).toBeGreaterThan(0);

    // Manual specs missing CPU/GPU cores or equivalence
    const unknownManual = evaluateCompatibility({
      hardwareInput: {
        customSpecs: {
          deviceClass: 'laptop',
          cpuLabel: 'Manual Unknown CPU',
          gpuLabel: 'Manual Unknown GPU',
          ramGb: 16,
          vramGb: 8,
          displayResolution: '1920x1080',
        },
      },
      game: BASE_GAME,
      requirements: BASE_REQUIREMENTS,
    });

    expect(unknownManual.compatibilityCategory).toBe('Insufficient data');
    expect(unknownManual.checks.cpu.status).toBe('unknown');
  });

  it('returns Insufficient data when official game requirements are missing', () => {
    const res = evaluateCompatibility({
      hardwareInput: STRONG_LAPTOP,
      game: BASE_GAME,
      requirements: [],
    });

    expect(res.compatibilityCategory).toBe('Insufficient data');
    expect(res.confidence).toBe('none');
    expect(res.missingDataWarnings).toContain(
      'No official PC minimum or recommended requirements are recorded for this game yet.'
    );
  });

  it('produces identical deterministic output for identical inputs and scales resolution context', () => {
    const first = evaluateCompatibility({
      hardwareInput: STRONG_LAPTOP,
      game: BASE_GAME,
      requirements: BASE_REQUIREMENTS,
      context: { resolution: '3840x2160', targetFps: 60, preference: 'quality' },
    });
    const second = evaluateCompatibility({
      hardwareInput: STRONG_LAPTOP,
      game: BASE_GAME,
      requirements: BASE_REQUIREMENTS,
      context: { resolution: '3840x2160', targetFps: 60, preference: 'quality' },
    });

    expect(first).toEqual(second);
    expect(describeResolutionLoad('3840x2160').relativeTo1080p).toBe(4);
  });
});
