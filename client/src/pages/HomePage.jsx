import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Cpu,
  Database,
  Gamepad2,
  HardDrive,
  Laptop,
  MemoryStick,
  Monitor,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react';
import heroSanctuaryArtUrl from '../assets/botanical/hero-forest-sanctuary.svg';
import { fetchGames } from '../api/games.js';
import { searchLaptops } from '../api/hardware.js';
import { fetchCoverage } from '../api/coverage.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useHealthStore } from '../store/useHealthStore.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { MoonlitPetals } from '../components/fx/MoonlitPetals.jsx';
import { TamilAsciiRain } from '../components/fx/TamilAsciiRain.jsx';
import { BotanicalHeroBranches, BotanicalSectionDivider } from '../components/botanical/index.js';
import { Badge } from '../components/ui/Badge.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { GameCard } from '../components/ui/GameCard.jsx';
import { HardwareStat } from '../components/ui/HardwareStat.jsx';
import { FantasyChart } from '../components/ui/FantasyChart.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { SakugaTooltip } from '../components/ui/SakugaComponents.jsx';
import {
  AnimeCharacterTag,
  AnimeTelemetryBadge,
  ComicActionBurst,
  ComicThoughtCloud,
  MangaBackdropTitle,
  MangaColorSwatchTag,
  MangaSparkleGlint,
  TornPaperDivider,
} from '../components/fx/MangaComicAccents.jsx';
import {
  DEMO_LAPTOP_STORY,
  DEMO_PERFORMANCE_CHART,
  DEMO_SETTINGS_PREVIEW,
  EDITORIAL_STEPS,
} from './homePreviewData.js';

