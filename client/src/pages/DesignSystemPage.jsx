import { useRef, useState } from 'react';
import { Activity, Bookmark, Cpu, HardDrive, Info, Monitor, Sparkles, Zap } from 'lucide-react';
import { DESIGN_TOKENS } from '../theme/tokens.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import {
  Alert,
  Badge,
  Breadcrumbs,
  Button,
  Checkbox,
  CompatibilityBadge,
  DataTable,
  Dialog,
  DropdownMenu,
  EmptyState,
  ErrorState,
  FantasyChart,
  FpsDisplay,
  GameCard,
  HardwareCard,
  HardwareSpecRow,
  HardwareStat,
  IconButton,
  Input,
  Loading,
  MultiSelect,
  NumberInput,
  Pagination,
  PasswordInput,
  PerformancePanel,
  ProgressBar,
  RadioGroup,
  RangeSlider,
  RPGStatPanel,
  SakugaButton,
  SakugaSlider,
  SearchInput,
  Select,
  Skeleton,
  StatusIndicator,
  Tabs,
  Toggle,
  Tooltip,
} from '../components/ui/index.js';
import { useToast } from '../components/ui/toastContext.js';
import { SakugaVfxArsenal } from '../components/ui/SakugaVfxArsenal.jsx';
import {
  BlossomCanopy,
  BotanicalHeroBranches,
  BotanicalSectionDivider,
} from '../components/botanical/index.js';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';

const SAMPLE_BENCH_CHART = [
  { label: '1080p High', fps: 96, note: 'Measured reference profile', color: '#294C36' },
  { label: '1440p High', fps: 68, note: 'Balanced woodland preset', color: '#718A5D' },
  { label: '1600p High', fps: 54, note: 'QHD+ laptop panel', color: '#AA8950' },
  { label: '4K Native', fps: 29, note: 'Heavy GPU load', color: '#A94C36' },
];

const SAMPLE_TABLE_COLUMNS = [
  { key: 'preset', header: 'Preset' },
  { key: 'resolution', header: 'Resolution', numeric: true },
  { key: 'avgFps', header: 'Avg FPS', numeric: true, align: 'right' },
  { key: 'low1', header: '1% Low', numeric: true, align: 'right' },
  {
    key: 'status',
    header: 'Provenance',
    render: (val) => (
      <StatusIndicator status={val === 'Measured' ? 'verified' : 'warning'} label={val} />
    ),
  },
];

const SAMPLE_TABLE_ROWS = [
  {
    id: 'r1',
    preset: 'High',
    resolution: '1920x1080',
    avgFps: '96 FPS',
    low1: '74 FPS',
    status: 'Measured',
  },
  {
    id: 'r2',
    preset: 'High',
    resolution: '2560x1440',
    avgFps: '68 FPS',
    low1: '52 FPS',
    status: 'Measured',
  },
  {
    id: 'r3',
    preset: 'Ultra',
    resolution: '2560x1440',
    avgFps: '54 FPS',
    low1: 'N/A',
    status: 'Interpolated',
  },
];

