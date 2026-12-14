import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchGames } from '../api/games.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { Button } from '../components/ui/Button.jsx';
import { GameCard } from '../components/ui/GameCard.jsx';
import { SearchInput } from '../components/ui/Input.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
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
          <Breadcrumbs
            className="mb-3"
            items={[{ label: 'Home', to: '/' }, { label: 'Game Library' }]}
          />
          <h1 className="font-display text-3xl font-bold text-[#FAF6EC]">Game Library</h1>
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
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <SearchInput
                  id="library-search-input"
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
              <Button variant="text" size="sm" onClick={handleClearFilters}>
                Clear All Filters
              </Button>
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
                <Button variant="outline" size="sm" onClick={handleClearFilters}>
                  Reset Search Filters
                </Button>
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
                  releaseDate={game.releaseDate}
                  genres={game.genres}
                  hasRequirements={game.hasRequirements}
                  requirementsSummary={game.requirementsSummary}
                  benchmarkCount={game.benchmarkCount}
                  verificationStatus={game.verificationStatus}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-8 flex flex-col items-center gap-3">
                <span className="font-numeric text-xs text-[#C9D2C4]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(nextPage) => updateQueryParams({ page: nextPage })}
                />
              </div>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
