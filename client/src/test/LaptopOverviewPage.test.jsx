import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as hardwareApi from '../api/hardware.js';
import * as evaluationsApi from '../api/evaluations.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { LaptopOverviewPage } from '../pages/LaptopOverviewPage.jsx';

const LAPTOP_1 = {
  id: 'l1',
  exactModelCode: 'SAMPLE-82Y90001US',
  gpuTgpW: 140,
  ramGb: 16,
  displayResolution: '2560x1600',
  gpu: { vendor: 'NVIDIA', model: 'RTX 4060 Laptop', deviceClass: 'laptop', vramGb: 8 },
};

const LAPTOP_2 = {
  id: 'l2',
  exactModelCode: 'SAMPLE-GA402XV-G14',
  gpuTgpW: null,
  ramGb: 16,
  displayResolution: '1920x1200',
  gpu: { vendor: 'AMD', model: 'Radeon 780M', deviceClass: 'integrated', vramGb: 2 },
};

const OVERVIEW_MOCK = {
  evaluatedAt: '2026-12-14T12:00:00.000Z',
  laptop: {
    id: 'l1',
    exactModelCode: 'SAMPLE-82Y90001US',
    verificationStatus: 'sample',
    manufacturer: 'Lenovo (Sample)',
    series: 'Legion',
    modelFamily: 'Legion 5',
    ramGb: 16,
    ramType: 'DDR5-5600',
    storageGb: 512,
    displayResolution: '2560x1600',
    gpuTgpW: 140,
    cpu: { vendor: 'AMD', model: 'Ryzen 7 7840HS', cores: 8, threads: 16 },
    gpu: { vendor: 'NVIDIA', model: 'RTX 4060 Laptop', deviceClass: 'laptop', vramGb: 8 },
  },
  missingFields: [],
  sources: [{ name: 'DEVELOPMENT_SAMPLE_FIXTURES' }],
  catalogScope: {
    totalCatalogGames: 5,
    filteredCatalogGames: 5,
    genreFilter: null,
    availableGenres: ['Action', 'Racing', 'RPG'],
    scopeDisclosure: 'Coverage reflects ONLY evaluated games in this platform catalog/filter.',
  },
  thresholdPolicy: {
    resolution: '2560x1600',
    preset: 'High',
    targetFps: 60,
    policy: 'strict_target',
    policyDescription: 'Counts games meeting strict >= 60 FPS target.',
  },
  summary: {
    playableCount: 2,
    evaluatedCount: 3,
    unknownCount: 2,
    playablePercentage: 66.7,
    displayRatio: '2 of 3 evaluated games',
  },
  groups: {
    meets_target: [
      {
        gameId: 'g1',
        title: 'Esports Arena',
        slug: 'esports-arena',
        statusReason: '95 FPS meets >= 60 FPS target.',
        compatibilityCategory: 'Meets recommended',
        fpsMethod: 'direct_benchmark',
        averageFps: 95,
        evidenceUrl: '/games/esports-arena',
      },
    ],
    playable_with_compromises: [],
    below_target: [
      {
        gameId: 'g3',
        title: 'Heavy Epic',
        slug: 'heavy-epic',
        statusReason: '24 FPS falls below floor.',
        compatibilityCategory: 'Minimum-level',
        fpsMethod: 'direct_benchmark',
        averageFps: 24,
        evidenceUrl: '/games/heavy-epic',
      },
    ],
    insufficient_data: [
      {
        gameId: 'g4',
        title: 'Unknown Indie',
        slug: 'unknown-indie',
        statusReason: 'No verified benchmarks exist.',
        compatibilityCategory: 'Insufficient data',
        fpsMethod: 'unavailable',
        evidenceUrl: '/games/unknown-indie',
      },
    ],
  },
};

const COMPARE_MOCK = {
  comparedCount: 2,
  noMagicScoreDisclosure:
    'No synthetic overall hardware score is fabricated. Compare specs directly.',
  hardwareMatrix: [
    {
      id: 'l1',
      exactModelCode: 'SAMPLE-82Y90001US',
      cpu: 'AMD Ryzen 7 7840HS',
      cpuCoresThreads: '8C / 16T',
      gpu: 'NVIDIA RTX 4060 Laptop',
      gpuDeviceClass: 'laptop',
      vramGb: 8,
      gpuTgpW: 140,
      ramGb: 16,
      ramType: 'DDR5-5600',
      displayResolution: '2560x1600',
      summary: { displayRatio: '2 of 3 evaluated games', unknownCount: 2 },
    },
    {
      id: 'l2',
      exactModelCode: 'SAMPLE-GA402XV-G14',
      cpu: 'Intel Core i7-13620H',
      cpuCoresThreads: '10C / 16T',
      gpu: 'AMD Radeon 780M',
      gpuDeviceClass: 'integrated',
      vramGb: 2,
      gpuTgpW: null,
      ramGb: 16,
      ramType: 'Unknown',
      displayResolution: '1920x1200',
      summary: { displayRatio: '0 of 1 evaluated games', unknownCount: 4 },
    },
  ],
  gameDifferences: [
    {
      gameId: 'g1',
      title: 'Esports Arena',
      hasDifference: true,
      perLaptop: {
        l1: { group: 'meets_target', compatibilityCategory: 'Meets recommended', averageFps: 95 },
        l2: { group: 'below_target', compatibilityCategory: 'Below minimum', averageFps: null },
      },
    },
  ],
};

describe('Step 11 LaptopOverviewPage Playable Denominator & Comparison UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useHardwareStore.setState({ activeHardware: null });
  });

  it('displays X of Y evaluated games, unknown exclusion, policy controls, and side-by-side comparison', async () => {
    vi.spyOn(hardwareApi, 'searchLaptops').mockResolvedValue({ data: [LAPTOP_1, LAPTOP_2] });
    const overviewSpy = vi
      .spyOn(evaluationsApi, 'fetchLaptopOverview')
      .mockResolvedValue(OVERVIEW_MOCK);
    vi.spyOn(evaluationsApi, 'fetchLaptopComparison').mockResolvedValue(COMPARE_MOCK);

    render(
      <MemoryRouter initialEntries={['/laptops/l1']}>
        <Routes>
          <Route path="/laptops/:configurationId" element={<LaptopOverviewPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('66.7%')).toBeInTheDocument();
      expect(screen.getAllByText('2 of 3 evaluated games').length).toBeGreaterThanOrEqual(2);
    });

    expect(screen.getByText(/Omitted from numerator & denominator/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'PERFORMANCE OVERVIEW' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'COMPARE YOUR MACHINES.' })).toBeInTheDocument();
    expect(screen.getByText('Highest Estimated FPS Games')).toBeInTheDocument();
    expect(screen.getByText('Lowest Estimated FPS Games')).toBeInTheDocument();
    expect(screen.getByText('Recommended Settings Guidance')).toBeInTheDocument();
    expect(screen.getByText('Recently Analysed Games')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/No synthetic overall hardware score/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText('TGP Unknown').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Esports Arena/).length).toBeGreaterThanOrEqual(1);

    // Changing genre filter triggers re-fetch with Racing
    fireEvent.change(screen.getByLabelText(/Genre Filter/i), { target: { value: 'Racing' } });
    await waitFor(() => {
      expect(overviewSpy).toHaveBeenLastCalledWith(
        'l1',
        expect.objectContaining({ genre: 'Racing' })
      );
    });
  });
});
