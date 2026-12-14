import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ErrorBoundary } from '../components/ui/ErrorBoundary.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { GameLibraryPage } from '../pages/GameLibraryPage.jsx';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';
import { TamilAsciiRain } from '../components/fx/TamilAsciiRain.jsx';
import { segmentTamilGraphemes, TAMIL_RAIN_CORPUS } from '../theme/tamilCopy.js';
import * as gamesApi from '../api/games.js';

function CrashableComponent({ stateRef }) {
  if (stateRef.shouldThrow) {
    throw new Error('Simulated chart crash');
  }
  return <p>Recovered UI Content</p>;
}

describe('Step 13 ErrorBoundary, Empty Catalog, Reduced Motion & Tamil Integrity', () => {
  it('catches runtime component errors in ErrorBoundary and supports retry recovery', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const stateRef = { shouldThrow: true };
      render(
        <ErrorBoundary
          onReset={() => {
            stateRef.shouldThrow = false;
          }}
        >
          <CrashableComponent stateRef={stateRef} />
        </ErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/Simulated chart crash/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Retry View/i }));

      expect(screen.getByText('Recovered UI Content')).toBeInTheDocument();
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it('renders honest empty catalog state without fake rows when zero games match', async () => {
    vi.spyOn(gamesApi, 'fetchGames').mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
    });

    render(
      <MemoryRouter initialEntries={['/games?search=NonexistentGameXYZ']}>
        <ToastProvider>
          <GameLibraryPage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/No matching games found/i)).toBeInTheDocument();
    });
  });

  it('honors prefers-reduced-motion and preserves Tamil grapheme clusters without splitting signs', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    try {
      render(
        <div>
          <MoonlitPetals />
          <TamilAsciiRain />
        </div>
      );

      expect(screen.getByTestId('moonlit-petals')).toHaveAttribute('data-reduced-motion', 'true');
      expect(screen.getByTestId('tamil-ascii-rain')).toHaveAttribute('data-reduced-motion', 'true');

      const clusters = segmentTamilGraphemes(TAMIL_RAIN_CORPUS);
      expect(clusters.length).toBeGreaterThan(5);
      // Vowel signs and pulli marks must stay attached to base consonants, never isolated
      const isolatedMarks = clusters.filter((c) => /^[\u0BBE-\u0BCD\u0BD7]$/.test(c));
      expect(isolatedMarks).toEqual([]);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
