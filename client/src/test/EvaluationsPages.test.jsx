import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as hardwareApi from '../api/hardware.js';
import * as evaluationsApi from '../api/evaluations.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { CompatibilityLauncher } from '../components/evaluations/CompatibilityLauncher.jsx';
import { CompatibilityResultPage } from '../pages/CompatibilityResultPage.jsx';

const SAMPLE_EVAL_INSUFFICIENT = {
  id: 'eval-insufficient-1',
  gameId: 'game-1',
  laptopConfigurationId: null,
  resolution: '2560x1440',
  targetFps: 60,
  method: 'unavailable',
  confidence: 'none',
  createdAt: '2026-12-14T00:00:00.000Z',
  evaluatedAt: '2026-12-14T00:00:00.000Z',
  ruleVersion: '1.0.0-deterministic',
  compatibilityCategory: 'Insufficient data',
  compatibilityKey: 'insufficient_data',
  fpsEstimate: {
    status: 'unavailable',
    range: null,
    averageFps: null,
    sampleCount: 0,
    caveat:
      'Official minimum/recommended requirements do not establish expected FPS. Benchmark-backed FPS estimation arrives in Step 09.',
  },
  checks: {
    cpu: {
      status: 'unknown',
      actual: 'Custom Unknown CPU',
      requiredMinimum: 'Intel Core i7-10700K',
      requiredRecommended: null,
      reason:
        'CPU model equivalence cannot be established confidently from vendor requirement text alone.',
    },
    gpu: {
      status: 'unknown',
      actual: 'Custom GPU (8 GB VRAM, laptop)',
      deviceClassNote: 'Laptop GPU (TGP unknown)',
      requiredMinimum: 'NVIDIA RTX 2070',
      requiredRecommended: null,
      reason: 'GPU performance equivalence cannot be established confidently.',
    },
    ram: {
      status: 'meets_minimum',
      actual: '16 GB',
      requiredMinimum: '16 GB',
      requiredRecommended: null,
      reason: 'Hardware System RAM (16 GB) satisfies minimum (16 GB).',
    },
    vram: {
      status: 'unknown',
      actual: '8 GB',
      requiredMinimum: null,
      requiredRecommended: null,
      reason: 'Official requirements do not isolate a standalone VRAM value.',
    },
    storage: {
      status: 'unknown',
      actual: null,
      requiredMinimum: '70 GB',
      requiredRecommended: null,
      reason: 'User Storage space is unknown.',
    },
  },
  missingDataWarnings: [
    'CPU equivalence could not be confirmed automatically without curated comparative CPU benchmarks.',
  ],
  limitations: ['Requirements comparison relies exclusively on curated numeric thresholds.'],
  context: {
    resolution: '2560x1440',
    targetFps: 60,
    preference: 'balanced',
    resolutionLoadNote: '2560x1440 renders 1.78x as many pixels as 1920x1080.',
  },
  inputSnapshot: {
    game: { id: 'game-1', title: 'Sample Action RPG', slug: 'sample-action-rpg' },
    hardware: { exactModelCode: null, gpu: { label: 'Custom GPU' } },
  },
  game: { id: 'game-1', title: 'Sample Action RPG', slug: 'sample-action-rpg' },
  evidenceReferences: [
    {
      requirementId: 'req-min',
      requirementType: 'minimum',
      cpuText: 'Intel Core i7-10700K',
      gpuText: 'NVIDIA RTX 2070',
      retrievedAt: '2026-12-14T00:00:00.000Z',
      source: {
        id: 'src-1',
        name: 'STEAM_STORE_APPDETAILS',
        url: 'https://store.steampowered.com/api/appdetails',
      },
    },
  ],
};

describe('Step 08 CompatibilityLauncher & CompatibilityResultPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useHardwareStore.setState({
      profiles: [],
      profilesLoading: false,
      profilesError: null,
      activeProfileId: null,
      activeHardware: null,
    });
  });

  it('launches compatibility evaluation with active exact SKU and navigates to result page', async () => {
    useHardwareStore.setState({
      activeHardware: {
        mode: 'exact',
        name: 'Legion 5 Test',
        laptopConfiguration: {
          id: 'cfg-legion-1',
          exactModelCode: 'SAMPLE-82Y90001US',
          ramGb: 16,
          displayResolution: '2560x1600',
          cpu: { model: 'Ryzen 7 7840HS' },
          gpu: { model: 'RTX 4060 Laptop GPU' },
        },
      },
    });

    const evalSpy = vi
      .spyOn(evaluationsApi, 'runCompatibilityEvaluation')
      .mockResolvedValue({ ...SAMPLE_EVAL_INSUFFICIENT, id: 'eval-nav-1' });
    vi.spyOn(evaluationsApi, 'fetchCompatibilityEvaluation').mockResolvedValue({
      ...SAMPLE_EVAL_INSUFFICIENT,
      id: 'eval-nav-1',
    });

    render(
      <MemoryRouter initialEntries={['/games/sample-action-rpg']}>
        <ToastProvider>
          <Routes>
            <Route
              path="/games/:slug"
              element={
                <CompatibilityLauncher
                  game={{ id: 'game-1', title: 'Sample Action RPG', benchmarkCount: 0 }}
                />
              }
            />
            <Route path="/evaluations/:id" element={<CompatibilityResultPage />} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Active Rig: Legion 5 Test/i)).toBeInTheDocument();

    fireEvent.submit(screen.getByLabelText(/Target Resolution Context/i).closest('form'));

    await waitFor(() => {
      expect(evalSpy).toHaveBeenCalledWith({
        gameId: 'game-1',
        laptopConfigurationId: 'cfg-legion-1',
        resolution: '2560x1600',
        targetFps: 60,
        preference: 'balanced',
      });
    });

    await waitFor(() => {
      expect(screen.getByText(/Insufficient data — Sample Action RPG/i)).toBeInTheDocument();
    });
  });

  it('renders component verdicts, FPS disclaimer, provenance link, and report correction dialog', async () => {
    vi.spyOn(hardwareApi, 'searchLaptops').mockResolvedValue({ data: [] });
    vi.spyOn(evaluationsApi, 'fetchCompatibilityEvaluation').mockResolvedValue(
      SAMPLE_EVAL_INSUFFICIENT
    );

    render(
      <MemoryRouter initialEntries={['/evaluations/eval-insufficient-1']}>
        <ToastProvider>
          <Routes>
            <Route path="/evaluations/:id" element={<CompatibilityResultPage />} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Insufficient data — Sample Action RPG/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Unavailable \(Req Check Only\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Official minimum\/recommended requirements do not establish expected FPS/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Source: STEAM_STORE_APPDETAILS/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Inspect Source/i })).toHaveAttribute(
      'href',
      'https://store.steampowered.com/api/appdetails'
    );

    fireEvent.click(screen.getByText(/Report Data \/ Request Correction/i));
    expect(
      screen.getByRole('dialog', { name: /Report Data Issue \/ Suggest Correction/i })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Verified Source URL or Hardware Details/i), {
      target: { value: 'Ryzen 7 7840HS benchmarks needed' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Generate Correction Bundle/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Correction report payload prepared and copied/i)
      ).toBeInTheDocument();
    });
  });
});
