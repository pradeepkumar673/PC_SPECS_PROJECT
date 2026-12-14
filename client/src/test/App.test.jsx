import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../App.jsx';
import * as apiClient from '../api/client.js';
import { useHealthStore } from '../store/useHealthStore.js';

describe('App foundation & Step 05 Hero shell', () => {
  beforeEach(() => {
    useHealthStore.setState({ health: null, loading: false, error: null });
    vi.restoreAllMocks();
  });

  it('displays live health payload and hero search above MoonlitPetals', async () => {
    vi.spyOn(apiClient, 'fetchApiHealth').mockResolvedValue({
      status: 'ok',
      service: 'gaming-intelligence-api',
      version: '0.1.0',
      environment: 'test',
      timestamp: '2026-12-14T04:30:00.000Z',
      uptimeSeconds: 1.5,
      env: {
        ready: false,
        missing: ['DATABASE_URL', 'JWT_SECRET'],
        configured: ['NODE_ENV', 'PORT', 'CLIENT_ORIGIN'],
      },
    });
    vi.spyOn(apiClient.apiClient, 'get').mockResolvedValue({
      data: {
        data: {
          counts: { games: 1, laptopConfigurations: 2, benchmarks: 0 },
        },
      },
    });

    render(<App />);

    expect(screen.getByTestId('moonlit-petals')).toHaveClass('pointer-events-none');
    expect(screen.getByPlaceholderText(/Search exact laptop code/i)).toBeEnabled();

    await waitFor(() => {
      expect(screen.getByText('API OK')).toBeInTheDocument();
    });

    expect(screen.getByText('gaming-intelligence-api')).toBeInTheDocument();
    expect(screen.getByText(/DATABASE_URL, JWT_SECRET/)).toBeInTheDocument();
  });

  it('shows an error alert when the API health request fails', async () => {
    vi.spyOn(apiClient, 'fetchApiHealth').mockRejectedValue(new Error('Network Error'));
    vi.spyOn(apiClient.apiClient, 'get').mockRejectedValue(new Error('Network Error'));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network Error');
    });
  });
});
