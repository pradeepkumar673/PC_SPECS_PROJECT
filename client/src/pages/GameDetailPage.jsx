import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Cpu,
  ExternalLink,
  Gamepad2,
  HardDrive,
  Info,
  Monitor,
  ShieldCheck,
} from 'lucide-react';
import { fetchGameBySlug, fetchGameRequirements } from '../api/games.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { HardwareStat } from '../components/ui/HardwareStat.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';

export function GameDetailPage() {
  const { slug } = useParams();

  const [reloadNonce, setReloadNonce] = useState(0);
  const [brokenCoverUrl, setBrokenCoverUrl] = useState(null);
  const requestKey = `${slug}|${reloadNonce}`;

  const [detailState, setDetailState] = useState({
    resolvedKey: null,
    game: null,
    reqPayload: null,
    error: null,
    reqError: null,
  });

  useEffect(() => {
    let cancelled = false;

    fetchGameBySlug(slug)
      .then(async (gameData) => {
        if (cancelled) return;
        document.title = `${gameData.title} — Requirements & Provenance | Gaming Intelligence Platform`;
        try {
          const requirementsData = await fetchGameRequirements(gameData.id);
          if (cancelled) return;
          setDetailState({
            resolvedKey: requestKey,
            game: gameData,
            reqPayload: requirementsData,
            error: null,
            reqError: null,
          });
        } catch (rErr) {
          if (cancelled) return;
          setDetailState({
            resolvedKey: requestKey,
            game: gameData,
            reqPayload: null,
            error: null,
            reqError:
              rErr?.response?.data?.error?.message ||
              rErr?.message ||
              'Failed to load system requirements.',
          });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const status = err?.response?.status;
        document.title = 'Game Details — Gaming Intelligence Platform';
        setDetailState({
          resolvedKey: requestKey,
          game: null,
          reqPayload: null,
          error:
            status === 404
              ? `Game "${slug}" was not found in the catalog.`
              : err?.response?.data?.error?.message ||
                err?.message ||
                'Unable to load game details.',
          reqError: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, slug]);

  const handleRetry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const loading = detailState.resolvedKey !== requestKey;
  const { game, reqPayload, error, reqError } = detailState;
  const showImage = Boolean(game?.coverUrl) && brokenCoverUrl !== game?.coverUrl;

  const verifiedTechnologies = Array.isArray(game?.sourceMetadata?.supportedTechnologies)
    ? game.sourceMetadata.supportedTechnologies
    : [];

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            to="/games"
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#e0bc72] uppercase hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Game Library</span>
          </Link>
        </div>

        {loading && (
          <Loading
            label="Loading game metadata, provenance & requirements…"
            tamilLabel={TAMIL_LABELS.sections.analysisRunning}
            showAsciiRain
          />
        )}

        {!loading && error && (
          <ErrorState title="Game Detail Unavailable" message={error} onRetry={handleRetry} />
        )}

        {!loading && !error && game && (
          <div className="space-y-8">
            <div className="grid gap-6 rounded-xl border border-[#c8a25a]/35 bg-[#1b1814] p-5 sm:p-6 lg:grid-cols-12">
              <div className="overflow-hidden rounded-lg border border-[#c8a25a]/25 bg-[#12100e] lg:col-span-5">
                {showImage ? (
                  <img
                    src={game.coverUrl}
                    alt={`${game.title} cover artwork`}
                    loading="lazy"
                    onError={() => setBrokenCoverUrl(game.coverUrl)}
                    className="aspect-[16/9] h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/9] h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#231f1a] to-[#12100e] p-6 text-center">
                    <Gamepad2 className="h-10 w-10 text-[#c8a25a]/75" aria-hidden="true" />
                    <span className="font-display text-xs tracking-wider text-[#cbbda2] uppercase">
                      Artwork Unavailable
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={game.verificationStatus === 'verified' ? 'jade' : 'stone'}>
                      {game.verificationStatus}
                    </Badge>
                    {game.appId && <Badge variant="outline">Steam AppID {game.appId}</Badge>}
                    {game.genres?.map((g) => (
                      <Badge key={g} variant="gold">
                        {g}
                      </Badge>
                    ))}
                  </div>

                  <h1 className="font-display mt-3 text-2xl font-bold text-[#f2e8d2] sm:text-4xl">
                    {game.title}
                  </h1>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-[#8f8574] uppercase">Developer</dt>
                      <dd className="mt-0.5 font-medium text-[#f2e8d2]">
                        {game.developer || 'Not disclosed'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#8f8574] uppercase">Publisher</dt>
                      <dd className="mt-0.5 font-medium text-[#f2e8d2]">
                        {game.publisher || 'Not disclosed'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#8f8574] uppercase">Release Date</dt>
                      <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-[#f2e8d2]">
                        <Calendar className="h-3.5 w-3.5 text-[#c8a25a]" aria-hidden="true" />
                        <span>
                          {game.releaseDate
                            ? new Date(game.releaseDate).toISOString().slice(0, 10)
                            : game.sourceMetadata?.releaseDateRaw || 'Not disclosed'}
                        </span>
                      </dd>
                    </div>
                  </dl>

                  {verifiedTechnologies.length > 0 && (
                    <div className="mt-4">
                      <span className="text-xs font-semibold text-[#cbbda2] uppercase">
                        Verified Supported Technologies:
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {verifiedTechnologies.map((tech) => (
                          <Badge key={tech} variant="jade">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#c8a25a]/20 pt-4 text-xs text-[#8f8574]">
                  <div>
                    <ShieldCheck
                      className="mr-1 inline h-3.5 w-3.5 text-[#c8a25a]"
                      aria-hidden="true"
                    />
                    <span>
                      Source:{' '}
                      <strong className="text-[#cbbda2]">
                        {game.source?.name || 'Internal Catalog'}
                      </strong>
                    </span>
                    {game.updatedAt && (
                      <span> • Updated {new Date(game.updatedAt).toISOString().slice(0, 10)}</span>
                    )}
                  </div>
                  {game.source?.url && !game.source.url.includes('example.invalid') && (
                    <a
                      href={game.source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#e0bc72] hover:underline"
                    >
                      <span>Source Reference</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <RPGStatPanel
              title="Official PC System Requirements"
              tamilLabel={TAMIL_LABELS.sections.provenance}
              badge={<Badge variant="outline">Vendor Baseline (Not FPS)</Badge>}
            >
              {reqError && (
                <ErrorState
                  title="Requirements Failed to Load"
                  message={reqError}
                  onRetry={handleRetry}
                />
              )}

              {!reqError && reqPayload && reqPayload.requirements?.length === 0 && (
                <div
                  role="status"
                  className="rounded-lg border border-dashed border-[#c8a25a]/35 bg-[#171411] p-6 text-sm text-[#cbbda2]"
                >
                  <p className="font-semibold text-[#f2e8d2]">
                    No official PC system requirements recorded yet
                  </p>
                  <p className="mt-1 text-xs text-[#8f8574]">
                    This game exists in the catalog, but minimum and recommended requirement rows
                    have not been imported yet. We never synthesize placeholder requirements.
                  </p>
                </div>
              )}

              {!reqError && reqPayload && reqPayload.requirements?.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3 text-xs text-[#cbbda2]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a25a]" aria-hidden="true" />
                    <span>{reqPayload.notice}</span>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    {reqPayload.requirements.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl border border-[#c8a25a]/30 bg-[#171411] p-5"
                      >
                        <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#c8a25a]/20 pb-2.5">
                          <h3 className="font-display text-base font-semibold text-[#f2e8d2] capitalize">
                            {req.requirementType} Requirements
                          </h3>
                          <Badge variant={req.requirementType === 'recommended' ? 'gold' : 'stone'}>
                            {req.requirementType}
                          </Badge>
                        </div>

                        <div className="space-y-2.5">
                          <HardwareStat label="Processor (CPU)" value={req.cpuText} icon={Cpu} />
                          <HardwareStat label="Graphics (GPU)" value={req.gpuText} icon={Monitor} />
                          <HardwareStat
                            label="System Memory (RAM)"
                            value={req.ramGb ? `${req.ramGb} GB` : null}
                            unknownText="Not disclosed"
                            icon={HardDrive}
                          />
                          <HardwareStat
                            label="Storage Space"
                            value={req.storageGb ? `${req.storageGb} GB` : null}
                            unknownText="Not disclosed"
                            icon={HardDrive}
                          />
                        </div>

                        {req.notes && (
                          <p className="mt-3 text-xs leading-relaxed text-[#8f8574]">
                            Notes: {req.notes}
                          </p>
                        )}

                        <p className="mt-3 border-t border-[#c8a25a]/15 pt-2.5 text-[11px] text-[#8f8574]">
                          Source: {req.source?.name || 'Catalog'} • Retrieved{' '}
                          {req.retrievedAt
                            ? new Date(req.retrievedAt).toISOString().slice(0, 10)
                            : 'Unknown'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </RPGStatPanel>

            <RPGStatPanel
              title="Hardware Compatibility & FPS Intelligence"
              tamilLabel={TAMIL_LABELS.sections.compatibility}
              badge={<Badge variant="stone">Evaluation Engine in Step 08</Badge>}
            >
              <p className="text-sm text-[#cbbda2]">
                Identify your exact laptop SKU or configure custom hardware in the Hardware Studio
                to prepare for deterministic compatibility checks and benchmark-backed FPS ranges (
                {game.benchmarkCount} benchmark record(s) currently linked to this title).
              </p>
              <div className="mt-4">
                <Link
                  to="/hardware"
                  className="inline-flex items-center rounded-lg border border-[#c8a25a] bg-[#f2e8d2] px-4 py-2 text-xs font-bold tracking-wide text-[#171411] uppercase hover:bg-[#e0bc72]"
                >
                  Open Hardware Studio →
                </Link>
              </div>
            </RPGStatPanel>
          </div>
        )}
      </div>
    </PageShell>
  );
}
