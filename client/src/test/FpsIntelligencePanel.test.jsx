import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as evaluationsApi from '../api/evaluations.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { FpsIntelligencePanel } from '../components/evaluations/FpsIntelligencePanel.jsx';

const MEASURED_AND_INTERP_RESPONSE = {
  id: 'eval-fps-1',
  method: 'direct_benchmark',
  isMeasured: true,
  confidence: 'high',
  averageFps: 82.5,
  fpsRange: { min: 76.2, max: 88.8 },
  low1PercentFps: 64.0,
  sampleCount: 4,
  dataFreshness: '2026-12-10T00:00:00.000Z',
  matchExplanation: 'Matched 1 verified benchmark observation (4 samples) on RTX 4060 Laptop GPU.',
  testConditionDifferences: [
    'Exact verified condition match (GPU class, resolution, preset, upscaling).',
  ],
  caveats: ['1% low (64 FPS) is directly measured from 4 verified sample(s).'],
  sourceReferences: [
    {
      resolution: '1920x1080',
      preset: 'High',
      sampleCount: 4,
      source: {
        name: 'CURATED_BENCHMARK_ARCHIVE',
        url: 'https://example.invalid/bench-source',
      },
    },
  ],
  matrix: {
    byResolution: [
      {
        label: '1920x1080',
        resolution: '1920x1080',
        preset: 'High',
        method: 'direct_benchmark',
        isMeasured: true,
        confidence: 'high',
        averageFps: 82.5,
        fpsRange: { min: 76.2, max: 88.8 },
        low1PercentFps: 64.0,
        sampleCount: 4,
      },
      {
        label: '2560x1440',
        resolution: '2560x1440',
        preset: 'High',
        method: 'interpolation',
        isMeasured: false,
        confidence: 'medium',
        averageFps: 56.2,
        fpsRange: { min: 48.3, max: 64.1 },
        low1PercentFps: null,
        sampleCount: 8,
      },
    ],
    byPreset: [
      {
        label: 'High',
        resolution: '1920x1080',
        preset: 'High',
        method: 'direct_benchmark',
        isMeasured: true,
        confidence: 'high',
        averageFps: 82.5,
        fpsRange: { min: 76.2, max: 88.8 },
        low1PercentFps: 64.0,
        sampleCount: 4,
      },
    ],
  },
};

describe('Step 09 FpsIntelligencePanel Recharts & Table Transparency', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useHardwareStore.setState({
      activeHardware: {
        mode: 'exact',
        name: 'Lenovo SAMPLE-82Y90001US',
        laptopConfiguration: {
          id: 'cfg-1',
          exactModelCode: 'SAMPLE-82Y90001US',
          displayResolution: '1920x1080',
        },
      },
    });
  });

  it('distinguishes measured vs interpolated rows, displays sampleCount/caveat/sources, and omits predicted 1% low', async () => {
    const fpsSpy = vi
      .spyOn(evaluationsApi, 'runFpsEvaluation')
      .mockResolvedValue(MEASURED_AND_INTERP_RESPONSE);

    render(
      <MemoryRouter>
        <FpsIntelligencePanel game={{ id: 'g-1', title: 'Sample Game' }} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Preset/i), { target: { value: 'High' } });
    fireEvent.submit(screen.getByLabelText(/Resolution/i).closest('form'));

    await waitFor(() => {
      expect(fpsSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Measured (Direct Benchmark)')).toBeInTheDocument();
    });

    expect(screen.getByText('76.2–88.8 FPS')).toBeInTheDocument();
    expect(screen.getByText('64 FPS (measured)')).toBeInTheDocument();
    expect(screen.getByText('Measured')).toBeInTheDocument();
    expect(screen.getByText('Estimated')).toBeInTheDocument();
    expect(screen.getByText('Not predicted')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Source/i })).toHaveAttribute(
      'href',
      'https://example.invalid/bench-source'
    );
  });

  it('shows unavailable empty chart warning when benchmark evidence is zero', async () => {
    vi.spyOn(evaluationsApi, 'runFpsEvaluation').mockResolvedValue({
      id: 'eval-unavail',
      method: 'unavailable',
      isMeasured: false,
      confidence: 'none',
      averageFps: null,
      fpsRange: null,
      low1PercentFps: null,
      sampleCount: 0,
      matchExplanation: 'Insufficient benchmark evidence to produce a responsible FPS range.',
      testConditionDifferences: ['Zero benchmark observations are recorded for this game.'],
      caveats: ['Official system requirements never replace empirical benchmarks.'],
      sourceReferences: [],
      matrix: {
        byResolution: [
          {
            label: '1920x1080',
            resolution: '1920x1080',
            preset: 'High',
            method: 'unavailable',
            isMeasured: false,
            confidence: 'none',
            averageFps: null,
            fpsRange: null,
            low1PercentFps: null,
            sampleCount: 0,
          },
        ],
        byPreset: [],
      },
    });

    render(
      <MemoryRouter>
        <FpsIntelligencePanel game={{ id: 'g-1', title: 'Sample Game' }} />
      </MemoryRouter>
    );

    fireEvent.submit(screen.getByLabelText(/Resolution/i).closest('form'));

    await waitFor(() => {
      expect(screen.getByText('Unavailable (Insufficient Evidence)')).toBeInTheDocument();
    });
    expect(screen.getByText('No Measured or Calibrated FPS Chart Available')).toBeInTheDocument();
    expect(
      screen.getByText('Zero benchmark observations are recorded for this game.')
    ).toBeInTheDocument();
  });
});
