import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { segmentTamilGraphemes } from '../theme/tamilCopy.js';
import { DESIGN_TOKENS } from '../theme/tokens.js';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';
import { TamilAsciiRain } from '../components/fx/TamilAsciiRain.jsx';
import {
  BlossomCanopy,
  BotanicalBranch,
  BotanicalFooterBranches,
  BotanicalHeroBranches,
  BotanicalSectionDivider,
  FallingPetals,
} from '../components/botanical/index.js';
import { Navbar } from '../components/layout/Navbar.jsx';
import {
  Alert,
  Breadcrumbs,
  Button,
  Checkbox,
  CompatibilityBadge,
  DataTable,
  DropdownMenu,
  FpsDisplay,
  GameCard,
  HardwareCard,
  HardwareSpecRow,
  HardwareStat,
  IconButton,
  Input,
  MultiSelect,
  NumberInput,
  Pagination,
  PasswordInput,
  PerformancePanel,
  ProgressBar,
  RadioGroup,
  RangeSlider,
  SAKUGA_COMPONENT_TAGS,
  SearchInput,
  StatusIndicator,
  Tabs,
  Toggle,
} from '../components/ui/index.js';
import { SakugaVfxArsenal } from '../components/ui/SakugaVfxArsenal.jsx';
import { attachGlobalSakugaDelegation } from '../components/ui/sakugaFXBridge.js';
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

  it('renders BotanicalHeroBranches, BlossomCanopy, BotanicalSectionDivider, BotanicalFooterBranches & FallingPetals cleanly', () => {
    const { container } = render(
      <div>
        <BotanicalBranch placement="top-left" depth="foreground" />
        <BotanicalHeroBranches />
        <BlossomCanopy />
        <BotanicalSectionDivider from="forest" to="parchment" withPetals />
        <BotanicalFooterBranches />
        <FallingPetals density="subtle" />
      </div>
    );

    expect(screen.getByTestId('botanical-branch-top-left-foreground')).toHaveClass(
      'pointer-events-none'
    );
    expect(screen.getByTestId('botanical-hero-branches')).toHaveClass('pointer-events-none');
    expect(screen.getByTestId('blossom-canopy')).toHaveClass('pointer-events-none');
    expect(screen.getByTestId('botanical-divider')).toHaveClass('pointer-events-none');
    expect(screen.getByTestId('botanical-footer-branches')).toHaveClass('pointer-events-none');
    expect(screen.getAllByTestId('falling-petals')[0]).toHaveClass('pointer-events-none');
    // Cherry blossom clusters must use pink petal fills (#E9A6B7 / #F4C8D2)
    expect(container.querySelectorAll('path[fill="#E9A6B7"]').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('path[fill="#F4C8D2"]').length).toBeGreaterThan(0);
  });

  it('renders global editorial Navbar with required links, search action, and accessible mobile drawer', () => {
    render(
      <MemoryRouter>
        <Navbar transparentOverHero />
      </MemoryRouter>
    );

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    expect(nav).toHaveTextContent('Home');
    expect(nav).toHaveTextContent('Games');
    expect(nav).toHaveTextContent('Laptop Compatibility');
    expect(nav).toHaveTextContent('Performance');
    expect(nav).toHaveTextContent('Compare');
    expect(nav).toHaveTextContent('About');

    fireEvent.mouseEnter(screen.getByRole('link', { name: 'Games' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent(/Browse curated PC titles/i);
    fireEvent.mouseLeave(screen.getByRole('link', { name: 'Games' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open catalog search' }));
    expect(screen.getByLabelText('Search games catalog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument();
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
    expect(screen.getByText(/Tamil Matrix Rain Canvas Scope/i)).toBeInTheDocument();
  });

  it('supports all 8 Button variants/states, PasswordInput toggle, NumberInput, MultiSelect & RangeSlider', () => {
    const onMultiChange = vi.fn();
    const onRangeChange = vi.fn();
    render(
      <div>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="text">Text</Button>
        <Button variant="destructive">Delete</Button>
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
        <IconButton icon={Sparkles} label="Sparkle Icon" />
        <PasswordInput label="Secret Pass" />
        <NumberInput label="Power Limit" value={115} onChange={() => {}} error="Invalid TGP" />
        <MultiSelect
          label="Features"
          value={['dx12']}
          onChange={onMultiChange}
          options={[
            { value: 'dx12', label: 'DirectX 12' },
            { value: 'dlss', label: 'DLSS 3' },
          ]}
        />
        <RangeSlider label="FPS Cap" min={30} max={165} value={60} onChange={onRangeChange} />
      </div>
    );

    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass('bg-[#203B2B]');
    expect(screen.getByRole('button', { name: 'Loading' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sparkle Icon' })).toBeInTheDocument();

    const passInput = screen.getByLabelText('Secret Pass');
    expect(passInput).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Reveal characters' }));
    expect(passInput).toHaveAttribute('type', 'text');

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid TGP');

    fireEvent.click(screen.getByRole('button', { name: /Features/i }));
    fireEvent.click(screen.getByRole('button', { name: 'DLSS 3' }));
    expect(onMultiChange).toHaveBeenCalledWith(['dx12', 'dlss']);

    fireEvent.change(screen.getByLabelText('FPS Cap'), { target: { value: '120' } });
    expect(onRangeChange).toHaveBeenCalledWith(120);
  });

  it('supports DropdownMenu keyboard/Escape, Breadcrumbs, Alert dismiss, ProgressBar & TelemetryPrimitives', () => {
    const onSelectItem = vi.fn();
    const onDismiss = vi.fn();
    render(
      <MemoryRouter>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Catalog' }]} />
        <DropdownMenu
          label="Tools"
          items={[
            { label: 'Export', onSelect: onSelectItem },
            { label: 'Compare', to: '/overview' },
          ]}
        />
        <Alert variant="warning" title="Caution" onDismiss={onDismiss}>
          Unknown GPU TGP.
        </Alert>
        <ProgressBar label="Coverage" value={64} tone="moss" />
        <CompatibilityBadge status="recommended" />
        <FpsDisplay averageFps={null} resolution="1080p" />
        <HardwareSpecRow label="VRAM" value="8 GB" />
      </MemoryRouter>
    );

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByText('Catalog')).toHaveAttribute('aria-current', 'page');

    fireEvent.click(screen.getByRole('button', { name: 'Tools' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByTestId('dropdown-blossom-shower')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tools' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Export' }));
    expect(onSelectItem).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss alert' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    expect(screen.getByRole('progressbar', { name: 'Coverage' })).toHaveAttribute(
      'aria-valuenow',
      '64'
    );
    expect(screen.getByText('Meets Recommended')).toBeInTheDocument();
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText('8 GB')).toBeInTheDocument();
  });

  it('registers all 30 Sakuga VFX custom elements and triggers SakugaFX bursts on buttons and links', () => {
    expect(SAKUGA_COMPONENT_TAGS).toHaveLength(30);
    for (const tag of SAKUGA_COMPONENT_TAGS) {
      expect(customElements.get(tag)).toBeDefined();
    }

    const burstSpy = vi.spyOn(window.SakugaFX, 'burst');
    const ticksSpy = vi.spyOn(window.SakugaFX, 'ticks');
    const cleanup = attachGlobalSakugaDelegation();

    const { container } = render(
      <MemoryRouter>
        <ToastProvider>
          <Button variant="primary">Launch Check</Button>
          <button type="button">Raw Control</button>
          <a href="#top">Editorial Link</a>
          <SakugaVfxArsenal />
        </ToastProvider>
      </MemoryRouter>
    );

    const uiButton = screen.getByRole('button', { name: 'Launch Check' });
    const rawButton = screen.getByRole('button', { name: 'Raw Control' });
    const link = screen.getByRole('link', { name: 'Editorial Link' });

    vi.spyOn(uiButton, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 10,
      width: 120,
      height: 40,
      right: 130,
      bottom: 50,
    });
    vi.spyOn(rawButton, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 60,
      width: 100,
      height: 36,
      right: 110,
      bottom: 96,
    });
    vi.spyOn(link, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 110,
      width: 90,
      height: 24,
      right: 100,
      bottom: 134,
    });

    fireEvent.click(uiButton);
    expect(burstSpy).toHaveBeenCalled();

    fireEvent.click(rawButton);
    expect(ticksSpy).toHaveBeenCalled();

    fireEvent.click(link);
    expect(ticksSpy).toHaveBeenCalledTimes(2);

    // Every one of the 30 Sakuga custom element tags renders inside the showcase
    for (const tag of SAKUGA_COMPONENT_TAGS) {
      if (tag === 'sakuga-toast') continue;
      expect(container.querySelector(tag)).toBeInTheDocument();
    }

    cleanup();
  });
});
