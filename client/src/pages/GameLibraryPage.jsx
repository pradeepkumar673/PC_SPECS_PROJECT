import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { fetchGames } from '../api/games.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { BotanicalSectionDivider } from '../components/botanical/index.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { GameCard } from '../components/ui/GameCard.jsx';
import { SearchInput } from '../components/ui/Input.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { Select } from '../components/ui/Select.jsx';
import {
  ComicActionBurst,
  ComicThoughtCloud,
  MangaBackdropTitle,
  MangaCloudBand,
  MangaStarLogo,
} from '../components/fx/MangaComicAccents.jsx';

const BASE_GENRES = ['Action', 'RPG', 'Adventure', 'Strategy', 'Shooter', 'Simulation', 'Indie'];

const SORT_OPTIONS = [
  { value: 'title_asc', label: 'Title (A → Z)' },
  { value: 'title_desc', label: 'Title (Z → A)' },
  { value: 'release_desc', label: 'Newest Release' },
  { value: 'release_asc', label: 'Oldest Release' },
  { value: 'updated_desc', label: 'Recently Updated' },
];

const YEAR_OPTIONS = [
  { value: '', label: 'All Release Years' },
  ...Array.from({ length: 12 }, (_, idx) => {
    const yr = String(2026 - idx);
    return { value: yr, label: yr };
  }),
];

const RAM_OPTIONS = [
  { value: '', label: 'Any RAM Requirement' },
  { value: '8', label: 'Fits ≤ 8 GB RAM' },
  { value: '16', label: 'Fits ≤ 16 GB RAM' },
  { value: '32', label: 'Fits ≤ 32 GB RAM' },
];

const COMPATIBILITY_OPTIONS = [
  { value: 'all', label: 'All Compatibility & Spec States' },
  { value: 'recorded', label: 'Official Specs Recorded' },
  { value: 'active_ram', label: 'Fits Selected Laptop RAM' },
  { value: 'benchmarked', label: 'Has Verified FPS Benchmarks' },
];

