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
import { useHardwareStore } from '../store/useHardwareStore.js';
import { BlossomCanopy, BotanicalSectionDivider } from '../components/botanical/index.js';
import {
  ComicActionBurst,
  ComicThoughtCloud,
  MangaStarLogo,
} from '../components/fx/MangaComicAccents.jsx';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { SakugaCopy, SakugaTooltip } from '../components/ui/SakugaComponents.jsx';
import { HardwareStat } from '../components/ui/HardwareStat.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { CompatibilityBadge } from '../components/ui/TelemetryPrimitives.jsx';
import { HardwareContextSelector } from '../components/evaluations/HardwareContextSelector.jsx';
import { CompatibilityLauncher } from '../components/evaluations/CompatibilityLauncher.jsx';
import { FpsIntelligencePanel } from '../components/evaluations/FpsIntelligencePanel.jsx';
import { SettingsRecommendationPanel } from '../components/evaluations/SettingsRecommendationPanel.jsx';

function formatUserHardwareValue(activeHardware, field) {
  if (!activeHardware) return 'Not selected';
  if (activeHardware.mode === 'exact' && activeHardware.laptopConfiguration) {
    const cfg = activeHardware.laptopConfiguration;
    if (field === 'cpu') return cfg.cpu?.model || 'Not disclosed';
    if (field === 'gpu') {
      return `${cfg.gpu?.model || 'Unknown'}${cfg.gpuTgpW ? ` (${cfg.gpuTgpW}W TGP)` : ''}`;
    }
    if (field === 'vram') return cfg.gpu?.vramGb ? `${cfg.gpu.vramGb} GB` : 'Not disclosed';
    if (field === 'ram') return cfg.ramGb ? `${cfg.ramGb} GB` : 'Not disclosed';
    if (field === 'storage') return cfg.storageGb ? `${cfg.storageGb} GB` : 'Not disclosed';
  }
  const custom = activeHardware.customSpecsJson;
  if (custom) {
    if (field === 'cpu') return custom.cpuLabel || 'Custom CPU';
    if (field === 'gpu') return custom.gpuLabel || 'Custom GPU';
    if (field === 'vram') return custom.vramGb ? `${custom.vramGb} GB` : 'Not disclosed';
    if (field === 'ram') return custom.ramGb ? `${custom.ramGb} GB` : 'Not disclosed';
    if (field === 'storage') return custom.storageGb ? `${custom.storageGb} GB` : 'Not disclosed';
  }
  return 'Not selected';
}

