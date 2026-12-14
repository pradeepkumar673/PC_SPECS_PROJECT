import { describe, expect, it } from 'vitest';
import {
  evaluateSettingsRecommendations,
  SETTINGS_RULE_VERSION,
} from '../src/domain/settingsRecommendationEngine.js';

const SETTING_PROFILES = [
  {
    settingKey: 'texture_quality',
    displayName: 'Texture Quality',
    settingType: 'enum',
    allowedValuesJson: { values: ['Low', 'Medium', 'High', 'Ultra'], minVramForHigh: 8 },
    performanceImpact: 'medium',
    visualImpact: 'high',
    ruleVersion: '1.0.0',
  },
  {
    settingKey: 'volumetric_fog',
    displayName: 'Volumetric Fog',
    settingType: 'enum',
    allowedValuesJson: { values: ['Low', 'Medium', 'High'] },
    performanceImpact: 'high',
    visualImpact: 'low',
    ruleVersion: '1.0.0',
  },
  {
    settingKey: 'ray_traced_reflections',
    displayName: 'Ray-Traced Reflections',
    settingType: 'toggle',
    allowedValuesJson: {
      values: ['Off', 'On'],
      requiredTechnology: 'ray_tracing',
      minVramForHigh: 8,
    },
    performanceImpact: 'critical',
    visualImpact: 'medium',
    ruleVersion: '1.0.0',
  },
  {
    settingKey: 'upscaling_mode',
    displayName: 'Upscaling Mode',
    settingType: 'enum',
    allowedValuesJson: { values: ['Native', 'DLSS Quality', 'FSR Quality'] },
    performanceImpact: 'high',
    visualImpact: 'low',
    ruleVersion: '1.0.0',
  },
  {
    settingKey: 'frame_generation',
    displayName: 'DLSS Frame Generation',
    settingType: 'toggle',
    allowedValuesJson: { values: ['Off', 'On'], requiredTechnology: 'frame_generation' },
    performanceImpact: 'high',
    visualImpact: 'low',
    ruleVersion: '1.0.0',
  },
];

const RTX_4060_HW = {
  laptopConfiguration: {
    id: 'cfg-4060',
    gpuTgpW: 140,
    ramGb: 16,
    verificationStatus: 'verified',
    gpu: {
      vendor: 'NVIDIA',
      model: 'GeForce RTX 4060 Laptop GPU',
      deviceClass: 'laptop',
      vramGb: 8,
      architecture: 'Ada Lovelace',
    },
  },
};

const AMD_4GB_HW = {
  customSpecs: {
    deviceClass: 'laptop',
    gpuLabel: 'AMD Radeon RX 6500M',
    ramGb: 16,
    vramGb: 4,
    gpuTgpW: 50,
  },
};

describe('Step 10 Settings Recommendation Engine', () => {
  it('handles missing game settings catalog with an explicit general heuristic baseline', () => {
    const res = evaluateSettingsRecommendations({
      hardwareInput: RTX_4060_HW,
      game: { id: 'game-empty', title: 'Uncatalogued Game' },
      settingProfiles: [],
      rules: [],
      context: { resolution: '1920x1080', targetFps: 60, preference: 'balanced' },
    });

    expect(res.ruleVersion).toBe(SETTINGS_RULE_VERSION);
    expect(res.profileAvailable).toBe(false);
    expect(res.isHeuristicBaseline).toBe(true);
    expect(res.recommendationMode).toBe('heuristic_baseline');
    expect(res.warnings[0]).toMatch(/not a benchmark-proven optimum/i);
  });

  it('excludes unsupported DLSS, Frame Generation, and RT on 4 GB AMD GPU and enforces VRAM ceiling', () => {
    const res = evaluateSettingsRecommendations({
      hardwareInput: AMD_4GB_HW,
      game: { id: 'game-1' },
      settingProfiles: SETTING_PROFILES,
      rules: [],
      context: {
        resolution: '1920x1080',
        targetFps: 60,
        preference: 'quality',
        overrides: {
          upscaling_mode: 'DLSS Quality',
          frame_generation: 'On',
          ray_traced_reflections: 'On',
        },
      },
    });

    expect(res.excludedUnsupportedTechnologies.map((e) => e.settingKey)).toContain(
      'ray_traced_reflections'
    );
    expect(res.excludedUnsupportedTechnologies.map((e) => e.settingKey)).toContain(
      'frame_generation'
    );
    expect(res.excludedUnsupportedTechnologies.map((e) => e.settingKey)).toContain(
      'upscaling_mode'
    );

    const tex = res.recommendations.find((r) => r.settingKey === 'texture_quality');
    expect(['Low', 'Medium']).toContain(tex.recommendedValue);

    const fg = res.recommendations.find((r) => r.settingKey === 'frame_generation');
    expect(fg.recommendedValue).toBe('Off');
    expect(res.warnings.join(' ')).toMatch(/unsupported/i);
  });

  it('steps down heavy settings when target FPS is missed and ranks evidence-backed rules distinctly', () => {
    const res = evaluateSettingsRecommendations({
      hardwareInput: RTX_4060_HW,
      game: { id: 'game-1' },
      settingProfiles: SETTING_PROFILES,
      rules: [
        {
          conditionsJson: { settingKey: 'volumetric_fog', requiresTargetFpsMissed: true },
          recommendedValue: 'Low',
          rationale:
            'Verified benchmark delta shows Volumetric Fog Low recovers frame budget with minimal visual loss.',
          evidenceBenchmarkIds: ['bench-verified-1'],
          ruleVersion: '1.1.0-ev',
        },
        {
          conditionsJson: { settingKey: 'upscaling_mode', requiresDlss: true },
          recommendedValue: 'DLSS Quality',
          rationale: 'DLSS Quality validated at 1440p.',
          evidenceBenchmarkIds: ['bench-verified-1'],
          ruleVersion: '1.1.0-ev',
        },
      ],
      benchmarks: [{ id: 'bench-verified-1' }],
      fpsEstimate: { method: 'direct_benchmark', averageFps: 52, fpsRange: { min: 48, max: 56 } },
      context: {
        resolution: '2560x1440',
        targetFps: 60,
        preference: 'balanced',
        overrides: { frame_generation: 'On' },
      },
    });

    expect(res.recommendationMode).toBe('evidence_backed');
    expect(res.isHeuristicBaseline).toBe(false);

    const fog = res.recommendations.find((r) => r.settingKey === 'volumetric_fog');
    expect(fog.isEvidenceBacked).toBe(true);
    expect(fog.recommendedValue).toBe('Low');
    expect(fog.confidence).toBe('high');
    expect(fog.evidenceBenchmarkIds).toEqual(['bench-verified-1']);

    // Frame generation enabled distinguishes frame-gen from rendered base FPS
    expect(res.expectedFps.renderedBaseFpsNote).toMatch(/rendered base FPS/i);
  });
});
