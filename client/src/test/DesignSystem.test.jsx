import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { segmentTamilGraphemes } from '../theme/tamilCopy.js';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';
import { TamilAsciiRain } from '../components/fx/TamilAsciiRain.jsx';
import { GameCard } from '../components/ui/GameCard.jsx';
import { HardwareStat } from '../components/ui/HardwareStat.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Toggle } from '../components/ui/Toggle.jsx';
import { DesignSystemPage } from '../pages/DesignSystemPage.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';

describe('Tamil grapheme segmentation & combining-mark safety', () => {
  it('keeps Tamil vowel signs and pulli marks attached to base consonants', () => {
    const sample = 'க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ க் முகப்பு விளையாட்டுகள் பகுப்பாய்வு';
    const graphemes = segmentTamilGraphemes(sample);

    expect(graphemes).toContain('கி');
    expect(graphemes).toContain('கூ');
    expect(graphemes).toContain('கௌ');
    expect(graphemes).toContain('க்');
    expect(graphemes).toContain('மு');
    expect(graphemes).toContain('வி');
    // Ensure no orphaned Tamil vowel sign / pulli appears standalone
    for (const g of graphemes) {
      expect(g).not.toMatch(/^[\u0B82\u0BBE-\u0BCD\u0BD7]/);
    }
  });
});

describe('Reduced-motion & pointer-events safety for FX components', () => {
  it('respects prefers-reduced-motion on MoonlitPetals and TamilAsciiRain', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    render(
      <div>
        <MoonlitPetals />
        <TamilAsciiRain />
      </div>
    );

    expect(screen.getByTestId('moonlit-petals')).toHaveAttribute('data-reduced-motion', 'true');
    expect(screen.getByTestId('moonlit-petals')).toHaveClass('pointer-events-none');
    expect(screen.getByTestId('tamil-ascii-rain')).toHaveAttribute('data-reduced-motion', 'true');
    expect(screen.getByTestId('tamil-ascii-rain')).toHaveClass('pointer-events-none');

    window.matchMedia = originalMatchMedia;
  });
});

describe('Reusable RPG UI components & keyboard accessibility', () => {
  it('renders GameCard with artwork fallback and omits fake compatibility badges', () => {
    render(
      <MemoryRouter>
        <GameCard title="Sample RPG" slug="sample-rpg" genres={['RPG', 'Action']} hasRequirements />
      </MemoryRouter>
    );

    expect(screen.getByText('Sample RPG')).toBeInTheDocument();
    expect(screen.getByText('Artwork Unavailable')).toBeInTheDocument();
    expect(screen.queryByText(/Playable|FPS/i)).not.toBeInTheDocument();
  });

  it('displays explicit Unknown badge when HardwareStat value is null', () => {
    render(<HardwareStat label="GPU TGP" value={null} unknownText="TGP Unknown" />);
    expect(screen.getByText('TGP Unknown')).toBeInTheDocument();
  });

  it('supports keyboard ArrowRight navigation in Tabs and role=switch in Toggle', () => {
    const onToggle = vi.fn();
    render(
      <div>
        <Tabs
          tabs={[
            { id: 'one', label: 'Tab One', content: <div>Panel One</div> },
            { id: 'two', label: 'Tab Two', content: <div>Panel Two</div> },
          ]}
        />
        <Toggle id="test-toggle" checked={false} onChange={onToggle} label="Test Switch" />
      </div>
    );

    const tabOne = screen.getByRole('tab', { name: /Tab One/i });
    tabOne.focus();
    fireEvent.keyDown(tabOne, { key: 'ArrowRight' });
    expect(screen.getByText('Panel Two')).toBeInTheDocument();

    const switchEl = screen.getByRole('switch', { name: 'Test Switch' });
    fireEvent.click(switchEl);
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it('renders the full DesignSystemPage component gallery cleanly', () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <DesignSystemPage />
        </ToastProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Tamil Ink-Wash RPG Design System')).toBeInTheDocument();
    expect(screen.getByText(/முகப்பு • விளையாட்டுகள் • செயல்திறன் • பகுப்பாய்வு/)).toBeInTheDocument();
  });
});
