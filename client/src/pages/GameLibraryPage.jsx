import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { fetchGames } from '../api/games.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { GameCard } from '../components/ui/GameCard.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';

const BASE_GENRES = ['Action', 'RPG', 'Adventure', 'Strategy', 'Shooter', 'Simulation', 'Indie'];

const SORT_OPTIONS = [
  { value: 'title_asc', label: 'Title (A → Z)' },
  { value: 'title_desc', label: 'Title (Z → A)' },
  { value: 'release_desc', label: 'Newest Release' },
  { value: 'updated_desc', label: 'Recently Updated' },
];

export function GameLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const genre = searchParams.get('genre') || '';
  const sort = searchParams.get('sort') || 'title_asc';
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1);

  const [draftSearch, setDraftSearch] = useState(null);
  const searchInput = draftSearch !== null ? draftSearch : search;

  const [reloadNonce, setReloadNonce] = useState(0);
  const requestKey = `${search}|${genre}|${sort}|${page}|${reloadNonce}`;
  const [fetchState, setFetchState] = useState({
    resolvedKey: null,
    games: [],
    pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
    error: null,
  });

  useEffect(() => {
    document.title = 'Game Library — Gaming Intelligence Platform';
  }, []);

  const updateQueryParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, val] of Object.entries(patch)) {
        if (
          val === '' ||
          val === null ||
          val === undefined ||
          (key === 'page' && Number(val) === 1)
        ) {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    let cancelled = false;
    fetchGames({ search, genre, sort, page, limit: 9 })
      .then((result) => {
        if (cancelled) return;
        setFetchState({
          resolvedKey: requestKey,
          games: result.data || [],
          pagination: result.pagination || { page, limit: 9, total: 0, totalPages: 1 },
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setFetchState({
          resolvedKey: requestKey,
          games: [],
          pagination: { page, limit: 9, total: 0, totalPages: 1 },
          error:
            err?.response?.data?.error?.message ||
            err?.message ||
            'Unable to fetch games from the server.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [genre, page, requestKey, search, sort]);

  const loading = fetchState.resolvedKey !== requestKey;
  const { games, pagination, error } = fetchState;

  const genreOptions = useMemo(() => {
    const discovered = new Set(BASE_GENRES);
    for (const g of games) {
      for (const item of g.genres || []) {
        discovered.add(item);
      }
    }
    if (genre) discovered.add(genre);
    return [
      { value: '', label: 'All Genres' },
      ...Array.from(discovered)
        .sort((a, b) => a.localeCompare(b))
        .map((g) => ({ value: g, label: g })),
    ];
  }, [games, genre]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const submitted = searchInput.trim();
    setDraftSearch(null);
    updateQueryParams({ search: submitted, page: 1 });
  }

  function handleClearFilters() {
    setDraftSearch(null);
    setSearchParams(new URLSearchParams());
  }

  function handleRetry() {
    setReloadNonce((n) => n + 1);
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 border-b border-[#c8a25a]/25 pb-6">
          <Badge variant="gold">
            <span className="font-tamil">{TAMIL_LABELS.nav.games.ta} • Catalog</span>
          </Badge>
          <h1 className="font-display mt-3 text-3xl font-bold text-[#f2e8d2]">Game Library</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#cbbda2]">
            Browse verified PC titles and development fixtures with source-backed minimum and
            recommended system requirements.
          </p>
        </header>

        <section
          aria-label="Filter and sort games"
          className="mb-8 rounded-xl border border-[#c8a25a]/30 bg-[#1b1814] p-4"
        >
          <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
            <form onSubmit={handleSearchSubmit} className="lg:col-span-6">
              <label
                htmlFor="library-search-input"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
              >
                Search Title, Developer, or Publisher
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#c8a25a]"
                  />
                  <input
                    id="library-search-input"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setDraftSearch(e.target.value)}
                    placeholder="Filter games…"
                    className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] py-2.5 pr-3 pl-9 text-sm text-[#f2e8d2] placeholder:text-[#8f8574]"
                  />
                </div>
                <SakugaButton type="submit">Search</SakugaButton>
              </div>
            </form>

            <div className="lg:col-span-3">
              <Select
                label="Genre"
                value={genre}
                onChange={(nextGenre) => updateQueryParams({ genre: nextGenre, page: 1 })}
                options={genreOptions}
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                label="Sort By"
                value={sort}
                onChange={(nextSort) => updateQueryParams({ sort: nextSort, page: 1 })}
                options={SORT_OPTIONS}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#c8a25a]/15 pt-3 text-xs text-[#8f8574]">
            <span>
              Showing {games.length} of {pagination.total} game(s)
              {search ? ` matching "${search}"` : ''}
              {genre ? ` in ${genre}` : ''}
            </span>
            {(search || genre || sort !== 'title_asc' || page > 1) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-semibold text-[#e0bc72] hover:underline"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </section>

        {loading && (
          <Loading
            label="Fetching games from catalog API…"
            tamilLabel={TAMIL_LABELS.sections.analysisRunning}
            showAsciiRain
          />
        )}

        {!loading && error && (
          <ErrorState title="Unable to load Game Library" message={error} onRetry={handleRetry} />
        )}

        {!loading && !error && games.length === 0 && (
          <EmptyState
            title="No matching games found"
            description="No catalog records matched your current search or genre filter."
            action={
              (search || genre) && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded border border-[#c8a25a]/60 bg-[#231f1a] px-4 py-2 text-xs font-semibold text-[#f2e8d2] hover:border-[#e0bc72]"
                >
                  Reset Search Filters
                </button>
              )
            }
          />
        )}

        {!loading && !error && games.length > 0 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {games.map((game) => (
                <GameCard
                  key={game.id}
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

            {pagination.totalPages > 1 && (
              <nav
                aria-label="Catalog pagination"
                className="mt-8 flex items-center justify-center gap-3"
              >
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => updateQueryParams({ page: pagination.page - 1 })}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c8a25a]/40 bg-[#1b1814] px-3 py-2 text-xs font-semibold text-[#f2e8d2] transition hover:border-[#e0bc72] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <span className="font-mono-spec text-xs text-[#cbbda2]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateQueryParams({ page: pagination.page + 1 })}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c8a25a]/40 bg-[#1b1814] px-3 py-2 text-xs font-semibold text-[#f2e8d2] transition hover:border-[#e0bc72] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
