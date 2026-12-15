import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ToriiShrineIntroProvider } from '../components/fx/ToriiShrineIntro.jsx';
import { useToriiIntro } from '../components/fx/toriiIntroContext.js';

function IntroTriggerHarness() {
  const { isOpen, replayIntro, dismissIntro } = useToriiIntro();
  return (
    <div>
      <span data-testid="intro-state">{isOpen ? 'open' : 'closed'}</span>
      <button type="button" onClick={replayIntro}>
        Open Shrine Intro
      </button>
      <button type="button" onClick={dismissIntro}>
        Close Shrine Intro
      </button>
      <main>
        <h1>Main Codex World</h1>
      </main>
    </div>
  );
}

describe('ToriiShrineIntro cinematic preloader & click replay', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('opens the Torii Shrine intro on click trigger, handles stage clicks, and skips cleanly into the main world', () => {
    render(
      <ToriiShrineIntroProvider>
        <IntroTriggerHarness />
      </ToriiShrineIntroProvider>
    );

    expect(screen.getByTestId('intro-state')).toHaveTextContent('closed');
    expect(screen.queryByTestId('torii-shrine-intro')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open Shrine Intro' }));
    expect(screen.getByTestId('intro-state')).toHaveTextContent('open');

    const dialog = screen.getByTestId('torii-shrine-intro');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText(/இன்று இணைந்ததற்கு நன்றி/)).toBeInTheDocument();
    expect(screen.getByText(/ఈరోజు చేరినందుకు ధన్యవాదాలు/)).toBeInTheDocument();
    expect(screen.getByText(/本日はようこそ私のサイトへ/)).toBeInTheDocument();
    expect(screen.getByText(/ഇന്ന് എന്നോടൊപ്പം ചേർന്നതിന് നന്ദി/)).toBeInTheDocument();
    expect(screen.getByText('光の女神となる')).toBeInTheDocument();
    expect(screen.getByText('LOADING')).toBeInTheDocument();
    expect(screen.getByTestId('intro-loading-subtitle')).toHaveTextContent(
      'プラディープ・クマール司令官が歓迎します'
    );
    expect(screen.getByAltText('Commander crest emblem')).toBeInTheDocument();
    expect(screen.getByTestId('intro-finale-word')).toBeInTheDocument();
    expect(screen.getByText('Please wait, the backend is connecting...')).toBeInTheDocument();

    // Clicking the Torii stage triggers interactive wave / sound state without throwing
    fireEvent.click(dialog, { clientX: 320, clientY: 240 });

    // Close helper dissolves overlay smoothly and persists session flag
    fireEvent.click(screen.getByRole('button', { name: 'Close Shrine Intro' }));
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByTestId('intro-state')).toHaveTextContent('closed');
    expect(window.sessionStorage.getItem('gip_torii_intro_done')).toBe('1');
    expect(screen.getByRole('heading', { name: 'Main Codex World' })).toBeVisible();
  });

  it('supports Escape key dismissal from the shrine intro dialog', () => {
    render(
      <ToriiShrineIntroProvider>
        <IntroTriggerHarness />
      </ToriiShrineIntroProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open Shrine Intro' }));
    expect(screen.getByTestId('torii-shrine-intro')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.queryByTestId('torii-shrine-intro')).not.toBeInTheDocument();
  });
});