export function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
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
    document.title = 'Gaming Intelligence Platform — Know Your Machine';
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
      {/* SECTION 1 — CINEMATIC ASYMMETRIC WOODLAND HERO */}
      <section className="relative overflow-hidden bg-[#14231B] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:min-h-[660px]">
        <img
          src={heroSanctuaryArtUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-80 select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14231B] via-[#14231B]/82 to-[#14231B]/25"
        />
        <div aria-hidden="true" className="manga-speedlines pointer-events-none absolute inset-0" />
        <MangaBackdropTitle text="GAMING CODEX" tone="dark" className="top-24 opacity-85" />
        <MangaSparkleGlint
          color="#FAF6EC"
          stroke="#211F1B"
          className="absolute top-28 right-12 z-[5] hidden h-9 w-9 md:block"
        />
        <MangaSparkleGlint
          color="#E9A6B7"
          stroke="#211F1B"
          className="absolute bottom-24 left-8 z-[5] hidden h-7 w-7 lg:block"
        />
        <MoonlitPetals />
        {/* Smooth left-to-right blur & Dark Forest mist transition over canopy edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] backdrop-blur-[3px]"
          style={{
            maskImage:
              'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 38%, rgba(0,0,0,0) 68%)',
            WebkitMaskImage:
              'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 38%, rgba(0,0,0,0) 68%)',
            background:
              'linear-gradient(90deg, rgba(20,35,27,0.92) 0%, rgba(20,35,27,0.72) 40%, rgba(20,35,27,0) 70%)',
          }}
        />
        <BotanicalHeroBranches />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-b from-transparent to-[#14231B]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="blossom">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-anime">Hardware Codex &amp; Game Telemetry</span>
                </Badge>
                <span className="font-anime-script hidden text-lg text-[#F4C8D2]/90 sm:inline">
                  Sanctuary Edition
                </span>
              </div>

              <h1 className="font-display mt-5 text-4xl leading-[1.03] font-bold tracking-wide text-[#FAF6EC] uppercase italic sm:text-6xl">
                KNOW YOUR MACHINE.
                <span className="mt-1 block text-[#F4C8D2]">ENTER ANY WORLD.</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#C9D2C4] sm:text-base">
                Discover which games your laptop can run, understand your expected performance, and
                find the settings that make every frame count.
              </p>

              {/* Search for a game / Laptop SKU lookup */}
              <div className="mt-7 rounded-xl border-2 border-[#211F1B] bg-[#14231B]/95 p-4 shadow-[6px_6px_0_#AA8950] backdrop-blur-sm">
                <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Search target">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchMode('game');
                      setLaptopResults(null);
                      setLaptopError(null);
                    }}
                    aria-pressed={searchMode === 'game'}
                    data-sakuga-variant="primary"
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold transition ${
                      searchMode === 'game'
                        ? 'border-[#AA8950] bg-[#F1E8D2] text-[#211F1B]'
                        : 'border-[#AA8950]/30 bg-[#203B2B] text-[#C9D2C4] hover:border-[#AA8950]/60'
                    }`}
                  >
                    <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Search Games</span>
                  </button>
                  <button
                    type="button"
                    data-sakuga-variant="primary"
                    onClick={() => setSearchMode('laptop')}
                    aria-pressed={searchMode === 'laptop'}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold transition ${
                      searchMode === 'laptop'
                        ? 'border-[#AA8950] bg-[#F1E8D2] text-[#211F1B]'
                        : 'border-[#AA8950]/30 bg-[#203B2B] text-[#C9D2C4] hover:border-[#AA8950]/60'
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
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#AA8950]"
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
                      className="w-full rounded-lg border border-[#AA8950]/35 bg-[#203B2B]/80 py-2.5 pr-3 pl-9 text-sm text-[#FAF6EC] placeholder:text-[#8F9B8A] focus:border-[#E9A6B7] focus:outline-none"
                    />
                  </div>
                  <SakugaButton type="submit">
                    {searchMode === 'game' ? 'Find Games' : 'Lookup Laptop'}
                  </SakugaButton>
                </form>

                {searchMode === 'laptop' && laptopLoading && (
                  <p className="mt-3 text-xs text-[#C9D2C4]" role="status">
                    Searching verified laptop configurations…
                  </p>
                )}
                {searchMode === 'laptop' && laptopError && (
                  <div className="mt-3">
                    <ErrorState title="Laptop Lookup Failed" message={laptopError} />
                  </div>
                )}
                {searchMode === 'laptop' && laptopResults && (
                  <div className="mt-3 border-t border-[#AA8950]/20 pt-3">
                    {laptopResults.length === 0 ? (
                      <p className="text-xs text-[#C9D2C4]">
                        No exact laptop configuration matched. Try{' '}
                        <Link to="/hardware" className="text-[#F4C8D2] underline">
                          Hardware Studio
                        </Link>{' '}
                        to enter manual specifications.
                      </p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {laptopResults.map((cfg) => (
                          <div
                            key={cfg.id}
                            className="rounded-lg border border-[#AA8950]/25 bg-[#203B2B] p-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-spec font-semibold text-[#AA8950]">
                                {cfg.exactModelCode}
                              </span>
                              <Badge variant="stone">{cfg.verificationStatus}</Badge>
                            </div>
                            <div className="mt-1 text-[#FAF6EC]">
                              {cfg.family?.manufacturer?.name} • {cfg.family?.modelFamily}
                            </div>
                            <div className="mt-0.5 text-[#8F9B8A]">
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

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/games"
                  data-sakuga-variant="primary"
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-[#211F1B] bg-[#F1E8D2] px-5 py-2.5 text-xs font-bold tracking-wider text-[#211F1B] uppercase shadow-[3px_3px_0_#AA8950] transition hover:bg-[#FAF6EC]"
                >
                  <span>Explore Games</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/hardware"
                  data-sakuga-variant="primary"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#AA8950]/55 bg-[#203B2B]/85 px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EC] uppercase shadow-[2px_2px_0_#211F1B] transition hover:border-[#E9A6B7]"
                >
                  <Laptop className="h-3.5 w-3.5 text-[#E9A6B7]" aria-hidden="true" />
                  <span>Select Laptop</span>
                </Link>
                <Link
                  to="/account"
                  data-sakuga-variant="primary"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#AA8950]/40 bg-[#14231B]/80 px-4 py-2.5 text-xs font-semibold tracking-wider text-[#F4C8D2] uppercase shadow-[2px_2px_0_#211F1B] transition hover:border-[#E9A6B7]"
                >
                  <User className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
                  <span>{user ? user.displayName : 'Sign In / Account'}</span>
                </Link>
              </div>
            </div>

            {/* Asymmetric quiet woodland balance & live API provenance vignette */}
            <div className="hidden lg:col-span-5 lg:flex lg:flex-col lg:items-end lg:gap-4">
              <div className="flex w-full max-w-sm items-end justify-between gap-2">
                <ComicThoughtCloud
                  kicker="Thought Bubble"
                  thought="Can my laptop actually hold 60 FPS?"
                  tailDirection="left"
                />
                <ComicActionBurst label="BOOM!!" tone="vermilion" tilt={7} />
              </div>

              <div className="relative w-full max-w-sm rounded-xl border-2 border-[#211F1B] bg-[#14231B]/92 p-5 shadow-[6px_6px_0_#AA8950] backdrop-blur-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AnimeCharacterTag label="CODEX" accentColor="#E9A6B7" />
                    <MangaColorSwatchTag label="PALETTE" />
                  </div>
                  <MangaSparkleGlint
                    color="#FAF6EC"
                    stroke="#211F1B"
                    className="h-5 w-5 shrink-0"
                  />
                </div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <AnimeTelemetryBadge primary="60+" caption="REAL FPS" secondary="TELEMETRY" />
                  <span className="font-anime-script text-sm text-[#AA8950]">
                    Verified Spec Engine
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#AA8950]/35 pb-3">
                  <span className="text-[11px] font-semibold tracking-widest text-[#AA8950] uppercase">
                    Codex Verification Policy
                  </span>
                  <div className="flex items-center gap-2">
                    <SakugaTooltip
                      text="Matches exact GPU TGP watts, VRAM, and CPU cores without guessing."
                      label="Codex methodology details"
                      className="!mt-0 scale-75"
                    />
                    {health?.status === 'ok' ? (
                      <Badge variant="jade">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        <span>API Live</span>
                      </Badge>
                    ) : (
                      <Badge variant="stone">Checking API</Badge>
                    )}
                  </div>
                </div>
                <dl className="mt-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between text-[#C9D2C4]">
                    <dt>GPU TGP &amp; VRAM Match</dt>
                    <dd className="font-numeric font-semibold text-[#FAF6EC]">Deterministic</dd>
                  </div>
                  <div className="flex items-center justify-between text-[#C9D2C4]">
                    <dt>Synthetic FPS Fabrication</dt>
                    <dd className="font-numeric font-semibold text-[#F4C8D2]">Zero Allowed</dd>
                  </div>
                  <div className="flex items-center justify-between text-[#C9D2C4]">
                    <dt>Recorded Titles</dt>
                    <dd className="font-numeric font-semibold text-[#FAF6EC]">
                      {coverage ? coverage.counts.games : '—'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* SECTION 2 — THE GAME COLLECTION (Warm Parchment + Confidential Folder Integration Slot) */}
      <section
        id="game-collection"
        aria-labelledby="game-collection-heading"
        className="parchment-surface manga-halftone relative overflow-x-clip pt-14 pb-14 text-[#211F1B]"
      >
        <MangaBackdropTitle text="ARCHIVE" tone="light" className="top-6 opacity-80" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#211F1B]/25 pb-5">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#A94C36] uppercase">
                Verified Title Index
              </p>
              <h2
                id="game-collection-heading"
                className="font-display mt-1 text-3xl font-bold tracking-wide text-[#14231B] uppercase sm:text-4xl"
              >
                THE GAME COLLECTION
              </h2>
              <p className="mt-1.5 text-sm text-[#5A5244]">
                Explore the worlds you can experience.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ComicThoughtCloud
                kicker="Quick Peek"
                thought="Pop open a dossier folder for exact specs!"
                tailDirection="right"
                className="hidden lg:inline-flex"
              />
              <ComicActionBurst
                label="OPEN!!"
                tone="gold"
                tilt={-5}
                className="hidden sm:inline-flex"
              />
              <MangaSparkleGlint
                color="#E9A6B7"
                stroke="#211F1B"
                className="hidden h-7 w-7 shrink-0 sm:block"
              />
              <Link
                to="/games"
                data-sakuga-variant="primary"
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#211F1B] bg-[#FAF6EC] px-4 py-2 text-xs font-bold tracking-wider text-[#203B2B] uppercase shadow-[3px_3px_0_#211F1B] transition hover:bg-[#F1E8D2]"
              >
                <span>View Full Collection</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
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
              description="Import game records via the lawful Steam or manual import pipeline to populate the collection."
            />
          )}

          {/* Prompt 5 Confidential Folder replacement target wrapper */}
          {!gamesLoading && !gamesError && featuredGames.length > 0 && (
            <div
              data-slot="confidential-folder-grid"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {featuredGames.map((game) => (
                <GameCard
                  key={game.id}
                  surface="light"
                  title={game.title}
                  slug={game.slug}
                  coverUrl={game.coverUrl}
                  developer={game.developer}
                  publisher={game.publisher}
                  releaseDate={game.releaseDate}
                  description={game.description}
                  genres={game.genres}
                  hasRequirements={game.hasRequirements}
                  requirementsSummary={game.requirementsSummary}
                  verifiedBenchmarks={game.verifiedBenchmarks}
                  benchmarkCount={game.benchmarkCount}
                  verificationStatus={game.verificationStatus}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <TornPaperDivider fromColor="#F1E8D2" toColor="#E5D7B9" />

      {/* SECTION 3 — HOW IT WORKS (Editorial Numbered Parchment Ledger, Not 3 Generic Cards) */}
      <section
        aria-labelledby="how-it-works-heading"
        className="bg-[#E5D7B9] pt-12 pb-16 text-[#211F1B]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-widest text-[#294C36] uppercase">
                Methodology
              </p>
              <h2
                id="how-it-works-heading"
                className="font-display mt-2 text-3xl leading-tight font-bold text-[#14231B] uppercase sm:text-4xl"
              >
                YOUR HARDWARE.
                <span className="block text-[#294C36]">YOUR NEXT ADVENTURE.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5A5244]">
                Every recommendation traces directly back to verified chip specifications, official
                engine tiers, and recorded frame-time evidence.
              </p>
              <div className="mt-6 flex flex-wrap items-end gap-3">
                <ComicThoughtCloud
                  kicker="Battle Plan"
                  thought="Pick laptop -> Pick game -> BOOM! Instant verdict!"
                  tailDirection="left"
                />
                <ComicActionBurst label="SYNC!!" tone="blossom" tilt={6} />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-8">
              {EDITORIAL_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="grid items-center gap-4 rounded-xl border-2 border-[#211F1B] bg-[#FAF6EC]/85 px-5 py-5 shadow-[5px_5px_0_#211F1B] sm:grid-cols-12 sm:gap-6"
                >
                  <div className="font-display font-numeric text-4xl font-bold text-[#AA8950] sm:col-span-2 sm:text-5xl">
                    {step.number}
                  </div>
                  <div className="sm:col-span-7">
                    <h3 className="font-display text-xl font-bold tracking-wide text-[#14231B]">
                      {step.number} — {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5A5244]">{step.summary}</p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    <Link
                      to={step.to}
                      data-sakuga-variant="primary"
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#211F1B]/30 bg-[#F1E8D2] px-3 py-1.5 text-xs font-bold tracking-wider text-[#203B2B] uppercase shadow-[2px_2px_0_#211F1B] transition hover:border-[#211F1B] hover:text-[#A94C36]"
                    >
                      <span>{step.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider from="aged-paper" to="forest" flip />

      {/* SECTION 4 — PERFORMANCE PREVIEW & LIVE DATABASE COVERAGE (Dark Forest) */}
      <section
        aria-labelledby="performance-preview-heading"
        className="manga-halftone-dark relative overflow-hidden bg-[#14231B] py-16"
      >
        <MangaBackdropTitle text="TELEMETRY" tone="dark" className="top-8 opacity-80" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#AA8950]/35 pb-5">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#E9A6B7] uppercase">
                Telemetry &amp; Optimization Preview
              </p>
              <h2
                id="performance-preview-heading"
                className="font-display mt-1 text-3xl font-bold tracking-wide text-[#FAF6EC] uppercase sm:text-4xl"
              >
                UNDERSTAND EVERY FRAME.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ComicThoughtCloud
                kicker="Frame Pacing"
                thought="Will 1440p Medium outpace 1080p Ultra?"
                tailDirection="left"
                className="hidden lg:inline-flex"
              />
              <ComicActionBurst
                label="60+ FPS!"
                tone="vermilion"
                tilt={-4}
                className="hidden sm:inline-flex"
              />
              <Badge variant="stone">Illustrative Demonstration Preview</Badge>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Resolution & FPS Chart Preview */}
            <RPGStatPanel
              className="lg:col-span-7"
              title="Resolution & FPS Comparison"
              tamilLabel="Demonstration Profile (Sample 1080p vs 1440p Scaling)"
              badge={<BarChart3 className="h-4 w-4 text-[#E9A6B7]" aria-hidden="true" />}
            >
              <FantasyChart data={DEMO_PERFORMANCE_CHART} targetLine={60} height={240} />
              <p className="mt-3 text-xs text-[#8F9B8A]">
                Illustrative profile values only. Select a laptop in Hardware Studio or submit
                measured runs to compute hardware-specific compatibility and confidence tiers.
              </p>
            </RPGStatPanel>

            {/* Compatibility & Graphics Settings Preview */}
            <RPGStatPanel
              className="lg:col-span-5"
              title="Compatibility & Settings Breakdown"
              tamilLabel="Rule-Backed Graphics Tuning"
              badge={<SlidersHorizontal className="h-4 w-4 text-[#AA8950]" aria-hidden="true" />}
            >
              <div className="space-y-2.5">
                {DEMO_SETTINGS_PREVIEW.map((row) => (
                  <div
                    key={row.setting}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#AA8950]/25 bg-[#14231B]/80 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#FAF6EC]">{row.setting}</div>
                      <div className="text-[#C9D2C4]">{row.recommendation}</div>
                    </div>
                    <Badge variant="forest">{row.impact}</Badge>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#AA8950]/20 pt-3 text-xs">
                <span className="text-[#8F9B8A]">Demo baseline: 8 GB VRAM • Laptop Class</span>
                <Link to="/contribute" className="font-semibold text-[#F4C8D2] hover:underline">
                  Submit Measured Run →
                </Link>
              </div>
            </RPGStatPanel>
          </div>

          {/* Live Database Coverage & Sources */}
          <RPGStatPanel
            className="mt-8"
            title="Disclosed Database Coverage & Sources"
            tamilLabel="Live PostgreSQL Telemetry Inventory"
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
                  <p className="text-xs text-[#8F9B8A]">
                    <HardDrive
                      className="mr-1.5 inline h-3.5 w-3.5 text-[#AA8950]"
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
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* SECTION 5 — LAPTOP PREVIEW (Warm Parchment Sample Rig Story) */}
      <section
        aria-labelledby="laptop-preview-heading"
        className="parchment-surface manga-halftone relative overflow-hidden pt-16 pb-20"
      >
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-widest text-[#A94C36] uppercase">
                Laptop Hardware Intelligence
              </p>
              <h2
                id="laptop-preview-heading"
                className="font-display mt-2 text-3xl font-bold text-[#14231B] uppercase sm:text-4xl"
              >
                EVERY LAPTOP HAS A STORY.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5A5244]">
                Two laptops sharing a GPU name rarely perform identically. Power envelopes (TGP),
                thermal budgets, VRAM capacity, and memory channels determine real compatibility.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <ComicThoughtCloud
                  kicker="Wait a second..."
                  thought="Why does 140W RTX 4060 crush 45W?"
                  tailDirection="right"
                />
                <MangaSparkleGlint color="#AA8950" stroke="#211F1B" className="h-7 w-7 shrink-0" />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/hardware"
                  data-sakuga-variant="primary"
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-[#211F1B] bg-[#14231B] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#FAF6EC] uppercase shadow-[3px_3px_0_#AA8950] transition hover:bg-[#203B2B]"
                >
                  <span>Identify Your Laptop</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/overview"
                  data-sakuga-variant="primary"
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-[#211F1B] bg-[#FAF6EC] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#211F1B] uppercase shadow-[3px_3px_0_#AA8950] transition hover:bg-[#E5D7B9]"
                >
                  <span>Compare Variants</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="parchment-card rounded-2xl p-6 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#AA8950]/35 pb-4">
                  <div>
                    <span className="text-[11px] font-semibold tracking-widest text-[#A94C36] uppercase">
                      {DEMO_LAPTOP_STORY.label}
                    </span>
                    <h3 className="font-display mt-1 text-2xl font-bold text-[#14231B]">
                      {DEMO_LAPTOP_STORY.profileName}
                    </h3>
                  </div>
                  <Badge variant="stone">Demo Sample Profile</Badge>
                </div>

                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#AA8950]/30 bg-[#F1E8D2] p-3">
                    <dt className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5A5244] uppercase">
                      <Cpu className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" />
                      <span>Processor (CPU)</span>
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#14231B]">
                      {DEMO_LAPTOP_STORY.cpu}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-[#AA8950]/30 bg-[#F1E8D2] p-3">
                    <dt className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5A5244] uppercase">
                      <Monitor className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" />
                      <span>Graphics (GPU)</span>
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#14231B]">
                      {DEMO_LAPTOP_STORY.gpu} •{' '}
                      <span className="font-numeric">{DEMO_LAPTOP_STORY.tgp}</span>
                    </dd>
                  </div>
                  <div className="rounded-lg border border-[#AA8950]/30 bg-[#F1E8D2] p-3">
                    <dt className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5A5244] uppercase">
                      <MemoryStick className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" />
                      <span>VRAM &amp; System Memory</span>
                    </dt>
                    <dd className="font-numeric mt-1 text-sm font-semibold text-[#14231B]">
                      {DEMO_LAPTOP_STORY.vram} VRAM • {DEMO_LAPTOP_STORY.ram}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-[#AA8950]/30 bg-[#F1E8D2] p-3">
                    <dt className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5A5244] uppercase">
                      <BarChart3 className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" />
                      <span>Catalog Coverage (Demo)</span>
                    </dt>
                    <dd className="font-numeric mt-1 text-sm font-semibold text-[#14231B]">
                      {DEMO_LAPTOP_STORY.gamesEvaluated} Evaluated •{' '}
                      {DEMO_LAPTOP_STORY.compatibleGames} Compatible
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 border-t border-[#AA8950]/25 pt-4 text-xs leading-relaxed text-[#5A5244]">
                  <strong className="text-[#14231B]">Performance Overview (Demo):</strong>{' '}
                  {DEMO_LAPTOP_STORY.overview}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider
        from="parchment"
        to="transparent"
        withPetals
        className="relative z-10 -mb-20 sm:-mb-28 lg:-mb-36"
      />

      {/* SECTION 6 — MATRIX PREVIEW (Theme-Aligned Forest-Obsidian Tamil Matrix Showcase) */}
      <section
        aria-labelledby="matrix-preview-heading"
        className="relative overflow-hidden bg-[#030805] pt-36 pb-36 sm:pt-44 sm:pb-44 lg:pt-52 lg:pb-52"
      >
        <TamilAsciiRain className="absolute inset-0 z-0 opacity-100" columnWidth={24} fadeEdges />

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-2xl border-2 border-[#AA8950] bg-[#060E09]/88 p-7 text-center shadow-[6px_6px_0_#211F1B] backdrop-blur-sm sm:p-10">
            <ComicActionBurst
              label="LIVE!!"
              tone="gold"
              tilt={8}
              className="mx-auto mb-2 sm:absolute sm:-top-7 sm:-right-6 sm:mb-0"
            />
            <div className="mb-3 flex flex-wrap items-center justify-center gap-4">
              <ComicThoughtCloud
                kicker="Telemetry Feed"
                thought="Every FPS point verified — zero guesses!"
                tailDirection="left"
                className="hidden sm:inline-flex text-left"
              />
              <MangaSparkleGlint color="#E9A6B7" stroke="#211F1B" className="h-8 w-8 shrink-0" />
            </div>
            <Badge variant="blossom">
              <span className="font-anime">Evidence-Backed Architecture</span>
            </Badge>
            <h2
              id="matrix-preview-heading"
              className="font-display mt-4 text-3xl font-bold tracking-wide text-[#FAF6EC] uppercase sm:text-4xl"
            >
              EVERY CATALOG IS A STREAM OF DATA.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#C9D2C4]">
              Behind every compatibility verdict sits deterministic specification parsing, moderated
              community frame-rate runs, and transparent provenance—never guessed averages or
              synthetic numbers.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/contribute"
                data-sakuga-variant="primary"
                className="inline-flex items-center gap-2 rounded-lg border-2 border-[#211F1B] bg-[#FAF6EC] px-5 py-2.5 text-xs font-bold tracking-wider text-[#211F1B] uppercase shadow-[3px_3px_0_#AA8950] transition hover:bg-[#F1E8D2]"
              >
                <span>Contribute Verified Benchmark</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/design-system"
                data-sakuga-variant="primary"
                className="inline-flex items-center gap-2 rounded-lg border border-[#AA8950]/50 bg-[#203B2B] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#F4C8D2] uppercase shadow-[3px_3px_0_#211F1B] transition hover:border-[#E9A6B7]"
              >
                <span>Inspect System Codex</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider
        from="transparent"
        to="forest"
        flip
        withPetals
        className="relative z-10 -mt-20 sm:-mt-28 lg:-mt-36"
      />
    </PageShell>
  );
}
