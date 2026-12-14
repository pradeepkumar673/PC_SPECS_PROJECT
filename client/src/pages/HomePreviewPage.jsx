import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Database, Gamepad2, HardDrive, Search, Sparkles } from 'lucide-react';
import { apiClient, fetchApiHealth } from '../api/client.js';
import { useHealthStore } from '../store/useHealthStore.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { HardwareStat } from '../components/ui/HardwareStat.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { useToast } from '../components/ui/toastContext.js';

export function HomePreviewPage() {
  const { health, loading: healthLoading, error: healthError, refreshHealth } = useHealthStore();
  const [coverage, setCoverage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    refreshHealth();
    apiClient
      .get('/api/coverage')
      .then((res) => setCoverage(res.data?.data || null))
      .catch(() => setCoverage(null));
  }, [refreshHealth]);

  function handleHeroSearchSubmit(event) {
    event.preventDefault();
    const cleaned = searchQuery.trim();
    if (!cleaned) {
      showToast('Enter a laptop model or game title.');
      return;
    }
    showToast(`Query queued: ${cleaned}`);
  }

  return (
    <PageShell>
      {/* Signature Hero with Moonlit Petals behind interactive controls */}
      <section className="relative overflow-hidden border-b border-[#c8a25a]/25 bg-[#15120f] py-12 sm:py-16">
        <MoonlitPetals />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge variant="gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-tamil">{TAMIL_LABELS.sections.heroEyebrow}</span>
            </Badge>

            <h1 className="font-display mt-4 text-3xl leading-tight font-bold text-[#f2e8d2] sm:text-5xl">
              Gaming Hardware Intelligence
            </h1>
            <p className="font-tamil-serif mt-2 text-lg text-[#e0bc72] sm:text-xl">
              {TAMIL_LABELS.sections.heroHeading}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#cbbda2] sm:text-base">
              Match exact laptop hardware configurations against verified game requirements and
              evidence-backed FPS benchmarks—with transparent confidence levels and zero fabricated
              numbers.
            </p>

            <form
              onSubmit={handleHeroSearchSubmit}
              className="mt-6 flex flex-col gap-3 rounded-xl border border-[#c8a25a]/40 bg-[#12100e]/90 p-3 shadow-xl backdrop-blur-sm sm:flex-row sm:items-center"
            >
              <label htmlFor="hero-hardware-search" className="sr-only">
                Search laptop model or PC game
              </label>
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#c8a25a]"
                />
                <input
                  id="hero-hardware-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search exact laptop code (e.g. 82Y90001US) or game…"
                  className="w-full rounded-lg border border-[#c8a25a]/30 bg-[#1b1814] py-2.5 pr-3 pl-9 text-sm text-[#f2e8d2] placeholder:text-[#8f8574]"
                />
              </div>
              <SakugaButton type="submit">Check Readiness</SakugaButton>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/design-system"
                className="inline-flex items-center rounded-lg border border-[#c8a25a]/50 bg-[#231f1a] px-4 py-2 text-xs font-semibold tracking-wide text-[#e0bc72] uppercase transition hover:border-[#e0bc72] hover:bg-[#2c261f]"
              >
                Open Component Gallery →
              </Link>
              <span className="text-xs text-[#8f8574]">
                Step 05 Design Foundation • Live API connected
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Live API Health & Disclosed Coverage Snapshot */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <RPGStatPanel
            title="API Runtime & Health"
            tamilLabel={TAMIL_LABELS.nav.performance.ta}
            badge={
              health ? (
                <Badge variant="jade">API {health.status?.toUpperCase()}</Badge>
              ) : (
                <Badge variant="stone">Checking</Badge>
              )
            }
          >
            {healthLoading && !health && (
              <Loading label="Connecting to Express health endpoint…" showAsciiRain />
            )}

            {healthError && (
              <ErrorState
                title="API Unreachable"
                message={healthError}
                onRetry={() => {
                  fetchApiHealth().catch(() => {});
                  refreshHealth();
                }}
              />
            )}

            {health && (
              <div className="space-y-3">
                <HardwareStat label="Service" value={health.service} icon={Database} />
                <HardwareStat
                  label="Environment"
                  value={`${health.environment} (v${health.version})`}
                  icon={Cpu}
                />
                <HardwareStat
                  label="Env Readiness"
                  value={health.env?.ready ? 'Configured' : 'Pending Vars'}
                  subvalue={
                    health.env?.missing?.length
                      ? `Missing: ${health.env.missing.join(', ')}`
                      : 'All required keys set'
                  }
                  icon={HardDrive}
                />
              </div>
            )}
          </RPGStatPanel>

          <RPGStatPanel
            title="Disclosed Catalog Coverage"
            tamilLabel={TAMIL_LABELS.sections.provenance}
            badge={<Badge variant="gold">Step 05 Preview</Badge>}
          >
            <div className="space-y-3">
              <HardwareStat
                label="Games Catalog"
                value={coverage ? `${coverage.counts.games} title(s)` : null}
                unknownText="Loading"
                icon={Gamepad2}
              />
              <HardwareStat
                label="Exact Laptop Configs"
                value={coverage ? `${coverage.counts.laptopConfigurations} config(s)` : null}
                unknownText="Loading"
                icon={HardDrive}
              />
              <HardwareStat
                label="Verified Benchmarks"
                value={coverage ? `${coverage.counts.benchmarks} record(s)` : null}
                subvalue="No fabricated FPS values"
                unknownText="Loading"
                icon={Cpu}
              />
            </div>
          </RPGStatPanel>
        </div>
      </section>
    </PageShell>
  );
}
