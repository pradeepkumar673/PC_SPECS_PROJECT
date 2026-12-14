import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Database,
  Gamepad2,
  HardDrive,
  Laptop,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { fetchGames } from '../api/games.js';
import { searchLaptops } from '../api/hardware.js';
import { fetchCoverage } from '../api/coverage.js';
import { useHealthStore } from '../store/useHealthStore.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';
import { BotanicalHeroBranches, BotanicalSectionDivider } from '../components/botanical/index.js';
import { Badge } from '../components/ui/Badge.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { GameCard } from '../components/ui/GameCard.jsx';
import { HardwareStat } from '../components/ui/HardwareStat.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';

export function HomePage() {
  const navigate = useNavigate();
  const { health, refreshHealth } = useHealthStore();

  const [searchMode, setSearchMode] = useState('game');
  const [searchQuery, setSearchQuery] = useState('');

  const [reloadNonce, setReloadNonce] = useState(0);
  const [featuredGames, setFeaturedGames] = useState([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [gamesError, setGamesError] = useState(null);

  const [coverage, setCoverage] = useState(null);
  const [coverageError, setCoverageError] = useState(null);

  const [laptopResults, setLaptopResults] = useState(null);
  const [laptopLoading, setLaptopLoading] = useState(false);
  const [laptopError, setLaptopError] = useState(null);

  useEffect(() => {
    document.title = 'Gaming Intelligence Platform — Tamil Hardware & Game Discovery';
  }, []);

  const handleRetryHomeData = useCallback(() => {
    setGamesLoading(true);
    setGamesError(null);
    setCoverageError(null);
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    refreshHealth();
    let cancelled = false;

    Promise.all([fetchGames({ limit: 6, page: 1, sort: 'title_asc' }), fetchCoverage()])
      .then(([gamesPayload, coveragePayload]) => {
        if (cancelled) return;
        setFeaturedGames(gamesPayload.data || []);
        setCoverage(coveragePayload || null);
        setGamesError(null);
        setCoverageError(null);
        setGamesLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err?.response?.data?.error?.message ||
          err?.message ||
          'Unable to load game catalog from API.';
        setGamesError(msg);
        setCoverageError(msg);
        setGamesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshHealth, reloadNonce]);

  async function handleHeroSearchSubmit(event) {
    event.preventDefault();
    const cleaned = searchQuery.trim();

    if (searchMode === 'game') {
      const target = cleaned ? `/games?search=${encodeURIComponent(cleaned)}` : '/games';
      navigate(target);
      return;
    }

    setLaptopLoading(true);
    setLaptopError(null);
    try {
      const result = await searchLaptops({ q: cleaned, limit: 4 });
      setLaptopResults(result.data || []);
    } catch (err) {
      setLaptopError(
        err?.response?.data?.error?.message || err?.message || 'Unable to search laptop configs.'
      );
      setLaptopResults(null);
    } finally {
      setLaptopLoading(false);
    }
  }

  return (
    <PageShell transparentHeader>
      {/* Dark Forest Hero with Botanical Branches & Moonlit Petals behind interactive controls */}
      <section className="relative overflow-hidden bg-[#14231B] pt-24 pb-12 sm:pt-28 sm:pb-16">
        <MoonlitPetals />
        <BotanicalHeroBranches />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge variant="blossom">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-tamil">{TAMIL_LABELS.sections.heroEyebrow}</span>
            </Badge>

            <h1 className="font-display mt-4 text-4xl leading-tight font-bold text-[#FAF6EC] sm:text-5xl">
              Gaming Hardware Intelligence
            </h1>
            <p className="font-tamil-serif mt-2 text-lg text-[#F4C8D2] sm:text-xl">
              {TAMIL_LABELS.sections.heroHeading}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#C9D2C4] sm:text-base">
              Match exact laptop hardware configurations against verified PC game requirements and
              evidence-backed FPS benchmarks—with transparent confidence levels and zero fabricated
              claims.
            </p>

            {/* Dual Game / Laptop Entry Search */}
            <div className="mt-6 rounded-xl border border-[#AA8950]/45 bg-[#14231B]/92 p-3.5 shadow-xl backdrop-blur-sm">
              <div className="mb-2.5 flex flex-wrap gap-2" role="group" aria-label="Search target">
                <button
                  type="button"
                  onClick={() => {
                    setSearchMode('game');
                    setLaptopResults(null);
                    setLaptopError(null);
                  }}
                  aria-pressed={searchMode === 'game'}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold transition ${
                    searchMode === 'game'
                      ? 'border-[#c8a25a] bg-[#f2e8d2] text-[#171411]'
                      : 'border-[#c8a25a]/30 bg-[#1b1814] text-[#cbbda2] hover:border-[#c8a25a]/60'
                  }`}
                >
                  <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Search Games</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSearchMode('laptop')}
                  aria-pressed={searchMode === 'laptop'}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold transition ${
                    searchMode === 'laptop'
                      ? 'border-[#c8a25a] bg-[#f2e8d2] text-[#171411]'
                      : 'border-[#c8a25a]/30 bg-[#1b1814] text-[#cbbda2] hover:border-[#c8a25a]/60'
                  }`}
                >
                  <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lookup Laptop SKU</span>
                </button>
              </div>

              <form
                onSubmit={handleHeroSearchSubmit}
                className="flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <label htmlFor="hero-search-input" className="sr-only">
                  {searchMode === 'game'
                    ? 'Search PC games by title or publisher'
                    : 'Search exact laptop model code or GPU'}
                </label>
                <div className="relative flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#c8a25a]"
                  />
                  <input
                    id="hero-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      searchMode === 'game'
                        ? 'Search PC games (e.g. Sample Action RPG)…'
                        : 'Search exact laptop code (e.g. SAMPLE-82Y90001US) or GPU…'
                    }
                    className="w-full rounded-lg border border-[#c8a25a]/30 bg-[#1b1814] py-2.5 pr-3 pl-9 text-sm text-[#f2e8d2] placeholder:text-[#8f8574]"
                  />
                </div>
                <SakugaButton type="submit">
                  {searchMode === 'game' ? 'Find Games' : 'Lookup Laptop'}
                </SakugaButton>
              </form>

              {searchMode === 'laptop' && laptopLoading && (
                <p className="mt-3 text-xs text-[#cbbda2]" role="status">
                  Searching verified laptop configurations…
                </p>
              )}
              {searchMode === 'laptop' && laptopError && (
                <div className="mt-3">
                  <ErrorState title="Laptop Lookup Failed" message={laptopError} />
                </div>
              )}
              {searchMode === 'laptop' && laptopResults && (
                <div className="mt-3 border-t border-[#c8a25a]/20 pt-3">
                  {laptopResults.length === 0 ? (
                    <p className="text-xs text-[#cbbda2]">
                      No exact laptop configuration matched. Exact SKU selection and manual spec
                      builder arrive in Step 07.
                    </p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {laptopResults.map((cfg) => (
                        <div
                          key={cfg.id}
                          className="rounded-lg border border-[#c8a25a]/25 bg-[#1b1814] p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-spec font-semibold text-[#e0bc72]">
                              {cfg.exactModelCode}
                            </span>
                            <Badge variant="stone">{cfg.verificationStatus}</Badge>
                          </div>
                          <div className="mt-1 text-[#f2e8d2]">
                            {cfg.family?.manufacturer?.name} • {cfg.family?.modelFamily}
                          </div>
                          <div className="mt-0.5 text-[#8f8574]">
                            {cfg.cpu?.model} • {cfg.gpu?.model} ({cfg.gpu?.deviceClass})
                            {cfg.gpuTgpW ? ` • ${cfg.gpuTgpW}W TGP` : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/games"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8a25a] bg-[#f2e8d2] px-4 py-2 text-xs font-bold tracking-wide text-[#171411] uppercase transition hover:bg-[#e0bc72]"
              >
                <span>Browse Game Library</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/hardware"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8a25a]/60 bg-[#231f1a] px-4 py-2 text-xs font-semibold tracking-wide text-[#f2e8d2] uppercase transition hover:border-[#e0bc72]"
              >
                <Laptop className="h-3.5 w-3.5 text-[#c8a25a]" aria-hidden="true" />
                <span>Identify Laptop Hardware</span>
              </Link>
              <Link
                to="/design-system"
                className="inline-flex items-center rounded-lg border border-[#c8a25a]/45 bg-[#1b1814] px-4 py-2 text-xs font-semibold tracking-wide text-[#e0bc72] uppercase transition hover:border-[#e0bc72]"
              >
                Component Gallery
              </Link>
            </div>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* Parchment Band: Featured Games from API */}
      <section
        aria-labelledby="featured-games-heading"
        className="parchment-surface py-12 text-[#211F1B]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#AA8950]/30 pb-4">
            <div>
              <p className="font-tamil text-xs font-semibold text-[#A94C36]">
                {TAMIL_LABELS.nav.games.ta}
              </p>
              <h2
                id="featured-games-heading"
                className="font-display text-3xl font-bold text-[#14231B]"
              >
                Featured Catalog Titles
              </h2>
            </div>
            <Link
              to="/games"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#203B2B] hover:underline"
            >
              <span>View Full Library</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {gamesLoading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-xl border border-[#AA8950]/30 bg-[#FAF6EC] p-4"
                >
                  <Skeleton className="aspect-[16/9] w-full" />
                  <Skeleton className="mt-4 h-5 w-2/3" />
                  <Skeleton className="mt-2 h-4 w-1/2" />
                </div>
              ))}
            </div>
          )}

          {!gamesLoading && gamesError && (
            <ErrorState
              title="Could not load games"
              message={gamesError}
              onRetry={handleRetryHomeData}
            />
          )}

          {!gamesLoading && !gamesError && featuredGames.length === 0 && (
            <EmptyState
              surface="light"
              title="No games in catalog yet"
              description="Import game records via the lawful Steam or manual import pipeline to populate the library."
            />
          )}

          {!gamesLoading && !gamesError && featuredGames.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredGames.map((game) => (
                <GameCard
                  key={game.id}
                  surface="light"
                  title={game.title}
                  slug={game.slug}
                  coverUrl={game.coverUrl}
                  developer={game.developer}
                  genres={game.genres}
                  hasRequirements={game.hasRequirements}
                  verificationStatus={game.verificationStatus}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <BotanicalSectionDivider from="parchment" to="forest" flip />

      {/* Dark Forest Band: Capability Explanation + Disclosed Coverage */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <RPGStatPanel
            title="Transparent Compatibility"
            tamilLabel={TAMIL_LABELS.sections.compatibility}
          >
            <p className="text-sm leading-relaxed text-[#cbbda2]">
              Component-by-component evaluation across CPU, exact GPU class (laptop vs desktop vs
              integrated), VRAM, RAM, storage, and GPU TGP—flagging missing specs instead of
              guessing.
            </p>
          </RPGStatPanel>

          <RPGStatPanel title="Evidence-Backed FPS" tamilLabel={TAMIL_LABELS.nav.performance.ta}>
            <p className="text-sm leading-relaxed text-[#cbbda2]">
              Benchmark-backed ranges disclose exact test conditions, sample counts, and confidence
              tiers. Official minimum/recommended labels are never converted into fake FPS numbers.
            </p>
          </RPGStatPanel>

          <RPGStatPanel title="Graphics Optimization" tamilLabel={TAMIL_LABELS.nav.analysis.ta}>
            <div className="flex items-start gap-2.5 text-sm leading-relaxed text-[#cbbda2]">
              <SlidersHorizontal
                className="mt-1 h-4 w-4 shrink-0 text-[#c8a25a]"
                aria-hidden="true"
              />
              <p>
                Game-specific graphics rules recommend practical presets while excluding unsupported
                hardware features (such as DLSS on non-NVIDIA GPUs).
              </p>
            </div>
          </RPGStatPanel>
        </div>

        <RPGStatPanel
          className="mt-8"
          title="Disclosed Database Coverage & Sources"
          tamilLabel={TAMIL_LABELS.sections.provenance}
          badge={
            health?.status === 'ok' ? (
              <Badge variant="jade">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>API Live</span>
              </Badge>
            ) : (
              <Badge variant="stone">API Status Pending</Badge>
            )
          }
        >
          {coverageError && !coverage ? (
            <ErrorState
              title="Coverage metadata unavailable"
              message={coverageError}
              onRetry={handleRetryHomeData}
            />
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <HardwareStat
                  label="Catalog Games"
                  value={coverage ? String(coverage.counts.games) : null}
                  unknownText="Loading"
                  icon={Gamepad2}
                />
                <HardwareStat
                  label="Laptop Configs"
                  value={coverage ? String(coverage.counts.laptopConfigurations) : null}
                  unknownText="Loading"
                  icon={Laptop}
                />
                <HardwareStat
                  label="CPUs / GPUs"
                  value={coverage ? `${coverage.counts.cpus} / ${coverage.counts.gpus}` : null}
                  unknownText="Loading"
                  icon={Cpu}
                />
                <HardwareStat
                  label="Benchmarks"
                  value={coverage ? String(coverage.counts.benchmarks) : null}
                  subvalue="Observed records only"
                  unknownText="Loading"
                  icon={Database}
                />
              </div>

              {coverage?.disclosure && (
                <p className="text-xs text-[#8f8574]">
                  <HardDrive
                    className="mr-1.5 inline h-3.5 w-3.5 text-[#c8a25a]"
                    aria-hidden="true"
                  />
                  {coverage.disclosure}
                  {coverage.lastUpdatedAt
                    ? ` Last source sync: ${new Date(coverage.lastUpdatedAt).toISOString().slice(0, 10)}.`
                    : ''}
                </p>
              )}
            </div>
          )}
        </RPGStatPanel>
      </section>
    </PageShell>
  );
}