export function GameLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeHardware = useHardwareStore((s) => s.activeHardware);

  const search = searchParams.get('search') || '';
  const genre = searchParams.get('genre') || '';
  const releaseYear = searchParams.get('releaseYear') || '';
  const maxRamGb = searchParams.get('maxRamGb') || '';
  const compatibility = searchParams.get('compat') || 'all';
  const sort = searchParams.get('sort') || 'title_asc';
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1);

  const [draftSearch, setDraftSearch] = useState(null);
  const searchInput = draftSearch !== null ? draftSearch : search;
  const [extraLimit, setExtraLimit] = useState(9);

  const [reloadNonce, setReloadNonce] = useState(0);
  const effectiveMaxRam =
    maxRamGb ||
    (compatibility === 'active_ram' && activeHardware?.ramGb ? String(activeHardware.ramGb) : '');
  const hasRequirementsParam = compatibility === 'recorded' ? 'true' : 'all';

  const requestKey = `${search}|${genre}|${releaseYear}|${effectiveMaxRam}|${hasRequirementsParam}|${sort}|${page}|${extraLimit}|${reloadNonce}`;
  const [fetchState, setFetchState] = useState({
    resolvedKey: null,
    games: [],
    pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
    error: null,
  });

  useEffect(() => {
    document.title = 'Game Library — Gaming Intelligence Platform';
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchGames({
      search,
      genre,
      releaseYear,
      maxRamGb: effectiveMaxRam,
      hasRequirements: hasRequirementsParam,
      page,
      limit: extraLimit,
      sort,
    })
      .then((payload) => {
        if (cancelled) return;
        setFetchState({
          resolvedKey: requestKey,
          games: payload.data || [],
          pagination: payload.pagination || { page: 1, limit: extraLimit, total: 0, totalPages: 1 },
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setFetchState({
          resolvedKey: requestKey,
          games: [],
          pagination: { page: 1, limit: extraLimit, total: 0, totalPages: 1 },
          error:
            err?.response?.data?.error?.message ||
            err?.message ||
            'Unable to load games from backend.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [
    effectiveMaxRam,
    extraLimit,
    genre,
    hasRequirementsParam,
    page,
    releaseYear,
    requestKey,
    search,
    sort,
  ]);

  const loading = fetchState.resolvedKey !== requestKey;
  const { games: rawGames, pagination, error } = fetchState;

  const games = useMemo(() => {
    if (compatibility === 'benchmarked') {
      return rawGames.filter((g) => (g.benchmarkCount || 0) > 0);
    }
    return rawGames;
  }, [compatibility, rawGames]);

  const genreOptions = useMemo(() => {
    const merged = new Set(BASE_GENRES);
    for (const game of rawGames) {
      for (const g of game.genres || []) merged.add(g);
    }
    return [
      { value: '', label: 'All Genres' },
      ...Array.from(merged)
        .sort()
        .map((g) => ({ value: g, label: g })),
    ];
  }, [rawGames]);

  function updateQueryParams(updates) {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (
        val === undefined ||
        val === null ||
        val === '' ||
        (key === 'page' && Number(val) === 1)
      ) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    }
    setSearchParams(next);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const cleaned = searchInput.trim();
    setDraftSearch(null);
    updateQueryParams({ search: cleaned, page: 1 });
  }

  function handleClearFilters() {
    setDraftSearch('');
    setExtraLimit(9);
    setSearchParams({});
  }

  const handleRetry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const hasActiveFilters = Boolean(
    search ||
    genre ||
    releaseYear ||
    maxRamGb ||
    compatibility !== 'all' ||
    sort !== 'title_asc' ||
    page > 1
  );

  return (
    <PageShell>
      {/* Dark Forest Archive Header */}
      <section className="manga-speedlines relative overflow-hidden bg-[#14231B] pt-10 pb-14 text-[#FAF6EC]">
        <MangaBackdropTitle text="GAME LIBRARY" tone="dark" className="top-4 opacity-80" />
        <MangaCloudBand position="bottom" surface="forest" className="z-0 opacity-90" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Breadcrumbs
                className="mb-3"
                items={[{ label: 'Home', to: '/' }, { label: 'Game Library' }]}
              />
              <Badge variant="gold">Curated Catalog Index</Badge>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-wide text-[#FAF6EC] sm:text-4xl">
                Game Library
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#C9D2C4]">
                Collectible dossier archive of verified PC titles and development fixtures. Open any
                confidential folder to inspect release provenance, requirements, and recorded
                benchmarks.
              </p>
            </div>
            <div className="hidden items-center gap-3 md:flex">
              <ComicThoughtCloud
                kicker="Catalog Archive"
                thought="Pop open any folder to inspect specs!"
                tailDirection="left"
              />
              <ComicActionBurst label="BOOM!!" tone="gold" tilt={6} />
            </div>
          </div>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* Warm Parchment Filter & Collectible Archive Grid */}
      <section className="parchment-surface manga-halftone overflow-x-clip py-10 text-[#211F1B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <section
            aria-label="Filter and sort games"
            className="mb-8 rounded-xl border-2 border-[#211F1B] bg-[#FAF6EC] p-4 shadow-[5px_5px_0_#AA8950]"
          >
            <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
              <form onSubmit={handleSearchSubmit} className="lg:col-span-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <SearchInput
                    id="library-search-input"
                    surface="light"
                    label="Search Title, Developer, or Publisher"
                    value={searchInput}
                    onChange={(e) => setDraftSearch(e.target.value)}
                    onClear={() => {
                      setDraftSearch('');
                      updateQueryParams({ search: '', page: 1 });
                    }}
                    placeholder="Filter games…"
                    className="flex-1"
                  />
                  <SakugaButton type="submit">Search</SakugaButton>
                </div>
              </form>

              <div className="lg:col-span-3">
                <Select
                  label="Genre"
                  surface="light"
                  value={genre}
                  onChange={(nextGenre) => updateQueryParams({ genre: nextGenre, page: 1 })}
                  options={genreOptions}
                />
              </div>

              <div className="lg:col-span-3">
                <Select
                  label="Sort By"
                  surface="light"
                  value={sort}
                  onChange={(nextSort) => updateQueryParams({ sort: nextSort, page: 1 })}
                  options={SORT_OPTIONS}
                />
              </div>
            </div>

            {/* Hardware, Release-Year & Compatibility Filter Row */}
            <div className="mt-4 grid gap-4 border-t border-[#AA8950]/25 pt-4 sm:grid-cols-3">
              <Select
                label="Release Year"
                surface="light"
                value={releaseYear}
                onChange={(nextYear) => updateQueryParams({ releaseYear: nextYear, page: 1 })}
                options={YEAR_OPTIONS}
              />

              <Select
                label="Hardware RAM Requirement"
                surface="light"
                value={maxRamGb}
                onChange={(nextRam) => updateQueryParams({ maxRamGb: nextRam, page: 1 })}
                options={RAM_OPTIONS}
              />

              <Select
                label="Compatibility Filter"
                surface="light"
                value={compatibility}
                onChange={(nextCompat) =>
                  updateQueryParams({ compat: nextCompat === 'all' ? '' : nextCompat, page: 1 })
                }
                options={COMPATIBILITY_OPTIONS}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#AA8950]/20 pt-3 text-xs text-[#5A5244]">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
                <span>
                  Showing <strong className="font-numeric">{games.length}</strong> of{' '}
                  <strong className="font-numeric">{pagination.total}</strong> game(s)
                  {search ? ` matching "${search}"` : ''}
                  {genre ? ` in ${genre}` : ''}
                  {releaseYear ? ` (${releaseYear})` : ''}
                </span>
              </span>
              <div className="flex items-center gap-3">
                <ComicThoughtCloud
                  kicker="Pro Tip"
                  thought="Filter by max RAM or compatibility tier!"
                  tailDirection="right"
                  className="hidden xl:inline-flex"
                />
                <MangaStarLogo
                  color="#AA8950"
                  stroke="#211F1B"
                  className="hidden h-6 w-6 shrink-0 xl:block"
                />
                {hasActiveFilters && (
                  <Button variant="text" surface="light" size="sm" onClick={handleClearFilters}>
                    Clear All Filters
                  </Button>
                )}
              </div>
            </div>
          </section>

          {loading && <Loading label="Fetching games from catalog API…" showAsciiRain />}

          {!loading && error && (
            <ErrorState title="Unable to load Game Library" message={error} onRetry={handleRetry} />
          )}

          {!loading && !error && games.length === 0 && (
            <EmptyState
              surface="light"
              title="No matching games found"
              description="No catalog records matched your current search, release-year, hardware, or compatibility filters."
              action={
                hasActiveFilters && (
                  <Button variant="outline" surface="light" size="sm" onClick={handleClearFilters}>
                    Reset Search Filters
                  </Button>
                )
              }
            />
          )}

          {!loading && !error && games.length > 0 && (
            <>
              <div
                data-slot="confidential-folder-grid"
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {games.map((game) => (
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
                    activeHardware={activeHardware}
                  />
                ))}
              </div>

              {(pagination.totalPages > 1 || games.length < pagination.total) && (
                <div className="mt-10 flex flex-col items-center gap-4">
                  {games.length < pagination.total && (
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => setExtraLimit((prev) => Math.min(50, prev + 9))}
                    >
                      Load More Titles
                    </Button>
                  )}

                  {pagination.totalPages > 1 && (
                    <div className="flex flex-col items-center gap-2">
                      <span className="font-numeric text-xs text-[#5A5244]">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <Pagination
                        surface="light"
                        page={pagination.page}
                        totalPages={pagination.totalPages}
                        onPageChange={(nextPage) => updateQueryParams({ page: nextPage })}
                      />
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <BotanicalSectionDivider from="parchment" to="forest" flip />
    </PageShell>
  );
}
