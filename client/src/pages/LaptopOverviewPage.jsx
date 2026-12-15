import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  Cpu,
  GitCompareArrows,
  Info,
  Laptop,
  ShieldAlert,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { searchLaptops } from '../api/hardware.js';
import { fetchLaptopComparison, fetchLaptopOverview } from '../api/evaluations.js';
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
import { ProgressBar } from '../components/ui/ProgressBar.jsx';
import { SakugaProgress } from '../components/ui/SakugaComponents.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';

const GROUP_SECTIONS = [
  { key: 'meets_target', label: 'Compatible Games', variant: 'moss', barColor: '#718A5D' },
  {
    key: 'playable_with_compromises',
    label: 'Limited-Performance Games',
    variant: 'gold',
    barColor: '#AA8950',
  },
  { key: 'below_target', label: 'Unsupported Games', variant: 'vermilion', barColor: '#A94C36' },
  {
    key: 'insufficient_data',
    label: 'Insufficient Data (Excluded)',
    variant: 'stone',
    barColor: '#6b6152',
  },
];

export function LaptopOverviewPage() {
  const { configurationId } = useParams();
  const navigate = useNavigate();
  const activeHardware = useHardwareStore((s) => s.activeHardware);

  const [catalogLaptops, setCatalogLaptops] = useState([]);
  const [selectedIdOverride, setSelectedIdOverride] = useState(null);

  const resolvedLaptopId =
    configurationId ||
    selectedIdOverride ||
    (activeHardware?.mode === 'exact' ? activeHardware.laptopConfiguration?.id : null) ||
    catalogLaptops[0]?.id ||
    '';

  const [genre, setGenre] = useState('');
  const [resolution, setResolution] = useState('');
  const [targetFps, setTargetFps] = useState('60');
  const [preset, setPreset] = useState('High');
  const [policy, setPolicy] = useState('strict_target');

  const [overviewState, setOverviewState] = useState({
    resolvedKey: null,
    overview: null,
    error: null,
  });

  // Side-by-side comparison selection
  const [compareIds, setCompareIds] = useState([]);
  const [compareState, setCompareState] = useState({
    resolvedKey: null,
    comparison: null,
    error: null,
  });

  const overviewKey = resolvedLaptopId
    ? `${resolvedLaptopId}|${genre}|${resolution}|${targetFps}|${preset}|${policy}`
    : null;
  const loading = Boolean(overviewKey) && overviewState.resolvedKey !== overviewKey;
  const overview = overviewState.overview;
  const error = overviewState.error;

  const compareKey =
    compareIds.length >= 2
      ? `${compareIds.join(',')}|${genre}|${resolution}|${targetFps}|${preset}|${policy}`
      : null;
  const compareLoading = Boolean(compareKey) && compareState.resolvedKey !== compareKey;
  const comparison = compareIds.length >= 2 ? compareState.comparison : null;
  const compareError = compareIds.length >= 2 ? compareState.error : null;

  useEffect(() => {
    document.title = 'Laptop Gaming Overview & Comparison | Gaming Intelligence Platform';
    let cancelled = false;

    searchLaptops({ limit: 30 })
      .then((res) => {
        if (cancelled) return;
        const list = res?.data || [];
        setCatalogLaptops(list);
        if (list.length >= 2) {
          setCompareIds((prev) => (prev.length >= 2 ? prev : [list[0].id, list[1].id]));
        }
      })
      .catch(() => {
        if (!cancelled) setCatalogLaptops([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!overviewKey || !resolvedLaptopId) return undefined;
    let cancelled = false;

    fetchLaptopOverview(resolvedLaptopId, {
      genre,
      resolution: resolution || undefined,
      targetFps: Number(targetFps),
      preset,
      policy,
    })
      .then((data) => {
        if (cancelled) return;
        setOverviewState({ resolvedKey: overviewKey, overview: data, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setOverviewState({
          resolvedKey: overviewKey,
          overview: null,
          error:
            err?.response?.data?.error?.message ||
            err?.message ||
            'Unable to load laptop gaming overview.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [genre, overviewKey, policy, preset, resolvedLaptopId, resolution, targetFps]);

  useEffect(() => {
    if (!compareKey || compareIds.length < 2) return undefined;
    let cancelled = false;

    fetchLaptopComparison(compareIds, {
      genre,
      resolution: resolution || undefined,
      targetFps: Number(targetFps),
      preset,
      policy,
    })
      .then((data) => {
        if (cancelled) return;
        setCompareState({ resolvedKey: compareKey, comparison: data, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setCompareState({
          resolvedKey: compareKey,
          comparison: null,
          error:
            err?.response?.data?.error?.message ||
            err?.message ||
            'Unable to compare selected laptops.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [compareIds, compareKey, genre, policy, preset, resolution, targetFps]);

  function handleSelectLaptop(nextId) {
    setSelectedIdOverride(nextId);
    if (configurationId) {
      navigate(`/laptops/${nextId}`);
    }
  }

  function toggleCompareLaptop(id) {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  }

  const allGroupedItems = overview
    ? [
        ...(overview.groups?.meets_target || []),
        ...(overview.groups?.playable_with_compromises || []),
        ...(overview.groups?.below_target || []),
        ...(overview.groups?.insufficient_data || []),
      ]
    : [];

  const benchmarkBackedGames = allGroupedItems.filter(
    (g) => g.fpsMethod && g.fpsMethod !== 'unavailable'
  );
  const fpsRankedGames = benchmarkBackedGames
    .filter((g) => g.averageFps !== null && g.averageFps !== undefined)
    .sort((a, b) => Number(b.averageFps) - Number(a.averageFps));
  const highestFpsGames = fpsRankedGames.slice(0, 3);
  const lowestFpsGames = [...fpsRankedGames].reverse().slice(0, 3);
  const recentlyAnalysedGames = allGroupedItems.slice(0, 4);

  const chartData = overview
    ? GROUP_SECTIONS.map((sec) => ({
        name: sec.label,
        count: overview.groups?.[sec.key]?.length || 0,
        fill: sec.barColor,
      }))
    : [];

  const compareChartData = (comparison?.hardwareMatrix || []).map((hw, idx) => ({
    name: hw.exactModelCode,
    playablePct: hw.summary?.playablePercentage ?? 0,
    fill: ['#294C36', '#AA8950', '#718A5D', '#E9A6B7'][idx % 4],
  }));

  return (
    <PageShell transparentHeader>
      {/* Dark Forest Header & Policy Filter Studio */}
      <section className="relative overflow-hidden bg-[#14231B] pt-24 pb-10 text-[#FAF6EC] sm:pt-28">
        <BlossomCanopy />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Breadcrumbs
                className="mb-3"
                items={[{ label: 'Home', to: '/' }, { label: 'Laptop Overview & Compare' }]}
              />
              <Badge variant="blossom">Catalog Playability &amp; Variant Analysis</Badge>
              <h1 className="font-display mt-3 text-3xl font-bold text-[#FAF6EC] sm:text-4xl">
                Laptop Gaming Overview &amp; Variant Comparison
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-[#C9D2C4]">
                Catalog-scoped playability breakdown using configurable FPS thresholds. Unknown or
                unbenchmarked games are strictly excluded from numerator and denominator.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ComicThoughtCloud
                kicker="Rig Match"
                thought="Compare TGP watts before choosing!"
                tailDirection="right"
                className="hidden lg:inline-flex"
              />
              <ComicActionBurst
                label="VERSUS!!"
                tone="gold"
                tilt={5}
                className="hidden sm:inline-flex"
              />
              <MangaStarLogo
                color="#E9A6B7"
                stroke="#211F1B"
                className="hidden h-7 w-7 shrink-0 sm:block"
              />
              <Link
                to="/hardware"
                data-sakuga-variant="primary"
                className="rounded-md border border-[#AA8950]/65 bg-[#203B2B] px-3.5 py-2 text-xs font-semibold text-[#FAF6EC] shadow-[2px_2px_0_#211F1B] transition hover:border-[#E9A6B7]"
              >
                ← Manage My Laptop Profiles
              </Link>
            </div>
          </header>

          <RPGStatPanel
            title="Select Laptop Configuration & Threshold Policy"
            tamilLabel="Evaluation Policy"
            badge={<Badge variant="gold">Disclosed Catalog Only</Badge>}
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <Select
                  id="overview-laptop-select"
                  label="Laptop SKU"
                  value={resolvedLaptopId}
                  onChange={(val) => handleSelectLaptop(val)}
                  options={catalogLaptops.map((cfg) => ({
                    value: cfg.id,
                    label: `${cfg.exactModelCode} — ${cfg.gpu?.model} (${
                      cfg.gpuTgpW ? `${cfg.gpuTgpW}W` : 'TGP Unknown'
                    })`,
                  }))}
                />
              </div>

              <Select
                id="overview-target-fps"
                label="Target FPS"
                value={targetFps}
                onChange={(val) => setTargetFps(val)}
                options={[
                  { value: '30', label: '30 FPS' },
                  { value: '60', label: '60 FPS' },
                  { value: '90', label: '90 FPS' },
                  { value: '120', label: '120 FPS' },
                ]}
              />

              <Select
                id="overview-policy"
                label="Playable Policy"
                value={policy}
                onChange={(val) => setPolicy(val)}
                options={[
                  { value: 'strict_target', label: 'Strict Target FPS' },
                  { value: 'include_compromises', label: 'Include Preset Compromises' },
                ]}
              />

              <Select
                id="overview-genre"
                label="Genre Filter"
                value={genre}
                onChange={(val) => setGenre(val)}
                options={[
                  { value: '', label: 'All Catalog Genres' },
                  ...(overview?.catalogScope?.availableGenres || []).map((g) => ({
                    value: g,
                    label: g,
                  })),
                ]}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                id="overview-resolution"
                label="Resolution"
                value={resolution}
                onChange={(val) => setResolution(val)}
                options={[
                  {
                    value: '',
                    label: `Laptop Native (${overview?.laptop?.displayResolution || '1920x1080'})`,
                  },
                  { value: '1920x1080', label: '1920x1080' },
                  { value: '2560x1440', label: '2560x1440' },
                  { value: '3840x2160', label: '3840x2160' },
                ]}
              />

              <Select
                id="overview-preset"
                label="Baseline Preset"
                value={preset}
                onChange={(val) => setPreset(val)}
                options={[
                  { value: 'Low', label: 'Low' },
                  { value: 'Medium', label: 'Medium' },
                  { value: 'High', label: 'High' },
                  { value: 'Ultra', label: 'Ultra' },
                ]}
              />
            </div>
          </RPGStatPanel>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* Parchment Section 1: GAMING OVERVIEW */}
      <section className="parchment-surface py-12 text-[#211F1B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading && (
            <Loading
              label="Evaluating catalog compatibility & benchmark coverage…"
              showAsciiRain={false}
            />
          )}

          {!loading && error && <ErrorState title="Laptop Overview Unavailable" message={error} />}

          {!loading && !error && overview && (
            <div className="space-y-8">
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <RPGStatPanel
                    surface="light"
                    title={overview.laptop.exactModelCode}
                    tamilLabel="Active Machine Specification"
                    badge={<Badge variant="forest">{overview.laptop.verificationStatus}</Badge>}
                  >
                    <p className="text-xs text-[#5A5244]">
                      {overview.laptop.manufacturer} • {overview.laptop.modelFamily}
                    </p>
                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2 border-b border-[#AA8950]/20 pb-2">
                        <dt className="text-[#5A5244]">CPU:</dt>
                        <dd className="text-right font-semibold text-[#14231B]">
                          {overview.laptop.cpu?.vendor} {overview.laptop.cpu?.model}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[#AA8950]/20 pb-2">
                        <dt className="text-[#5A5244]">GPU:</dt>
                        <dd className="text-right font-semibold text-[#14231B]">
                          {overview.laptop.gpu?.vendor} {overview.laptop.gpu?.model} [
                          {overview.laptop.gpu?.deviceClass}]
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[#AA8950]/20 pb-2">
                        <dt className="text-[#5A5244]">VRAM / RAM:</dt>
                        <dd className="font-numeric text-right font-semibold">
                          {overview.laptop.gpu?.vramGb} GB VRAM • {overview.laptop.ramGb} GB RAM
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#5A5244]">GPU TGP:</dt>
                        <dd className="font-numeric text-right font-bold text-[#203B2B]">
                          {overview.laptop.gpuTgpW ? `${overview.laptop.gpuTgpW} W` : 'TGP Unknown'}
                        </dd>
                      </div>
                    </dl>

                    {overview.missingFields?.length > 0 && (
                      <div className="mt-4 rounded-lg border border-[#A94C36]/45 bg-[#FAF6EC] p-3 text-xs">
                        <p className="flex items-center gap-1.5 font-semibold text-[#A94C36]">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Missing / Undisclosed Hardware Fields</span>
                        </p>
                        <ul className="mt-1.5 list-disc pl-4 text-[#5A5244]">
                          {overview.missingFields.map((field) => (
                            <li key={field}>{field}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {overview.sources?.length > 0 && (
                      <p className="mt-3 text-[11px] text-[#5A5244]">
                        Sources: {overview.sources.map((s) => s.name).join(', ')}
                      </p>
                    )}
                  </RPGStatPanel>
                </div>

                <div className="lg:col-span-7">
                  <RPGStatPanel
                    surface="light"
                    title="Gaming Overview"
                    tamilLabel="Catalog Playable Coverage Summary"
                    badge={<Badge variant="forest">{overview.summary.displayRatio}</Badge>}
                  >
                    <div className="grid gap-3 text-xs sm:grid-cols-3">
                      <div className="rounded-lg border border-[#AA8950]/35 bg-[#F1E8D2] p-3">
                        <span className="block text-[10px] font-semibold tracking-wider text-[#5A5244] uppercase">
                          Playable Percentage
                        </span>
                        <span className="font-numeric mt-1 block text-2xl font-bold text-[#203B2B]">
                          {overview.summary.playablePercentage !== null
                            ? `${overview.summary.playablePercentage}%`
                            : 'N/A'}
                        </span>
                        <span className="font-numeric mt-0.5 block text-[11px] font-semibold text-[#A94C36]">
                          {overview.summary.displayRatio}
                        </span>
                      </div>

                      <div className="rounded-lg border border-[#AA8950]/35 bg-[#F1E8D2] p-3">
                        <span className="block text-[10px] font-semibold tracking-wider text-[#5A5244] uppercase">
                          Games Evaluated / Benchmarked
                        </span>
                        <span className="font-numeric mt-1 block text-2xl font-bold text-[#14231B]">
                          {overview.summary.evaluatedCount} / {benchmarkBackedGames.length}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[#5A5244]">
                          Evaluated vs Benchmark-backed
                        </span>
                      </div>

                      <div className="rounded-lg border border-[#AA8950]/35 bg-[#F1E8D2] p-3">
                        <span className="block text-[10px] font-semibold tracking-wider text-[#5A5244] uppercase">
                          Insufficient Data (Excluded)
                        </span>
                        <span className="font-numeric mt-1 block text-2xl font-bold text-[#14231B]">
                          {overview.summary.unknownCount}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-[#5A5244]">
                          Omitted from numerator &amp; denominator
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs">
                      <div className="rounded-md border border-[#718A5D]/40 bg-[#FAF6EC] p-2">
                        <div className="text-[10px] font-semibold text-[#294C36] uppercase">
                          Compatible
                        </div>
                        <div className="font-numeric text-base font-bold text-[#14231B]">
                          {overview.groups?.meets_target?.length || 0}
                        </div>
                      </div>
                      <div className="rounded-md border border-[#AA8950]/45 bg-[#FAF6EC] p-2">
                        <div className="text-[10px] font-semibold text-[#5A5244] uppercase">
                          Limited-Perf
                        </div>
                        <div className="font-numeric text-base font-bold text-[#14231B]">
                          {overview.groups?.playable_with_compromises?.length || 0}
                        </div>
                      </div>
                      <div className="rounded-md border border-[#A94C36]/45 bg-[#FAF6EC] p-2">
                        <div className="text-[10px] font-semibold text-[#A94C36] uppercase">
                          Unsupported
                        </div>
                        <div className="font-numeric text-base font-bold text-[#14231B]">
                          {overview.groups?.below_target?.length || 0}
                        </div>
                      </div>
                    </div>

                    {overview.summary.playablePercentage !== null && (
                      <div className="mt-4 space-y-3">
                        <ProgressBar
                          surface="light"
                          label={`Evaluated Scope Playable Ratio (${overview.summary.displayRatio})`}
                          value={overview.summary.playablePercentage}
                          tone="moss"
                        />
                        <div className="flex justify-center overflow-x-auto sm:justify-start">
                          <SakugaProgress
                            value={overview.summary.playablePercentage / 100}
                            label={`Evaluated Scope Playable Ratio (${overview.summary.displayRatio})`}
                          />
                        </div>
                      </div>
                    )}

                    <div
                      role="note"
                      className="mt-4 flex items-start gap-2 rounded-lg border border-[#AA8950]/35 bg-[#F1E8D2] p-3 text-xs text-[#211F1B]"
                    >
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#294C36]" aria-hidden="true" />
                      <div>
                        <p className="font-semibold">{overview.catalogScope.scopeDisclosure}</p>
                        <p className="mt-0.5 text-[11px] text-[#5A5244]">
                          {overview.thresholdPolicy.resolution} {overview.thresholdPolicy.preset} •{' '}
                          Target &ge; {overview.thresholdPolicy.targetFps} FPS •{' '}
                          {overview.thresholdPolicy.policyDescription}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 h-44 w-full min-w-0">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#203B2B]">
                        <BarChart3 className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
                        <span>Catalog Verdict Breakdown</span>
                      </div>
                      <ResponsiveContainer width="100%" height={150} minWidth={0}>
                        <BarChart
                          data={chartData}
                          margin={{ top: 6, right: 12, left: 0, bottom: 4 }}
                        >
                          <CartesianGrid
                            stroke="#AA8950"
                            strokeOpacity={0.22}
                            strokeDasharray="3 3"
                          />
                          <XAxis dataKey="name" stroke="#5A5244" fontSize={11} />
                          <YAxis allowDecimals={false} stroke="#5A5244" fontSize={11} />
                          <Tooltip />
                          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                            {chartData.map((entry) => (
                              <Cell key={entry.name} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </RPGStatPanel>
                </div>
              </div>

              <section aria-labelledby="grouped-games-heading">
                <h2
                  id="grouped-games-heading"
                  className="font-display mb-4 text-2xl font-bold text-[#14231B]"
                >
                  Grouped Catalog Results
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {GROUP_SECTIONS.map((sec) => {
                    const items = overview.groups?.[sec.key] || [];
                    return (
                      <div
                        key={sec.key}
                        className="rounded-xl border border-[#AA8950]/45 bg-[#FAF6EC] p-4 shadow-sm"
                      >
                        <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#AA8950]/25 pb-2">
                          <h3 className="font-display text-base font-bold text-[#14231B]">
                            {sec.label}
                          </h3>
                          <Badge variant={sec.variant}>{items.length}</Badge>
                        </div>

                        {items.length === 0 ? (
                          <p className="text-xs text-[#5A5244]">No games in this category.</p>
                        ) : (
                          <ul className="space-y-2.5 text-xs">
                            {items.map((item) => (
                              <li
                                key={item.gameId}
                                className="rounded-lg border border-[#AA8950]/25 bg-[#F1E8D2]/75 p-3"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#14231B]">{item.title}</span>
                                  <Link
                                    to={item.evidenceUrl}
                                    className="text-[11px] font-semibold text-[#203B2B] underline"
                                  >
                                    Inspect Evidence →
                                  </Link>
                                </div>
                                <p className="mt-1 text-[#211F1B]">{item.statusReason}</p>
                                <p className="mt-1 text-[11px] text-[#5A5244]">
                                  Compat: {item.compatibilityCategory} • FPS Method:{' '}
                                  {item.fpsMethod}
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      </section>

      <BotanicalSectionDivider from="parchment" to="forest" flip />

      {/* Dark Forest Section 2: PERFORMANCE OVERVIEW */}
      {!loading && !error && overview && (
        <section aria-labelledby="performance-overview-heading" className="bg-[#14231B] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
              <p className="text-xs font-semibold tracking-widest text-[#E9A6B7] uppercase">
                Evidence-Backed Rankings
              </p>
              <h2
                id="performance-overview-heading"
                className="font-display mt-1 text-3xl font-bold text-[#FAF6EC] uppercase"
              >
                PERFORMANCE OVERVIEW
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <RPGStatPanel
                title="Highest Estimated FPS Games"
                tamilLabel="Top Observed Headroom"
                badge={<TrendingUp className="h-4 w-4 text-[#718A5D]" aria-hidden="true" />}
              >
                {highestFpsGames.length === 0 ? (
                  <p className="text-xs text-[#8F9B8A]">
                    No verified or interpolated FPS observations exist for this laptop yet. Submit
                    or link verified benchmarks to populate rankings.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {highestFpsGames.map((item) => (
                      <li
                        key={item.gameId}
                        className="flex items-center justify-between gap-2 rounded border border-[#AA8950]/25 bg-[#14231B] px-3 py-2"
                      >
                        <Link
                          to={item.evidenceUrl}
                          className="font-semibold text-[#FAF6EC] hover:underline"
                        >
                          {item.title}
                        </Link>
                        <span className="font-numeric font-bold text-[#b7cfa3]">
                          {item.averageFps} FPS ({item.fpsMethod})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </RPGStatPanel>

              <RPGStatPanel
                title="Lowest Estimated FPS Games"
                tamilLabel="Most Demanding Titles"
                badge={<TrendingDown className="h-4 w-4 text-[#A94C36]" aria-hidden="true" />}
              >
                {lowestFpsGames.length === 0 ? (
                  <p className="text-xs text-[#8F9B8A]">
                    No verified or interpolated FPS observations exist for this laptop yet.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {lowestFpsGames.map((item) => (
                      <li
                        key={item.gameId}
                        className="flex items-center justify-between gap-2 rounded border border-[#AA8950]/25 bg-[#14231B] px-3 py-2"
                      >
                        <Link
                          to={item.evidenceUrl}
                          className="font-semibold text-[#FAF6EC] hover:underline"
                        >
                          {item.title}
                        </Link>
                        <span className="font-numeric font-bold text-[#F4C8D2]">
                          {item.averageFps} FPS ({item.fpsMethod})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </RPGStatPanel>

              <RPGStatPanel
                title="Recommended Settings Guidance"
                tamilLabel="Active Policy Baseline"
                badge={<SlidersHorizontal className="h-4 w-4 text-[#AA8950]" aria-hidden="true" />}
              >
                <p className="text-xs leading-relaxed text-[#C9D2C4]">
                  Current target envelope:{' '}
                  <strong className="font-numeric text-[#FAF6EC]">
                    {overview.thresholdPolicy.resolution} • {overview.thresholdPolicy.preset}
                  </strong>{' '}
                  targeting{' '}
                  <strong className="font-numeric text-[#F4C8D2]">
                    &ge; {overview.thresholdPolicy.targetFps} FPS
                  </strong>
                  . Open any title below to launch hardware-gated per-game graphics recommendations.
                </p>
              </RPGStatPanel>

              <RPGStatPanel
                title="Recently Analysed Games"
                tamilLabel={`Evaluated ${overview.evaluatedAt?.slice(0, 10) || ''}`}
              >
                {recentlyAnalysedGames.length === 0 ? (
                  <p className="text-xs text-[#8F9B8A]">No catalog games evaluated yet.</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {recentlyAnalysedGames.map((item) => (
                      <li
                        key={item.gameId}
                        className="flex items-center justify-between gap-2 rounded border border-[#AA8950]/25 bg-[#14231B] px-3 py-2"
                      >
                        <Link
                          to={item.evidenceUrl}
                          className="font-semibold text-[#FAF6EC] hover:underline"
                        >
                          {item.title}
                        </Link>
                        <span className="text-[#AA8950]">{item.compatibilityCategory}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </RPGStatPanel>
            </div>
          </div>
        </section>
      )}

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      {/* Parchment Section 3: COMPARE YOUR MACHINES */}
      <section
        aria-labelledby="compare-laptops-heading"
        className="parchment-surface py-12 text-[#211F1B]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#A94C36] uppercase">
                Side-by-Side Laptop Comparison
              </p>
              <h2
                id="compare-laptops-heading"
                className="font-display mt-1 text-3xl font-bold text-[#14231B] uppercase"
              >
                COMPARE YOUR MACHINES.
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5">
              <GitCompareArrows className="h-4 w-4 text-[#294C36]" aria-hidden="true" />
              <Badge variant="forest">{compareIds.length} Selected</Badge>
            </span>
          </div>

          <RPGStatPanel surface="light">
            <p className="text-xs text-[#5A5244]">
              Select 2–4 laptop SKUs below to compare exact CPU, GPU class, VRAM, RAM, GPU TGP,
              playable coverage, and per-game FPS &amp; compatibility differences side-by-side.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {catalogLaptops.map((cfg) => {
                const checked = compareIds.includes(cfg.id);
                return (
                  <label
                    key={cfg.id}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-xs transition ${
                      checked
                        ? 'border-[#203B2B] bg-[#203B2B] font-semibold text-[#FAF6EC]'
                        : 'border-[#AA8950]/45 bg-[#F1E8D2] text-[#211F1B] hover:border-[#203B2B]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCompareLaptop(cfg.id)}
                      className="h-3.5 w-3.5"
                    />
                    <Laptop
                      className={`h-3.5 w-3.5 ${checked ? 'text-[#E9A6B7]' : 'text-[#AA8950]'}`}
                      aria-hidden="true"
                    />
                    <span>
                      {cfg.exactModelCode} ({cfg.gpuTgpW ? `${cfg.gpuTgpW}W` : 'TGP Unknown'})
                    </span>
                  </label>
                );
              })}
            </div>

            {compareIds.length < 2 && (
              <p className="mt-4 text-xs font-semibold text-[#A94C36]">
                Select at least two laptop configurations to compare.
              </p>
            )}

            {compareLoading && (
              <Loading label="Comparing laptop specifications…" showAsciiRain={false} />
            )}

            {compareError && <ErrorState title="Comparison Failed" message={compareError} />}

            {!compareLoading && !compareError && comparison && (
              <div className="mt-6 space-y-6">
                <div className="flex items-start gap-2 rounded-lg border border-[#AA8950]/45 bg-[#F1E8D2] p-3 text-xs text-[#211F1B]">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#A94C36]"
                    aria-hidden="true"
                  />
                  <span>{comparison.noMagicScoreDisclosure}</span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#AA8950]/45 bg-[#FAF6EC]">
                  <table className="w-full text-left text-xs text-[#211F1B]">
                    <thead className="border-b border-[#AA8950]/35 bg-[#E5D7B9] text-[11px] font-bold text-[#14231B] uppercase">
                      <tr>
                        <th className="px-3 py-2.5">Spec Dimension</th>
                        {comparison.hardwareMatrix.map((hw) => (
                          <th key={hw.id} className="font-mono-spec px-3 py-2.5">
                            {hw.exactModelCode}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#AA8950]/20">
                      <tr>
                        <td className="px-3 py-2.5 font-semibold text-[#14231B]">
                          <span className="inline-flex items-center gap-1">
                            <Cpu className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" /> CPU
                          </span>
                        </td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="px-3 py-2.5">
                            {hw.cpu} ({hw.cpuCoresThreads})
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2.5 font-semibold text-[#14231B]">
                          GPU &amp; Class
                        </td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="px-3 py-2.5">
                            {hw.gpu} [{hw.gpuDeviceClass}]
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2.5 font-semibold text-[#14231B]">VRAM / GPU TGP</td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="font-numeric px-3 py-2.5">
                            {hw.vramGb !== null ? `${hw.vramGb} GB` : 'Unknown'} •{' '}
                            <span
                              className={
                                hw.gpuTgpW
                                  ? 'font-semibold text-[#203B2B]'
                                  : 'font-semibold text-[#A94C36]'
                              }
                            >
                              {hw.gpuTgpW ? `${hw.gpuTgpW} W` : 'TGP Unknown'}
                            </span>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2.5 font-semibold text-[#14231B]">RAM / Display</td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="px-3 py-2.5">
                            {hw.ramGb} GB ({hw.ramType}) • {hw.displayResolution}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2.5 font-semibold text-[#14231B]">
                          Playable Coverage
                        </td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="font-numeric px-3 py-2.5">
                            {hw.summary.displayRatio} (Unknown: {hw.summary.unknownCount})
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {compareChartData.length >= 2 && (
                  <div className="rounded-xl border border-[#AA8950]/40 bg-[#FAF6EC] p-4">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#14231B]">
                      <BarChart3 className="h-4 w-4 text-[#294C36]" aria-hidden="true" />
                      <span>Playable Coverage % Across Selected Machines</span>
                    </div>
                    <div className="h-44 w-full min-w-0">
                      <ResponsiveContainer width="100%" height={160} minWidth={0}>
                        <BarChart
                          data={compareChartData}
                          margin={{ top: 8, right: 14, left: 0, bottom: 4 }}
                        >
                          <CartesianGrid
                            stroke="#AA8950"
                            strokeOpacity={0.22}
                            strokeDasharray="3 3"
                          />
                          <XAxis dataKey="name" stroke="#5A5244" fontSize={11} />
                          <YAxis stroke="#5A5244" fontSize={11} domain={[0, 100]} unit="%" />
                          <Tooltip />
                          <Bar dataKey="playablePct" radius={[4, 4, 0, 0]}>
                            {compareChartData.map((entry) => (
                              <Cell key={entry.name} fill={entry.fill} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {comparison.gameDifferences?.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-[#AA8950]/45 bg-[#FAF6EC]">
                    <table className="w-full text-left text-xs text-[#211F1B]">
                      <thead className="border-b border-[#AA8950]/35 bg-[#E5D7B9] text-[11px] font-bold text-[#14231B] uppercase">
                        <tr>
                          <th className="px-3 py-2.5">Catalog Game</th>
                          {comparison.hardwareMatrix.map((hw) => (
                            <th key={hw.id} className="font-mono-spec px-3 py-2.5">
                              {hw.exactModelCode} Verdict
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#AA8950]/20">
                        {comparison.gameDifferences.map((row) => (
                          <tr key={row.gameId}>
                            <td className="px-3 py-2.5 font-semibold text-[#14231B]">
                              {row.title}
                            </td>
                            {comparison.hardwareMatrix.map((hw) => {
                              const cell = row.perLaptop[hw.id];
                              return (
                                <td key={hw.id} className="px-3 py-2.5">
                                  <span className="font-semibold">{cell?.group || 'N/A'}</span>
                                  <span className="block text-[11px] text-[#5A5244]">
                                    {cell?.compatibilityCategory}
                                    {cell?.averageFps !== null && cell?.averageFps !== undefined
                                      ? ` • ${cell.averageFps} FPS`
                                      : ''}
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </RPGStatPanel>
        </div>
      </section>

      <BotanicalSectionDivider from="parchment" to="forest" flip />
    </PageShell>
  );
}
