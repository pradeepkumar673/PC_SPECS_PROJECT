import { useRef, useState } from 'react';
import { Cpu, HardDrive, Monitor, Sparkles, Zap } from 'lucide-react';
import { DESIGN_TOKENS } from '../theme/tokens.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { GameCard } from '../components/ui/GameCard.jsx';
import { HardwareStat } from '../components/ui/HardwareStat.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Toggle } from '../components/ui/Toggle.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { SakugaSlider } from '../components/ui/SakugaSlider.jsx';
import { Dialog } from '../components/ui/Dialog.jsx';
import { useToast } from '../components/ui/toastContext.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { Loading } from '../components/ui/Loading.jsx';

export function DesignSystemPage() {
  const [resolution, setResolution] = useState('1920x1080');
  const [targetFps, setTargetFps] = useState(60);
  const [includeTgpWarning, setIncludeTgpWarning] = useState(true);
  const [lastDialogResult, setLastDialogResult] = useState('None');
  const confirmBtnRef = useRef(null);
  const { showToast } = useToast();

  const galleryTabs = [
    {
      id: 'controls',
      label: 'Interactive & Sakuga VFX',
      tamilLabel: TAMIL_LABELS.nav.performance.ta,
      content: (
        <div className="grid gap-6 lg:grid-cols-2">
          <RPGStatPanel title="Sakuga VFX Controls" tamilLabel="செயல்திறன் கட்டுப்பாடுகள்">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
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

              <div className="pt-2">
                <div className="mb-1 text-xs font-semibold tracking-wide text-[#cbbda2] uppercase">
                  Target Frame Rate ({targetFps} FPS)
                </div>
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

              <Toggle
                id="gallery-tgp-toggle"
                checked={includeTgpWarning}
                onChange={setIncludeTgpWarning}
                label="Show TGP Missing-Data Warning"
                description="Explicitly warns when laptop GPU power limit (W) is unknown."
              />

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

          <RPGStatPanel title="Dialog & Notification Adapters" tamilLabel="உரையாடல் & அறிவிப்பு">
            <div className="space-y-4">
              <p className="text-sm text-[#cbbda2]">
                Sakuga Dialog &amp; Toast are wrapped in React with Tamil ink-wash tokens, keyboard
                support, and reduced-motion fallbacks.
              </p>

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

              <div className="text-xs text-[#8f8574]">
                Last dialog outcome:{' '}
                <span className="font-mono-spec text-[#e0bc72]">{lastDialogResult}</span>
              </div>
            </div>
          </RPGStatPanel>
        </div>
      ),
    },
    {
      id: 'cards',
      label: 'RPG Cards & Hardware Stats',
      tamilLabel: TAMIL_LABELS.nav.games.ta,
      content: (
        <div className="grid gap-6 lg:grid-cols-3">
          <GameCard
            title="Sample Action RPG (Dev Fixture)"
            slug="sample-action-rpg-dev-fixture"
            developer="Sample Studio"
            genres={['Action', 'RPG']}
            hasRequirements
            verificationStatus="sample"
            actionTo="/design-system"
            actionLabel="Preview Card"
          />

          <RPGStatPanel
            title="Exact Laptop Snapshot"
            tamilLabel={TAMIL_LABELS.nav.hardware.ta}
            badge={<Badge variant="stone">Sample</Badge>}
            className="lg:col-span-2"
          >
            <div className="grid gap-3 sm:grid-cols-2">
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

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="gold">Gold Token</Badge>
              <Badge variant="vermilion">Vermilion Alert</Badge>
              <Badge variant="parchment">Parchment Tag</Badge>
              <Badge variant="jade">Verified</Badge>
              <Badge variant="stone">Unverified</Badge>
            </div>
          </RPGStatPanel>
        </div>
      ),
    },
    {
      id: 'states',
      label: 'States & Tamil ASCII Rain',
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
  ];

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 border-b border-[#c8a25a]/25 pb-6">
          <Badge variant="gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-tamil">{TAMIL_LABELS.nav.designSystem.ta} • Step 05</span>
          </Badge>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#f2e8d2]">
            Tamil Ink-Wash RPG Design System
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#cbbda2]">
            Central theme tokens, Tamil-safe typography &amp; grapheme rendering, responsive RPG
            components, and customized MIT Sakuga VFX adapters.
          </p>
        </header>

        {/* Palette & Tamil Typography Verification */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <RPGStatPanel title="Color Palette Tokens" tamilLabel="நிறத் தொகுப்பு">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {DESIGN_TOKENS.colors.map((swatch) => (
                <div
                  key={swatch.token}
                  className="flex items-center gap-3 rounded-lg border border-[#c8a25a]/20 bg-[#171411] p-2.5"
                >
                  <span
                    aria-hidden="true"
                    className="h-9 w-9 shrink-0 rounded-md border border-[#c8a25a]/40"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#f2e8d2]">{swatch.name}</div>
                    <div className="font-mono-spec truncate text-[11px] text-[#8f8574]">
                      {swatch.hex} • {swatch.role}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </RPGStatPanel>

          <RPGStatPanel title="Tamil Typography & Combining Marks" tamilLabel="தமிழ் எழுத்துரு சோதனை">
            <div className="space-y-3 text-sm">
              <p className="font-tamil-serif text-lg text-[#e0bc72]">
                முகப்பு • விளையாட்டுகள் • செயல்திறன் • பகுப்பாய்வு
              </p>
              <p className="font-tamil text-sm text-[#f2e8d2]">
                இணக்கத்தன்மை மதிப்பீடு — தரவு ஆதாரம் — கணிப்பொறி வன்பொருள் ஆய்வு
              </p>
              <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3">
                <div className="text-[11px] tracking-wide text-[#8f8574] uppercase">
                  Grapheme Cluster &amp; Vowel-Sign Shaping Check
                </div>
                <p className="font-tamil mt-1.5 text-base tracking-wide text-[#f2e8d2]">
                  க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ க் • த தி து ந நி ப பி ம மி வ வி ழ ழி ழ்
                </p>
              </div>
            </div>
          </RPGStatPanel>
        </div>

        <Tabs tabs={galleryTabs} defaultTabId="controls" />
      </div>
    </PageShell>
  );
}