export function DesignSystemPage() {
  const [resolution, setResolution] = useState('1920x1080');
  const [selectedTags, setSelectedTags] = useState(['dx12', 'dlss']);
  const [targetFps, setTargetFps] = useState(60);
  const [includeTgpWarning, setIncludeTgpWarning] = useState(true);
  const [priorityMode, setPriorityMode] = useState('balanced');
  const [searchTerm, setSearchTerm] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [demoSecret, setDemoSecret] = useState('SakuraCodex8');
  const [demoTgp, setDemoTgp] = useState(115);
  const [showAlertBanner, setShowAlertBanner] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);
  const [lastDialogResult, setLastDialogResult] = useState('None');
  const confirmBtnRef = useRef(null);
  const { showToast } = useToast();

  const galleryTabs = [
    {
      id: 'controls',
      label: 'Buttons, Inputs & Controls',
      tamilLabel: TAMIL_LABELS.nav.performance.ta,
      content: (
        <div className="grid gap-6 lg:grid-cols-2">
          <RPGStatPanel
            title="Unified Buttons, Inputs & Selection Controls"
            tamilLabel="Interactive Controls"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button onClick={() => showToast('Primary woodland action executed')}>
                  Primary Action
                </Button>
                <Button variant="secondary" onClick={() => showToast('Secondary parchment action')}>
                  Secondary
                </Button>
                <Button variant="outline">Outline</Button>
                <Button variant="text">Text Action</Button>
                <Button variant="destructive">Destructive</Button>
                <Button loading>Evaluating</Button>
                <Button disabled>Disabled</Button>
                <IconButton
                  icon={Bookmark}
                  label="Save Configuration"
                  onClick={() => showToast('Bookmark toggled')}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#AA8950]/20 pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <SakugaButton
                    ref={confirmBtnRef}
                    onClick={() => {
                      confirmBtnRef.current?.done();
                      showToast('Evaluation parameters updated!');
                    }}
                  >
                    Run Evaluation
                  </SakugaButton>
                  <SakugaButton
                    variant="secondary"
                    onClick={() => showToast('Secondary impact triggered')}
                  >
                    Reset Specs
                  </SakugaButton>
                </div>
                <DropdownMenu
                  label="Telemetry Actions"
                  items={[
                    {
                      label: 'Export Markdown Summary',
                      onSelect: () => showToast('Summary copied'),
                    },
                    { label: 'Compare Variants', to: '/overview' },
                    {
                      label: 'Reset Local Filters',
                      destructive: true,
                      onSelect: () => setSearchTerm(''),
                    },
                  ]}
                />
              </div>

              <SearchInput
                label="Catalog Search Field"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClear={() => setSearchTerm('')}
                placeholder="Search laptop SKU or title…"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Rig Notes Input"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="e.g. Balanced thermal mode, 24C ambient"
                  hint="Focus triggers blossom highlight."
                />
                <NumberInput
                  label="GPU TGP Limit (W)"
                  value={demoTgp}
                  onChange={(e) => setDemoTgp(Number(e.target.value))}
                  min={25}
                  max={175}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <PasswordInput
                  label="Token / Credential Field"
                  value={demoSecret}
                  onChange={(e) => setDemoSecret(e.target.value)}
                />
                <MultiSelect
                  label="Supported Features"
                  value={selectedTags}
                  onChange={setSelectedTags}
                  options={[
                    { value: 'dx12', label: 'DirectX 12' },
                    { value: 'dlss', label: 'DLSS 3' },
                    { value: 'fsr', label: 'AMD FSR' },
                    { value: 'vrr', label: 'VRR Panel' },
                  ]}
                />
              </div>

              <Select
                label="Target Display Resolution"
                value={resolution}
                onChange={setResolution}
                options={[
                  { value: '1920x1080', label: '1920 × 1080 (Full HD)' },
                  { value: '2560x1440', label: '2560 × 1440 (QHD)' },
                  { value: '2560x1600', label: '2560 × 1600 (WQXGA)' },
                ]}
              />
            </div>
          </RPGStatPanel>

          <RPGStatPanel title="Sliders, Radios, Modals & Tooltips" tamilLabel="Overlays & Inputs">
            <div className="space-y-5">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase">
                  <span>Target Frame Rate ({targetFps} FPS)</span>
                  <Tooltip content="Adjust target FPS line for compatibility and settings presets.">
                    <button
                      type="button"
                      aria-label="Target frame rate tooltip"
                      className="text-[#E9A6B7] hover:text-[#F4C8D2]"
                    >
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </Tooltip>
                </div>
                <RangeSlider
                  label="Target Frame Rate (Standard Range)"
                  min={30}
                  max={165}
                  step={5}
                  unit=" FPS"
                  value={targetFps}
                  onChange={(val) => setTargetFps(val)}
                  className="mb-3"
                />
                <SakugaSlider
                  label="Target Frame Rate"
                  min={30}
                  max={165}
                  step={5}
                  unit=" FPS"
                  value={targetFps}
                  onChange={(val) => setTargetFps(val)}
                />
              </div>

              <Breadcrumbs
                items={[
                  { label: 'Home', to: '/' },
                  { label: 'Codex', to: '/design-system' },
                  { label: 'Interactive Controls' },
                ]}
              />

              {showAlertBanner && (
                <Alert
                  variant="info"
                  title="Evidence Discipline Active"
                  onDismiss={() => setShowAlertBanner(false)}
                >
                  Synthetic FPS extrapolation is disabled unless verified community runs exist.
                </Alert>
              )}

              <Checkbox
                id="gallery-tgp-checkbox"
                checked={includeTgpWarning}
                onChange={setIncludeTgpWarning}
                label="Require Explicit TGP Disclosure"
                description="Highlights missing laptop GPU wattage before evaluating."
              />

              <Toggle
                id="gallery-tgp-toggle"
                checked={includeTgpWarning}
                onChange={setIncludeTgpWarning}
                label="Show TGP Missing-Data Warning"
                description="Explicitly warns when laptop GPU power limit (W) is unknown."
              />

              <RadioGroup
                legend="Tuning Priority"
                value={priorityMode}
                onChange={setPriorityMode}
                options={[
                  {
                    value: 'performance',
                    label: 'Performance Priority',
                    description: 'Favor frame pacing over volumetric shaders.',
                  },
                  {
                    value: 'balanced',
                    label: 'Balanced Archive',
                    description: 'Maintain crisp clarity at 60 FPS target.',
                  },
                ]}
              />

              <Dialog
                heading="Confirm Hardware Profile?"
                triggerLabel="Preview Sakuga Dialog"
                cancelLabel="Cancel"
                confirmLabel="Save Profile"
                onConfirm={() => {
                  setLastDialogResult('Confirmed');
                  showToast('Hardware profile confirmed!');
                }}
                onClose={(reason) => {
                  if (reason !== 'confirm') setLastDialogResult(`Closed (${reason})`);
                }}
              >
                Verify exact GPU variant and TGP wattage before saving this configuration.
              </Dialog>

              <div className="font-numeric text-xs text-[#8F9B8A]">
                Last dialog outcome: <span className="text-[#F4C8D2]">{lastDialogResult}</span>
              </div>
            </div>
          </RPGStatPanel>
        </div>
      ),
    },
    {
      id: 'cards',
      label: 'Cards, Tables, Charts & Telemetry',
      tamilLabel: TAMIL_LABELS.nav.games.ta,
      content: (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <GameCard
              surface="light"
              title="Sample Action RPG (Dev Fixture)"
              slug="sample-action-rpg-dev-fixture"
              developer="Sample Studio"
              genres={['Action', 'RPG']}
              hasRequirements
              verificationStatus="sample"
              actionTo="/design-system"
              actionLabel="Preview Card"
            />

            <HardwareCard
              surface="light"
              modelCode="SAMPLE-82Y90001US"
              familyName="Legion 5 16APH8"
              manufacturer="Lenovo (Sample)"
              cpuModel="Ryzen 7 7840HS"
              gpuModel="RTX 4060 Laptop"
              deviceClass="laptop"
              ramGb={16}
              storageGb={512}
              gpuTgpW={includeTgpWarning ? 140 : null}
              displayResolution="2560x1600"
              verificationStatus="sample"
              actions={<StatusIndicator status="verified" label="Exact SKU" />}
            />

            <RPGStatPanel
              title="Exact Laptop Snapshot"
              tamilLabel={TAMIL_LABELS.nav.hardware.ta}
              badge={<Badge variant="blossom">Cherry Blossom Accent</Badge>}
            >
              <div className="space-y-2.5">
                <HardwareStat
                  label="CPU"
                  value="Ryzen 7 7840HS"
                  subvalue="8 cores / 16 threads"
                  icon={Cpu}
                />
                <HardwareStat
                  label="Laptop GPU"
                  value="RTX 4060 Laptop"
                  subvalue="8 GB VRAM • Laptop Class"
                  icon={Monitor}
                />
                <HardwareStat
                  label="GPU TGP"
                  value={includeTgpWarning ? '140 W' : null}
                  unknownText="TGP Unknown"
                  icon={Zap}
                />
                <HardwareStat
                  label="Memory & Storage"
                  value="16 GB / 512 GB"
                  subvalue="DDR5-5600"
                  icon={HardDrive}
                />
              </div>

              <div className="mt-4 space-y-2 border-t border-[#AA8950]/20 pt-3">
                <CompatibilityBadge status="recommended" />
                <FpsDisplay
                  averageFps={null}
                  resolution="1920x1080"
                  confidenceLabel="Zero-fabrication unknown state"
                />
                <HardwareSpecRow
                  label="Memory Channel"
                  value="Dual-Channel DDR5"
                  subvalue="5600 MT/s"
                />
                <ProgressBar label="Catalog Verification" value={76} tone="moss" />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="gold">Gold</Badge>
                <Badge variant="forest">Forest</Badge>
                <Badge variant="moss">Moss Verified</Badge>
                <Badge variant="blossom">Blossom</Badge>
                <Badge variant="vermilion">Vermilion</Badge>
                <Badge variant="parchment">Parchment</Badge>
              </div>
            </RPGStatPanel>
          </div>

          <PerformancePanel
            kicker="Understand Every Frame"
            title="Telemetry Chart & Provenance Table"
            subtitle="Illustrative design-system preview pairing forest/moss/gold bars with tabular metrics."
            badgeLabel="High Confidence"
            badgeVariant="moss"
            metrics={[
              { label: 'Average Frame Rate', value: '96 FPS', note: '1920x1080 High' },
              { label: '1% Low Stability', value: '74 FPS', note: 'Measured frametime floor' },
              { label: 'Catalog Samples', value: '12', note: 'Strictly laptop class' },
            ]}
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <FantasyChart data={SAMPLE_BENCH_CHART} targetLine={targetFps} />
              <div className="space-y-4">
                <DataTable columns={SAMPLE_TABLE_COLUMNS} rows={SAMPLE_TABLE_ROWS} />
                <Pagination page={pageNumber} totalPages={4} onPageChange={setPageNumber} />
              </div>
            </div>
          </PerformancePanel>
        </div>
      ),
    },
    {
      id: 'states',
      label: 'States, Botanical FX & Tamil Matrix',
      tamilLabel: TAMIL_LABELS.nav.analysis.ta,
      content: (
        <div className="grid gap-6 lg:grid-cols-2">
          <Loading
            label="Evaluating GPU TGP, VRAM headroom & benchmark evidence…"
            tamilLabel={TAMIL_LABELS.sections.analysisRunning}
            showAsciiRain
          />

          <div className="space-y-4">
            <RPGStatPanel title="Skeleton Loaders">
              <div className="space-y-2.5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </RPGStatPanel>

            <EmptyState
              title="No matching laptop configurations"
              description="Try searching by exact OEM model code or switch to custom hardware entry."
            />

            <ErrorState
              title="Provider Temporarily Unavailable"
              message="External metadata source timed out; cached catalog records remain accessible."
              onRetry={() => showToast('Retry action dispatched')}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'sakuga',
      label: 'Sakuga VFX (All 30)',
      tamilLabel: 'VFX',
      content: <SakugaVfxArsenal />,
    },
  ];

  return (
    <PageShell transparentHeader>
      {/* Hero header framed by organic cherry-blossom branches & falling pink petals */}
      <section className="relative overflow-hidden bg-[#14231B] pt-24 pb-10 sm:pt-28">
        <MoonlitPetals petalCount={22} />
        <BotanicalHeroBranches />
        <BlossomCanopy intensity="subtle" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="blossom">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-tamil">{TAMIL_LABELS.nav.designSystem.ta} • Botanical Codex</span>
          </Badge>
          <h1 className="font-display mt-4 text-4xl font-bold tracking-tight text-[#FAF6EC] sm:text-5xl">
            Botanical Fantasy Gaming Design System
          </h1>
          <h2 className="font-display mt-2 text-xl font-semibold text-[#F4C8D2]">
            Tamil Ink-Wash RPG Design System
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#C9D2C4]">
            Atmospheric woodland contrast pairs Deep Forest (#14231B / #203B2B) with Warm Parchment
            (#F1E8D2 / #FAF6EC), textured bark branches, pink cherry-blossom accents (#E9A6B7 /
            #F4C8D2), and crisp RocknRoll One + Reggae One manga display typography.
          </p>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* Parchment Editorial Section: Palette Tokens & Typography */}
      <section className="parchment-surface py-12 text-[#211F1B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 grid gap-6 lg:grid-cols-2">
            <RPGStatPanel
              surface="light"
              title="Botanical Colour Tokens"
              tamilLabel="Global Palette"
              badge={<Badge variant="forest">12 Global Tokens</Badge>}
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {DESIGN_TOKENS.colors.map((swatch) => (
                  <div
                    key={swatch.token}
                    className="flex items-center gap-3 rounded-lg border border-[#AA8950]/35 bg-[#F1E8D2] p-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 shrink-0 rounded-md border border-[#211F1B]/25 shadow-sm"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#211F1B]">{swatch.name}</div>
                      <div className="font-numeric truncate text-[11px] text-[#5A5244]">
                        {swatch.hex} • {swatch.token}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </RPGStatPanel>

            <RPGStatPanel
              surface="light"
              title="Typography & Matrix Rain Verification"
              tamilLabel="Editorial & Numeric Scales"
              badge={<StatusIndicator status="verified" label="RocknRoll One + M PLUS 1p" />}
            >
              <div className="space-y-4 text-sm text-[#211F1B]">
                <div className="rounded-lg border border-[#AA8950]/30 bg-[#F1E8D2] p-3.5">
                  <div className="text-[11px] font-semibold tracking-wider text-[#5A5244] uppercase">
                    Manga Display &amp; SFX (RocknRoll One + Reggae One)
                  </div>
                  <p className="font-display mt-1 text-2xl text-[#14231B] sm:text-3xl">
                    Know Your Machine. Enter Any World.
                  </p>
                  <p className="font-anime mt-1 text-sm text-[#A94C36]">
                    CODEX VOLUME • MANGA EDITION
                  </p>
                </div>

                <div className="rounded-lg border border-[#AA8950]/30 bg-[#F1E8D2] p-3.5">
                  <div className="text-[11px] font-semibold tracking-wider text-[#5A5244] uppercase">
                    Tabular Hardware Numerals
                  </div>
                  <p className="font-numeric mt-1 text-lg font-semibold text-[#203B2B]">
                    144 FPS • 140 W TGP • 2560×1600 • 0.94 ms
                  </p>
                </div>

                <div className="rounded-lg border border-[#AA8950]/35 bg-[#14231B] p-3 text-[#FAF6EC]">
                  <div className="text-[11px] tracking-wide text-[#8F9B8A] uppercase">
                    Tamil Matrix Rain Canvas Scope
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C9D2C4]">
                    Tamil Unicode glyphs are reserved strictly for the{' '}
                    <code className="font-mono-spec text-[#F4C8D2]">TamilAsciiRain</code> matrix
                    canvas via <code className="font-mono-spec text-[#F4C8D2]">Intl.Segmenter</code>{' '}
                    so editorial UI remains clean English typography while rain clusters never
                    detach.
                  </p>
                </div>
              </div>
            </RPGStatPanel>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider from="parchment" to="forest" flip />

      {/* Interactive Component Gallery on Dark Forest Canvas */}
      <section id="privacy" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold tracking-widest text-[#E9A6B7] uppercase">
          <Activity className="h-4 w-4 text-[#AA8950]" aria-hidden="true" />
          <span>Global Component Matrix</span>
        </div>
        <Tabs tabs={galleryTabs} defaultTabId="controls" />
      </section>
    </PageShell>
  );
}
