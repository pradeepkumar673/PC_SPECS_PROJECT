import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as evaluationsApi from '../api/evaluations.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { SettingsRecommendationPanel } from '../components/evaluations/SettingsRecommendationPanel.jsx';

const HEURISTIC_SETTINGS_RESPONSE = {
  id: 'eval-set-1',
  recommendationMode: 'heuristic_rule',
  isHeuristicBaseline: true,
  profileAvailable: true,
  ruleVersion: '1.0.0-settings',
  expectedFps: {
    status: 'unavailable',
    range: null,
    averageFps: null,
    renderedBaseFpsNote: null,
  },
  recommendations: [
    {
      settingKey: 'volumetric_fog',
      displayName: 'Volumetric Fog & Lighting',
      settingType: 'enum',
      allowedValues: ['Low', 'Medium', 'High'],
      recommendedValue: 'Medium',
      confidence: 'low',
      isEvidenceBacked: false,
      supportedOnHardware: true,
      ruleVersion: '1.0.0-sample',
      evidenceBenchmarkIds: [],
      performanceImpact: 'high',
      visualImpact: 'low',
      rationale: 'Balanced baseline for volumetric lighting.',
    },
    {
      settingKey: 'ray_traced_reflections',
      displayName: 'Ray-Traced Reflections',
      settingType: 'toggle',
      allowedValues: ['Off', 'On'],
      recommendedValue: 'Off',
      confidence: 'medium',
      isEvidenceBacked: false,
      supportedOnHardware: false,
      ruleVersion: '1.0.0-sample',
      evidenceBenchmarkIds: [],
      performanceImpact: 'critical',
      visualImpact: 'medium',
      rationale: 'Ray tracing is excluded on integrated GPUs.',
    },
  ],
  excludedUnsupportedTechnologies: [
    {
      settingKey: 'ray_traced_reflections',
      feature: 'Ray-Traced Reflections',
      reason: 'Ray tracing is excluded on integrated GPUs.',
    },
  ],
  warnings: ['No verified benchmark evidence IDs back these rules yet.'],
};

const EVIDENCE_BACKED_OVERRIDE_RESPONSE = {
  id: 'eval-set-2',
  recommendationMode: 'evidence_backed',
  isHeuristicBaseline: false,
  profileAvailable: true,
  ruleVersion: '1.0.0-settings',
  expectedFps: {
    status: 'direct_benchmark',
    range: { min: 64, max: 78 },
    averageFps: 71,
    renderedBaseFpsNote:
      'Frame Generation inserts interpolated output frames; interactive input responsiveness still reflects your underlying rendered base FPS.',
  },
  recommendations: [
    {
      settingKey: 'volumetric_fog',
      displayName: 'Volumetric Fog & Lighting',
      settingType: 'enum',
      allowedValues: ['Low', 'Medium', 'High'],
      recommendedValue: 'Low',
      confidence: 'high',
      isEvidenceBacked: true,
      supportedOnHardware: true,
      ruleVersion: '1.1.0-ev',
      evidenceBenchmarkIds: ['bench-1'],
      performanceImpact: 'high',
      visualImpact: 'low',
      rationale: 'Evidence-backed volumetric reduction meets target FPS.',
    },
  ],
  excludedUnsupportedTechnologies: [],
  warnings: [],
};

describe('Step 10 SettingsRecommendationPanel Interactive & Backend Recalculation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useHardwareStore.setState({
      activeHardware: {
        mode: 'exact',
        name: 'Sample Rig',
        laptopConfiguration: {
          id: 'cfg-1',
          exactModelCode: 'SAMPLE-GA402XV-G14',
          displayResolution: '1920x1080',
        },
      },
    });
  });

  it('distinguishes heuristic fallback from evidence rules, locks unsupported toggles, and recalculates via backend', async () => {
    const spy = vi
      .spyOn(evaluationsApi, 'runSettingsEvaluation')
      .mockResolvedValueOnce(HEURISTIC_SETTINGS_RESPONSE)
      .mockResolvedValueOnce(EVIDENCE_BACKED_OVERRIDE_RESPONSE);

    render(
      <MemoryRouter>
        <SettingsRecommendationPanel game={{ id: 'g-1', title: 'Sample Action RPG' }} />
      </MemoryRouter>
    );

    fireEvent.submit(screen.getByLabelText(/Resolution/i).closest('form'));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('General Rule / Heuristic Suggestion')).toBeInTheDocument();
    });

    expect(
      screen.getByText('General Heuristic Baseline — Not a Benchmark-Proven Optimum')
    ).toBeInTheDocument();
    expect(screen.getByText('Excluded Unsupported Hardware Features')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: /Recommended: Off/i })).toBeDisabled();

    // Adjust setting -> triggers live backend recalculation
    fireEvent.change(screen.getByDisplayValue('Medium'), { target: { value: 'Low' } });

    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
      expect(screen.getByText('Evidence-Backed Profile')).toBeInTheDocument();
    });

    expect(spy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        overrides: { volumetric_fog: 'Low' },
      })
    );
    expect(screen.getByText('Evidence Rule')).toBeInTheDocument();
    expect(screen.getByText(/rendered base FPS/i)).toBeInTheDocument();
  });
});
