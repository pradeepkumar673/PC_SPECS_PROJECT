import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as gamesApi from '../api/games.js';
import * as hardwareApi from '../api/hardware.js';
import { GameCard } from '../components/ui/GameCard.jsx';
import { GameLibraryPage } from '../pages/GameLibraryPage.jsx';
import { GameDetailPage } from '../pages/GameDetailPage.jsx';

describe('GameCard broken image resilience', () => {
  it('falls back to RPG artwork placeholder when coverUrl fails to load', () => {
    render(
      <MemoryRouter>
        <GameCard
          title="Broken Art Title"
          slug="broken-art-title"
          coverUrl="https://example.invalid/missing.jpg"
        />
      </MemoryRouter>
    );

    const img = screen.getByRole('img', { name: /Broken Art Title cover artwork/i });
    fireEvent.error(img);
    expect(screen.getByText('Artwork Unavailable')).toBeInTheDocument();
  });

  it('toggles ConfidentialFolder open state via CLICK FOR MORE DETAILS button and shows full dossier', () => {
    render(
      <MemoryRouter>
        <GameCard
          title="Forest Chronicle"
          slug="forest-chronicle"
          developer="Briarworks Studio"
          publisher="Woodland Publishing"
          releaseDate="2025-05-14T00:00:00.000Z"
          description="Atmospheric fantasy action RPG set in ancient woodlands."
          genres={['RPG', 'Action']}
          hasRequirements
          requirementsSummary={[
            {
              requirementType: 'minimum',
              cpuText: 'Ryzen 5 5600H',
              gpuText: 'RTX 3050 Laptop',
              ramGb: 8,
              storageGb: 55,
            },
            {
              requirementType: 'recommended',
              cpuText: 'Ryzen 7 7840HS',
              gpuText: 'RTX 4060 Laptop',
              ramGb: 16,
              storageGb: 70,
            },
          ]}
          verifiedBenchmarks={[
            {
              resolution: '1920x1080',
              preset: 'High',
              averageFps: 84,
              low1PercentFps: 63,
              gpuModel: 'RTX 4060 Laptop',
            },
          ]}
          benchmarkCount={1}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Forest Chronicle')).toBeInTheDocument();
    expect(screen.getAllByText('2025').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Ryzen 7 7840HS')).toBeInTheDocument();
    expect(screen.getByText('RTX 4060 Laptop')).toBeInTheDocument();
    expect(screen.getByText(/84 FPS \(1920x1080\)/)).toBeInTheDocument();

    const detailsBtn = screen.getByRole('button', { name: /CLICK FOR MORE DETAILS/i });
    expect(detailsBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(detailsBtn);

    const closeBtn = screen.getByRole('button', { name: /CLOSE DETAILS/i });
    expect(closeBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Briarworks Studio')).toBeInTheDocument();
    expect(screen.getByText('Woodland Publishing')).toBeInTheDocument();
    expect(screen.getByText('2025-05-14')).toBeInTheDocument();
    expect(
      screen.getByText(/Atmospheric fantasy action RPG set in ancient woodlands/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Ryzen 5 5600H/)).toBeInTheDocument();
  });
});

describe('GameLibraryPage search, filter, sort, pagination & error handling', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('syncs search, genre, sort, and pagination against API results and handles empty state', async () => {
    const fetchSpy = vi
      .spyOn(gamesApi, 'fetchGames')
      .mockResolvedValueOnce({
        data: [
          {
            id: 'g1',
            title: 'Crimson Scroll',
            slug: 'crimson-scroll',
            developer: 'Studio One',
            genres: ['RPG'],
            hasRequirements: true,
            verificationStatus: 'verified',
          },
        ],
        pagination: { page: 1, limit: 9, total: 12, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        data: [],
        pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
      });

    render(
      <MemoryRouter initialEntries={['/games']}>
        <Routes>
          <Route path="/games" element={<GameLibraryPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Crimson Scroll')).toBeInTheDocument();
    });
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Genre/i), { target: { value: 'Strategy' } });

    await waitFor(() => {
      expect(screen.getByText('No matching games found')).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenLastCalledWith(
      expect.objectContaining({ genre: 'Strategy', page: 1 })
    );

    fireEvent.change(screen.getByLabelText(/Release Year/i), { target: { value: '2025' } });
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ releaseYear: '2025', page: 1 })
      );
    });

    fireEvent.change(screen.getByLabelText(/Hardware RAM Requirement/i), {
      target: { value: '16' },
    });
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ maxRamGb: '16', page: 1 })
      );
    });
  });

  it('renders ErrorState and retries when API request fails', async () => {
    const fetchSpy = vi
      .spyOn(gamesApi, 'fetchGames')
      .mockRejectedValueOnce(new Error('Service Unavailable'))
      .mockResolvedValueOnce({
        data: [],
        pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
      });

    render(
      <MemoryRouter initialEntries={['/games']}>
        <Routes>
          <Route path="/games" element={<GameLibraryPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Service Unavailable');
    });

    fireEvent.click(screen.getByRole('button', { name: /Try Again/i }));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
  });
});

