import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { segmentTamilGraphemes } from '../theme/tamilCopy.js';
import { DESIGN_TOKENS } from '../theme/tokens.js';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';
import { TamilAsciiRain } from '../components/fx/TamilAsciiRain.jsx';
import { BotanicalBranch, BotanicalDivider } from '../components/botanical/index.js';
import {
  Button,
  Checkbox,
  DataTable,
  GameCard,
  HardwareCard,
  HardwareStat,
  IconButton,
  Input,
  Pagination,
  PerformancePanel,
  RadioGroup,
  SearchInput,
  StatusIndicator,
  Tabs,
  Toggle,
} from '../components/ui/index.js';
import { DesignSystemPage } from '../pages/DesignSystemPage.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { Sparkles } from 'lucide-react';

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
    for (const g of graphemes) {
      expect(g).not.toMatch(/^[\u0B82\u0BBE-\u0BCD\u0BD7]/);
    }
  });
});

describe('Botanical Design Tokens, Branches & Reduced-Motion FX', () => {
  it('defines all required forest, parchment, antique gold, vermilion, and pink tokens', () => {
    const hexes = DESIGN_TOKENS.colors.map((c) => c.hex.toUpperCase());
    expect(hexes).toEqual(
      expect.arrayContaining([
        '#14231B',
        '#203B2B',
        '#294C36',
        '#718A5D',
        '#F1E8D2',
        '#E5D7B9',
        '#FAF6EC',
        '#211F1B',
        '#AA8950',
        '#A94C36',
        '#E9A6B7',
        '#F4C8D2',
      ])
    );
  });

  it('renders BotanicalBranch & BotanicalDivider with pink blossom SVG petals and non-blocking pointer events', () => {
    const { container } = render(
      <div>
        <BotanicalBranch placement="top-left" depth="foreground" />
        <BotanicalDivider from="forest" to="parchment" />
      </div>
    );

    expect(screen.getByTestId('botanical-branch-top-left-foreground')).toHaveClass(
      'pointer-events-none'
    );
    expect(screen.getByTestId('botanical-divider')).toHaveClass('pointer-events-none');
    // Cherry blossom clusters must use pink petal fills (#E9A6B7 / #F4C8D2)
    expect(container.querySelectorAll('path[fill="#E9A6B7"]').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('path[fill="#F4C8D2"]').length).toBeGreaterThan(0);
  });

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

describe('Global Botanical Fantasy Component System', () => {
  it('renders Button, IconButton, SearchInput, Input, Checkbox, RadioGroup, Table & Pagination cleanly', () => {
    const onPageChange = vi.fn();
    const onCheck = vi.fn();
    const onRadio = vi.fn();

    render(
      <MemoryRouter>
        <div>
          <Button variant="primary">Run</Button>
          <IconButton icon={Sparkles} label="Sparkle Trigger" />
          <SearchInput label="Lookup" value="Legion" onChange={() => {}} onClear={() => {}} />
          <Input label="Rig Note" value="Quiet" onChange={() => {}} />
          <Checkbox checked={false} onChange={onCheck} label="Disclose Power Mode" />
          <RadioGroup
            legend="Preset"
            value="high"
            onChange={onRadio}
            options={[
              { value: 'high', label: 'High' },
              { value: 'ultra', label: 'Ultra' },
            ]}
          />
          <StatusIndicator status="verified" label="Measured" />
          <HardwareCard modelCode="SKU-001" cpuModel="Ryzen 7" gpuModel="RTX 4060" gpuTgpW={null} />
          <PerformancePanel title="Telemetry" metrics={[{ label: 'Avg FPS', value: '82 FPS' }]} />
          <DataTable
            columns={[{ key: 'name', header: 'Spec' }]}
            rows={[{ id: '1', name: '140 W TGP' }]}
          />
          <Pagination page={1} totalPages={3} onPageChange={onPageChange} />
        </div>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('checkbox', { name: /Disclose Power Mode/i }));
    expect(onCheck).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole('radio', { name: 'Ultra' }));
    expect(onRadio).toHaveBeenCalledWith('ultra');

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    expect(screen.getByText('TGP Unknown')).toBeInTheDocument();
    expect(screen.getByText('82 FPS')).toBeInTheDocument();
  });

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

    expect(screen.getByText('Botanical Fantasy Gaming Design System')).toBeInTheDocument();
    expect(screen.getByText('Tamil Ink-Wash RPG Design System')).toBeInTheDocument();
    expect(screen.getByText(/முகப்பு • விளையாட்டுகள் • செயல்திறன் • பகுப்பாய்வு/)).toBeInTheDocument();
  });
});
