import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App.jsx';
import * as apiClient from '../api/client.js';
import * as gamesApi from '../api/games.js';
import * as hardwareApi from '../api/hardware.js';
import * as coverageApi from '../api/coverage.js';
import { useHealthStore } from '../store/useHealthStore.js';

describe('HomePage discovery & API integration', () => {
  beforeEach(() => {
    useHealthStore.setState({ health: null, loading: false, error: null });
    vi.restoreAllMocks();
  });

  it('renders MoonlitPetals hero, featured games, coverage panel, and laptop lookup', async () => {
    vi.spyOn(apiClient, 'fetchApiHealth').mockResolvedValue({
      status: 'ok',
      service: 'gaming-intelligence-api',
      version: '0.1.0',
    });
    vi.spyOn(gamesApi, 'fetchGames').mockResolvedValue({
      data: [
        {
          id: 'g1',
          title: 'Sample Action RPG',
          slug: 'sample-action-rpg',
          developer: 'Sample Studio',
          genres: ['RPG', 'Action'],
          hasRequirements: true,
          requirementsSummary: [
            {
              requirementType: 'recommended',
              cpuText: 'Sample 8-core x86_64 CPU',
              gpuText: 'Sample 8 GB VRAM GPU',
              ramGb: 16,
            },
          ],
          benchmarkCount: 0,
          verificationStatus: 'sample',
        },
      ],
      pagination: { page: 1, limit: 6, total: 1, totalPages: 1 },
    });
    vi.spyOn(coverageApi, 'fetchCoverage').mockResolvedValue({
      counts: { games: 1, laptopConfigurations: 2, cpus: 2, gpus: 3, benchmarks: 0 },
      lastUpdatedAt: '2026-12-14T00:00:00.000Z',
      disclosure: 'Catalog percentages apply strictly to disclosed records.',
    });
    vi.spyOn(hardwareApi, 'searchLaptops').mockResolvedValue({
      data: [
        {
          id: 'l1',
          exactModelCode: 'SAMPLE-82Y90001US',
          verificationStatus: 'sample',
          gpuTgpW: 140,
          family: { manufacturer: { name: 'Lenovo (Sample)' }, modelFamily: 'Legion 5' },
          cpu: { model: 'Ryzen 7 7840HS' },
          gpu: { model: 'RTX 4060 Laptop', deviceClass: 'laptop' },
        },
      ],
    });

    render(<App />);

    expect(await screen.findByTestId('moonlit-petals', {}, { timeout: 10000 })).toHaveClass(
      'pointer-events-none'
    );

    await waitFor(() => {
      expect(screen.getByText('Sample Action RPG')).toBeInTheDocument();
      expect(screen.getByText('Sample 8-core x86_64 CPU')).toBeInTheDocument();
      expect(screen.getByText('Sample 8 GB VRAM GPU')).toBeInTheDocument();
      expect(screen.getAllByText('API Live').length).toBeGreaterThanOrEqual(1);
    });

    // Prompt 3 7-section unified structure + Prompt 5/8 slots
    expect(screen.getByRole('heading', { name: /KNOW YOUR MACHINE/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'THE GAME COLLECTION' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /YOUR HARDWARE\./i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'UNDERSTAND EVERY FRAME.' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'EVERY LAPTOP HAS A STORY.' })).toBeInTheDocument();
    expect(screen.getByTestId('tamil-ascii-rain')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="confidential-folder"]')).toBeInTheDocument();
    expect(document.querySelector('[data-prompt8-footer-slot="container"]')).toBeInTheDocument();

    // Switch hero search to Laptop SKU lookup
    fireEvent.click(screen.getByRole('button', { name: /Lookup Laptop SKU/i }));
    fireEvent.change(screen.getByPlaceholderText(/Search exact laptop code/i), {
      target: { value: 'SAMPLE-82Y90001US' },
    });
    fireEvent.submit(screen.getByPlaceholderText(/Search exact laptop code/i).closest('form'));

    await waitFor(() => {
      expect(screen.getByText('SAMPLE-82Y90001US')).toBeInTheDocument();
    });
  }, 12000);

  it('shows error states cleanly when backend API is offline', async () => {
    vi.spyOn(apiClient, 'fetchApiHealth').mockRejectedValue(new Error('Network Error'));
    vi.spyOn(gamesApi, 'fetchGames').mockRejectedValue(new Error('API Offline'));
    vi.spyOn(coverageApi, 'fetchCoverage').mockRejectedValue(new Error('API Offline'));

    render(<App />);

    await waitFor(
      () => {
        expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(1);
      },
      { timeout: 4000 }
    );
  });
});