describe('GameDetailPage requirements distinction & broken image handling', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(hardwareApi, 'searchLaptops').mockResolvedValue({ data: [] });
    vi.spyOn(hardwareApi, 'searchCpus').mockResolvedValue({ data: [] });
    vi.spyOn(hardwareApi, 'searchGpus').mockResolvedValue({ data: [] });
  });

  it('distinguishes empty requirements list from null requirement subfields', async () => {
    vi.spyOn(gamesApi, 'fetchGameBySlug').mockResolvedValue({
      id: 'g-empty',
      title: 'Pending Specs Game',
      slug: 'pending-specs-game',
      developer: null,
      publisher: null,
      genres: ['Indie'],
      coverUrl: 'https://example.invalid/broken.png',
      verificationStatus: 'unverified',
      benchmarkCount: 0,
      source: { name: 'Manual Catalog' },
    });
    vi.spyOn(gamesApi, 'fetchGameRequirements').mockResolvedValue({
      game: { id: 'g-empty', title: 'Pending Specs Game' },
      requirements: [],
      notice: 'Official requirements are vendor baselines, not measured FPS.',
    });

    render(
      <MemoryRouter initialEntries={['/games/pending-specs-game']}>
        <Routes>
          <Route path="/games/:slug" element={<GameDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText('No official PC system requirements recorded yet')
      ).toBeInTheDocument();
    });

    const img = screen.getByRole('img', { name: /Pending Specs Game cover artwork/i });
    fireEvent.error(img);
    expect(screen.getByText('Artwork Unavailable')).toBeInTheDocument();
  });

  it('displays present requirements with Not disclosed fallback for null fields', async () => {
    vi.spyOn(gamesApi, 'fetchGameBySlug').mockResolvedValue({
      id: 'g-full',
      title: 'Verified Title',
      slug: 'verified-title',
      developer: 'Dev Co',
      publisher: 'Pub Co',
      releaseDate: '2026-01-15T00:00:00.000Z',
      genres: ['Action'],
      verificationStatus: 'verified',
      benchmarkCount: 0,
      source: { name: 'STEAM_STORE_APPDETAILS' },
    });
    vi.spyOn(gamesApi, 'fetchGameRequirements').mockResolvedValue({
      game: { id: 'g-full', title: 'Verified Title' },
      requirements: [
        {
          id: 'r1',
          requirementType: 'minimum',
          cpuText: '4-core CPU',
          gpuText: 'GTX 1060',
          ramGb: null,
          storageGb: 50,
          notes: null,
          retrievedAt: '2026-12-14T00:00:00.000Z',
          source: { name: 'STEAM_STORE_APPDETAILS' },
        },
      ],
      notice:
        'Official minimum and recommended requirements are vendor baselines, not measured FPS benchmarks.',
    });

    render(
      <MemoryRouter initialEntries={['/games/verified-title']}>
        <Routes>
          <Route path="/games/:slug" element={<GameDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('4-core CPU').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Not disclosed').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('50 GB').length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getByRole('heading', { name: 'SELECT YOUR HARDWARE' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Requirements Comparison' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'CAN YOUR MACHINE RUN THIS WORLD?' })
    ).toBeInTheDocument();
  });

  it('allows applying custom CPU, GPU, VRAM & RAM selectors cleanly on GameDetailPage', async () => {
    vi.spyOn(hardwareApi, 'searchCpus').mockResolvedValue({
      data: [{ id: 'cpu-1', vendor: 'AMD', model: 'Ryzen 7 7840HS' }],
    });
    vi.spyOn(hardwareApi, 'searchGpus').mockResolvedValue({
      data: [
        {
          id: 'gpu-1',
          vendor: 'NVIDIA',
          model: 'RTX 4060 Laptop',
          vramGb: 8,
          deviceClass: 'laptop',
        },
      ],
    });
    vi.spyOn(gamesApi, 'fetchGameBySlug').mockResolvedValue({
      id: 'g-custom',
      title: 'Woodland Quest',
      slug: 'woodland-quest',
      developer: 'Briar Studio',
      publisher: 'Canopy Pub',
      genres: ['RPG'],
      verificationStatus: 'verified',
      benchmarkCount: 0,
      source: { name: 'STEAM' },
    });
    vi.spyOn(gamesApi, 'fetchGameRequirements').mockResolvedValue({
      game: { id: 'g-custom', title: 'Woodland Quest' },
      requirements: [],
      notice: 'Official baseline notice.',
    });

    render(
      <MemoryRouter initialEntries={['/games/woodland-quest']}>
        <Routes>
          <Route path="/games/:slug" element={<GameDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(
      () => {
        expect(screen.getByRole('option', { name: /Ryzen 7 7840HS/i })).toBeInTheDocument();
      },
      { timeout: 4000 }
    );

    fireEvent.change(screen.getByLabelText('VRAM'), { target: { value: '12' } });
    fireEvent.change(screen.getByLabelText('RAM'), { target: { value: '32' } });
    fireEvent.click(screen.getByRole('button', { name: /Apply Custom CPU \/ GPU \/ RAM/i }));

    expect(screen.getByText(/Active Machine Bound/i)).toBeInTheDocument();
    expect(screen.getAllByText(/12 GB/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/32 GB/i).length).toBeGreaterThanOrEqual(1);
  });
});