export function GameDetailPage() {
  const { slug } = useParams();
  const activeHardware = useHardwareStore((s) => s.activeHardware);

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
        document.title = `${gameData.title} — Gaming Intelligence Platform`;

        try {
          const reqs = await fetchGameRequirements(gameData.id);
          if (cancelled) return;
          setDetailState({
            resolvedKey: requestKey,
            game: gameData,
            reqPayload: reqs,
            error: null,
            reqError: null,
          });
        } catch (reqErr) {
          if (cancelled) return;
          setDetailState({
            resolvedKey: requestKey,
            game: gameData,
            reqPayload: null,
            error: null,
            reqError: reqErr?.message || 'Unable to load official system requirements.',
          });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const msg =
          err?.response?.data?.error?.message || err?.message || 'Unable to load game detail page.';
        setDetailState({
          resolvedKey: requestKey,
          game: null,
          reqPayload: null,
          error: msg,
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

  const minReq = reqPayload?.requirements?.find((r) => r.requirementType === 'minimum');
  const recReq = reqPayload?.requirements?.find((r) => r.requirementType === 'recommended');

  const comparisonColumns = [
    { key: 'component', header: 'Component' },
    { key: 'minimum', header: 'Minimum Requirements' },
    { key: 'recommended', header: 'Recommended Requirements' },
    { key: 'userHardware', header: 'User Hardware' },
  ];

  const comparisonRows = [
    {
      id: 'cmp-cpu',
      component: 'Processor (CPU)',
      minimum: minReq?.cpuText || 'Not disclosed',
      recommended: recReq?.cpuText || 'Not disclosed',
      userHardware: formatUserHardwareValue(activeHardware, 'cpu'),
    },
    {
      id: 'cmp-gpu',
      component: 'Graphics (GPU)',
      minimum: minReq?.gpuText || 'Not disclosed',
      recommended: recReq?.gpuText || 'Not disclosed',
      userHardware: formatUserHardwareValue(activeHardware, 'gpu'),
    },
    {
      id: 'cmp-ram',
      component: 'System Memory (RAM)',
      minimum: minReq?.ramGb ? `${minReq.ramGb} GB` : 'Not disclosed',
      recommended: recReq?.ramGb ? `${recReq.ramGb} GB` : 'Not disclosed',
      userHardware: formatUserHardwareValue(activeHardware, 'ram'),
    },
    {
      id: 'cmp-vram',
      component: 'Dedicated VRAM',
      minimum: 'Check GPU tier',
      recommended: 'Check GPU tier',
      userHardware: formatUserHardwareValue(activeHardware, 'vram'),
    },
    {
      id: 'cmp-storage',
      component: 'Storage Space',
      minimum: minReq?.storageGb ? `${minReq.storageGb} GB` : 'Not disclosed',
      recommended: recReq?.storageGb ? `${recReq.storageGb} GB` : 'Not disclosed',
      userHardware: formatUserHardwareValue(activeHardware, 'storage'),
    },
  ];

  return (
    <PageShell transparentHeader>
      {/* Cinematic Dark Forest Game Hero */}
      <section className="relative overflow-hidden bg-[#14231B] pt-24 pb-10 text-[#FAF6EC] sm:pt-28 sm:pb-12">
        <BlossomCanopy />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                { label: 'Games', to: '/games' },
                { label: game?.title || 'Game Detail' },
              ]}
            />
            <div className="flex flex-wrap items-center gap-3">
              <div className="hidden items-center gap-2.5 md:flex">
                <ComicThoughtCloud
                  kicker="Spec Duel"
                  thought="Can my laptop clear Recommended settings?"
                  tailDirection="right"
                />
                <ComicActionBurst label="CHECK!!" tone="gold" tilt={-5} />
                <MangaStarLogo color="#FAF6EC" stroke="#211F1B" className="h-7 w-7 shrink-0" />
              </div>
              <Link
                to="/games"
                data-sakuga-variant="primary"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#AA8950]/50 bg-[#203B2B] px-3 py-1.5 text-xs font-semibold tracking-wide text-[#E5C98F] uppercase shadow-[2px_2px_0_#211F1B] hover:border-[#E9A6B7] hover:text-[#F4C8D2]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Game Library</span>
              </Link>
            </div>
          </div>

          {loading && (
            <Loading label="Loading game metadata, provenance & requirements…" showAsciiRain />
          )}

          {!loading && error && (
            <ErrorState title="Game Detail Unavailable" message={error} onRetry={handleRetry} />
          )}

          {!loading && !error && game && (
            <div className="grid gap-8 rounded-xl border border-[#AA8950]/40 bg-[#203B2B]/80 p-5 shadow-2xl backdrop-blur-sm sm:p-7 lg:grid-cols-12">
              <div className="overflow-hidden rounded-lg border border-[#AA8950]/45 bg-[#0F1B14] lg:col-span-5">
                {showImage ? (
                  <img
                    src={game.coverUrl}
                    alt={`${game.title} cover artwork`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setBrokenCoverUrl(game.coverUrl)}
                    className="aspect-[16/9] h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/9] h-full w-full flex-col items-center justify-center gap-2 bg-[#172C20] p-6 text-center">
                    <Gamepad2 className="h-10 w-10 text-[#E9A6B7]/80" aria-hidden="true" />
                    <span className="font-display text-xs tracking-wider text-[#C9D2C4] uppercase">
                      Artwork Unavailable
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={game.verificationStatus === 'verified' ? 'moss' : 'stone'}>
                      {game.verificationStatus}
                    </Badge>
                    {game.appId && <Badge variant="outline">Steam AppID {game.appId}</Badge>}
                    {game.genres?.map((g) => (
                      <Badge key={g} variant="gold">
                        {g}
                      </Badge>
                    ))}
                    <CompatibilityBadge
                      status={activeHardware ? 'playable' : 'unknown'}
                      label={
                        activeHardware
                          ? `Rig Bound: ${activeHardware.name || 'Active SKU'}`
                          : 'Select Hardware Below'
                      }
                    />
                  </div>

                  <h1 className="font-display mt-3 text-3xl font-bold text-[#FAF6EC] sm:text-4xl">
                    {game.title}
                  </h1>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-[#8F9B8A] uppercase">Developer</dt>
                      <dd className="mt-0.5 font-medium text-[#FAF6EC]">
                        {game.developer || 'Not disclosed'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#8F9B8A] uppercase">Publisher</dt>
                      <dd className="mt-0.5 font-medium text-[#FAF6EC]">
                        {game.publisher || 'Not disclosed'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#8F9B8A] uppercase">Release Date</dt>
                      <dd className="font-numeric mt-0.5 flex items-center gap-1.5 font-medium text-[#FAF6EC]">
                        <Calendar className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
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
                      <span className="text-xs font-semibold text-[#C9D2C4] uppercase">
                        Verified Supported Technologies:
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {verifiedTechnologies.map((tech) => (
                          <Badge key={tech} variant="moss">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#AA8950]/25 pt-4 text-xs text-[#8F9B8A]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <SakugaTooltip
                      text="Minimum/Recommended specs remain separate from measured community FPS benchmarks."
                      label="Requirement provenance details"
                      className="!mt-0 scale-75"
                    />
                    <div className="max-w-full overflow-x-auto">
                      <SakugaCopy value={game.slug} />
                    </div>
                  </div>
                  <div>
                    <ShieldCheck
                      className="mr-1 inline h-3.5 w-3.5 text-[#AA8950]"
                      aria-hidden="true"
                    />
                    <span>
                      Source:{' '}
                      <strong className="text-[#FAF6EC]">
                        {game.source?.name || 'Internal Catalog'}
                      </strong>
                    </span>
                    {game.updatedAt && (
                      <span className="font-numeric">
                        {' '}
                        • Updated {new Date(game.updatedAt).toISOString().slice(0, 10)}
                      </span>
                    )}
                    <span className="font-numeric">
                      {' '}
                      • {game.benchmarkCount ?? 0} verified benchmark(s)
                    </span>
                  </div>
                  {game.source?.url && !game.source.url.includes('example.invalid') && (
                    <a
                      href={game.source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#F4C8D2] hover:underline"
                    >
                      <span>Source Reference</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {!loading && !error && game && (
        <>
          <BotanicalSectionDivider from="forest" to="parchment" withPetals />

          {/* Warm Parchment Section: Select Your Hardware & Requirements Comparison */}
          <section className="parchment-surface py-12 text-[#211F1B]">
            <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
              <HardwareContextSelector />

              {/* Three-Column Requirements Comparison Table */}
              <RPGStatPanel
                surface="light"
                title="Requirements Comparison"
                tamilLabel="Minimum vs Recommended vs User Hardware"
                badge={<Badge variant="forest">Side-by-Side Spec Audit</Badge>}
              >
                <DataTable
                  surface="light"
                  caption="Comparison between official minimum requirements, recommended requirements, and selected user hardware"
                  columns={comparisonColumns}
                  rows={comparisonRows}
                />
              </RPGStatPanel>

              <RPGStatPanel
                surface="light"
                title="Official PC System Requirements"
                tamilLabel="Verified Source Provenance"
                badge={<Badge variant="parchment">Vendor Baseline (Not FPS)</Badge>}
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
                    className="rounded-lg border border-dashed border-[#AA8950]/55 bg-[#FAF6EC] p-6 text-sm text-[#5A5244]"
                  >
                    <p className="font-semibold text-[#14231B]">
                      No official PC system requirements recorded yet
                    </p>
                    <p className="mt-1 text-xs">
                      This game exists in the catalog, but minimum and recommended requirement rows
                      have not been imported yet. We never synthesize placeholder requirements.
                    </p>
                  </div>
                )}

                {!reqError && reqPayload && reqPayload.requirements?.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-start gap-2.5 rounded-lg border border-[#AA8950]/35 bg-[#FAF6EC] p-3 text-xs text-[#5A5244]">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#294C36]" aria-hidden="true" />
                      <span>{reqPayload.notice}</span>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      {reqPayload.requirements.map((req) => (
                        <div
                          key={req.id}
                          className="rounded-xl border border-[#AA8950]/45 bg-[#FAF6EC] p-5"
                        >
                          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#AA8950]/25 pb-2.5">
                            <h3 className="font-display text-base font-semibold text-[#14231B] capitalize">
                              {req.requirementType} Requirements
                            </h3>
                            <Badge
                              variant={
                                req.requirementType === 'recommended' ? 'forest' : 'parchment'
                              }
                            >
                              {req.requirementType}
                            </Badge>
                          </div>

                          <div className="space-y-2.5">
                            <HardwareStat
                              surface="light"
                              label="Processor (CPU)"
                              value={req.cpuText}
                              icon={Cpu}
                            />
                            <HardwareStat
                              surface="light"
                              label="Graphics (GPU)"
                              value={req.gpuText}
                              icon={Monitor}
                            />
                            <HardwareStat
                              surface="light"
                              label="System Memory (RAM)"
                              value={req.ramGb ? `${req.ramGb} GB` : null}
                              unknownText="Not disclosed"
                              icon={HardDrive}
                            />
                            <HardwareStat
                              surface="light"
                              label="Storage Space"
                              value={req.storageGb ? `${req.storageGb} GB` : null}
                              unknownText="Not disclosed"
                              icon={HardDrive}
                            />
                          </div>

                          {req.notes && (
                            <p className="mt-3 text-xs leading-relaxed text-[#5A5244]">
                              Notes: {req.notes}
                            </p>
                          )}

                          <p className="mt-3 border-t border-[#AA8950]/20 pt-2.5 text-[11px] text-[#5A5244]">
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
            </div>
          </section>

          <BotanicalSectionDivider from="parchment" to="forest" flip />

          {/* Dark Forest Technical Analysis Stack */}
          <section className="bg-[#14231B] py-12">
            <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
              <CompatibilityLauncher game={game} />
              <FpsIntelligencePanel game={game} />
              <SettingsRecommendationPanel game={game} />
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
