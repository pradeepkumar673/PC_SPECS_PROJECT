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
} from 'lucide-react';
import { searchLaptops } from '../api/hardware.js';
import { fetchLaptopComparison, fetchLaptopOverview } from '../api/evaluations.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';

const GROUP_SECTIONS = [
  { key: 'meets_target', label: 'Meets Target FPS', variant: 'jade', barColor: '#4f8f69' },
  {
    key: 'playable_with_compromises',
    label: 'Playable with Compromises',
    variant: 'gold',
    barColor: '#c8a25a',
  },
  { key: 'below_target', label: 'Below Target', variant: 'vermilion', barColor: '#b83a2d' },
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

  const chartData = overview
    ? GROUP_SECTIONS.map((sec) => ({
        name: sec.label,
        count: overview.groups?.[sec.key]?.length || 0,
        fill: sec.barColor,
      }))
    : [];

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-tamil text-xs text-[#c8a25a]">
              {TAMIL_LABELS.sections.compatibility}
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#f2e8d2]">
              Laptop Gaming Overview &amp; Variant Comparison
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-[#cbbda2]">
              Catalog-scoped playability breakdown using configurable FPS thresholds. Unknown or
              unbenchmarked games are strictly excluded from numerator and denominator.
            </p>
          </div>

          <Link
            to="/hardware"
            className="rounded-lg border border-[#c8a25a]/45 px-3.5 py-2 text-xs font-semibold text-[#e0bc72] hover:bg-[#1b1814]"
          >
            ← Hardware Studio
          </Link>
        </header>

        <RPGStatPanel
          title="Select Laptop Configuration & Threshold Policy"
          tamilLabel="கொள்கை & வடிகட்டி"
          badge={<Badge variant="gold">Disclosed Catalog Only</Badge>}
          className="mb-8"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label
                htmlFor="overview-laptop-select"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
              >
                Laptop SKU
              </label>
              <select
                id="overview-laptop-select"
                value={resolvedLaptopId}
                onChange={(e) => handleSelectLaptop(e.target.value)}
                className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
              >
                {catalogLaptops.map((cfg) => (
                  <option key={cfg.id} value={cfg.id}>
                    {cfg.exactModelCode} — {cfg.gpu?.model} (
                    {cfg.gpuTgpW ? `${cfg.gpuTgpW}W` : 'TGP Unknown'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="overview-target-fps"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
              >
                Target FPS
              </label>
              <select
                id="overview-target-fps"
                value={targetFps}
                onChange={(e) => setTargetFps(e.target.value)}
                className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
              >
                <option value="30">30 FPS</option>
                <option value="60">60 FPS</option>
                <option value="90">90 FPS</option>
                <option value="120">120 FPS</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="overview-policy"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
              >
                Playable Policy
              </label>
              <select
                id="overview-policy"
                value={policy}
                onChange={(e) => setPolicy(e.target.value)}
                className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
              >
                <option value="strict_target">Strict Target FPS</option>
                <option value="include_compromises">Include Preset Compromises</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="overview-genre"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
              >
                Genre Filter
              </label>
              <select
                id="overview-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
              >
                <option value="">All Catalog Genres</option>
                {(overview?.catalogScope?.availableGenres || []).map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="overview-resolution"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
              >
                Resolution
              </label>
              <select
                id="overview-resolution"
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-xs text-[#f2e8d2]"
              >
                <option value="">
                  Laptop Native ({overview?.laptop?.displayResolution || '1920x1080'})
                </option>
                <option value="1920x1080">1920x1080</option>
                <option value="2560x1440">2560x1440</option>
                <option value="3840x2160">3840x2160</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="overview-preset"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
              >
                Baseline Preset
              </label>
              <select
                id="overview-preset"
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
                className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-xs text-[#f2e8d2]"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Ultra">Ultra</option>
              </select>
            </div>
          </div>
        </RPGStatPanel>

        {loading && (
          <Loading
            label="Evaluating catalog compatibility & benchmark coverage…"
            tamilLabel={TAMIL_LABELS.sections.analysisRunning}
          />
        )}

        {!loading && error && <ErrorState title="Overview Unavailable" message={error} />}

        {!loading && !error && overview && (
          <div className="space-y-8">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <RPGStatPanel
                  title={overview.laptop.exactModelCode}
                  tamilLabel={TAMIL_LABELS.nav.hardware.ta}
                  badge={
                    <Badge
                      variant={overview.laptop.verificationStatus === 'verified' ? 'jade' : 'stone'}
                    >
                      {overview.laptop.verificationStatus}
                    </Badge>
                  }
                >
                  <p className="text-xs text-[#cbbda2]">
                    {overview.laptop.manufacturer} • {overview.laptop.series}{' '}
                    {overview.laptop.modelFamily}
                  </p>
                  <dl className="mt-4 space-y-1.5 text-xs text-[#cbbda2]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8f8574]">CPU:</dt>
                      <dd className="text-right font-medium text-[#f2e8d2]">
                        {overview.laptop.cpu?.vendor} {overview.laptop.cpu?.model}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8f8574]">GPU:</dt>
                      <dd className="text-right font-medium text-[#f2e8d2]">
                        {overview.laptop.gpu?.vendor} {overview.laptop.gpu?.model} [
                        {overview.laptop.gpu?.deviceClass}]
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8f8574]">VRAM / RAM:</dt>
                      <dd className="font-mono-spec text-right">
                        {overview.laptop.gpu?.vramGb} GB VRAM • {overview.laptop.ramGb} GB RAM
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#8f8574]">GPU TGP:</dt>
                      <dd className="font-mono-spec text-right font-semibold text-[#e0bc72]">
                        {overview.laptop.gpuTgpW ? `${overview.laptop.gpuTgpW} W` : 'TGP Unknown'}
                      </dd>
                    </div>
                  </dl>

                  {overview.missingFields?.length > 0 && (
                    <div className="mt-4 rounded-lg border border-[#b83a2d]/35 bg-[#171411] p-3 text-xs">
                      <p className="flex items-center gap-1.5 font-semibold text-[#ee8b7e]">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Missing / Undisclosed Hardware Fields</span>
                      </p>
                      <ul className="mt-1.5 list-disc pl-4 text-[#cbbda2]">
                        {overview.missingFields.map((field) => (
                          <li key={field}>{field}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {overview.sources?.length > 0 && (
                    <p className="mt-3 text-[11px] text-[#8f8574]">
                      Sources: {overview.sources.map((s) => s.name).join(', ')}
                    </p>
                  )}
                </RPGStatPanel>
              </div>

              <div className="lg:col-span-7">
                <RPGStatPanel
                  title="Catalog Playable Coverage Summary"
                  tamilLabel={TAMIL_LABELS.sections.provenance}
                  badge={<Badge variant="gold">{overview.summary.displayRatio}</Badge>}
                >
                  <div className="grid gap-3 text-xs sm:grid-cols-3">
                    <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3">
                      <span className="block text-[11px] text-[#8f8574] uppercase">
                        Playable Percentage
                      </span>
                      <span className="font-mono-spec mt-1 block text-xl font-bold text-[#e0bc72]">
                        {overview.summary.playablePercentage !== null
                          ? `${overview.summary.playablePercentage}%`
                          : 'N/A'}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[#cbbda2]">
                        {overview.summary.displayRatio}
                      </span>
                    </div>

                    <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3">
                      <span className="block text-[11px] text-[#8f8574] uppercase">
                        Insufficient Data (Excluded)
                      </span>
                      <span className="font-mono-spec mt-1 block text-xl font-bold text-[#f2e8d2]">
                        {overview.summary.unknownCount}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[#8f8574]">
                        Omitted from numerator &amp; denominator
                      </span>
                    </div>

                    <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3">
                      <span className="block text-[11px] text-[#8f8574] uppercase">
                        Evaluated Scope
                      </span>
                      <span className="mt-1 block font-semibold text-[#f2e8d2]">
                        {overview.thresholdPolicy.resolution} {overview.thresholdPolicy.preset}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[#8f8574]">
                        Target &ge; {overview.thresholdPolicy.targetFps} FPS •{' '}
                        {overview.evaluatedAt?.slice(0, 10)}
                      </span>
                    </div>
                  </div>

                  <div
                    role="note"
                    className="mt-4 flex items-start gap-2 rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3 text-xs text-[#cbbda2]"
                  >
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a25a]" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-[#f2e8d2]">
                        {overview.catalogScope.scopeDisclosure}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8f8574]">
                        {overview.thresholdPolicy.policyDescription}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-44 w-full min-w-0">
                    <div className="mb-1 flex items-center gap-1.5 text-xs text-[#cbbda2]">
                      <BarChart3 className="h-3.5 w-3.5 text-[#c8a25a]" aria-hidden="true" />
                      <span>Catalog Verdict Breakdown</span>
                    </div>
                    <ResponsiveContainer width="100%" height={150} minWidth={0}>
                      <BarChart data={chartData} margin={{ top: 6, right: 12, left: 0, bottom: 4 }}>
                        <CartesianGrid
                          stroke="#c8a25a"
                          strokeOpacity={0.12}
                          strokeDasharray="3 3"
                        />
                        <XAxis dataKey="name" stroke="#cbbda2" fontSize={11} />
                        <YAxis allowDecimals={false} stroke="#cbbda2" fontSize={11} />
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
                className="font-display mb-4 text-xl font-semibold text-[#f2e8d2]"
              >
                Grouped Catalog Results
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {GROUP_SECTIONS.map((sec) => {
                  const items = overview.groups?.[sec.key] || [];
                  return (
                    <div
                      key={sec.key}
                      className="rounded-xl border border-[#c8a25a]/30 bg-[#1b1814] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#c8a25a]/20 pb-2">
                        <h3 className="font-display text-sm font-semibold text-[#f2e8d2]">
                          {sec.label}
                        </h3>
                        <Badge variant={sec.variant}>{items.length}</Badge>
                      </div>

                      {items.length === 0 ? (
                        <p className="text-xs text-[#8f8574]">No games in this category.</p>
                      ) : (
                        <ul className="space-y-2.5 text-xs">
                          {items.map((item) => (
                            <li
                              key={item.gameId}
                              className="rounded-lg border border-[#c8a25a]/20 bg-[#171411] p-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[#f2e8d2]">{item.title}</span>
                                <Link
                                  to={item.evidenceUrl}
                                  className="text-[11px] font-semibold text-[#e0bc72] underline"
                                >
                                  Inspect Evidence →
                                </Link>
                              </div>
                              <p className="mt-1 text-[#cbbda2]">{item.statusReason}</p>
                              <p className="mt-1 text-[11px] text-[#8f8574]">
                                Compat: {item.compatibilityCategory} • FPS Method: {item.fpsMethod}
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

        <section aria-labelledby="compare-laptops-heading" className="mt-12">
          <RPGStatPanel
            title="Side-by-Side Laptop Comparison"
            tamilLabel="ஒப்பீட்டு அட்டவணை"
            badge={
              <span className="inline-flex items-center gap-1">
                <GitCompareArrows className="h-3.5 w-3.5 text-[#c8a25a]" aria-hidden="true" />
                <Badge variant="gold">{compareIds.length} Selected</Badge>
              </span>
            }
          >
            <p className="text-xs text-[#cbbda2]">
              Select 2–4 laptop SKUs below to compare exact CPU, GPU class, VRAM, TGP wattage,
              missing hardware fields, and per-game evidence side-by-side.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {catalogLaptops.map((cfg) => {
                const checked = compareIds.includes(cfg.id);
                return (
                  <label
                    key={cfg.id}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${
                      checked
                        ? 'border-[#e0bc72] bg-[#231f1a] text-[#f2e8d2]'
                        : 'border-[#c8a25a]/25 bg-[#171411] text-[#cbbda2]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCompareLaptop(cfg.id)}
                      className="h-3.5 w-3.5"
                    />
                    <Laptop className="h-3.5 w-3.5 text-[#c8a25a]" aria-hidden="true" />
                    <span>
                      {cfg.exactModelCode} ({cfg.gpuTgpW ? `${cfg.gpuTgpW}W` : 'TGP Unknown'})
                    </span>
                  </label>
                );
              })}
            </div>

            {compareIds.length < 2 && (
              <p className="mt-4 text-xs text-[#e0bc72]">
                Select at least two laptop configurations to compare.
              </p>
            )}

            {compareLoading && (
              <Loading label="Comparing laptop specifications…" showAsciiRain={false} />
            )}

            {compareError && <ErrorState title="Comparison Failed" message={compareError} />}

            {!compareLoading && !compareError && comparison && (
              <div className="mt-5 space-y-5">
                <div className="flex items-start gap-2 rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3 text-xs text-[#cbbda2]">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a25a]"
                    aria-hidden="true"
                  />
                  <span>{comparison.noMagicScoreDisclosure}</span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#c8a25a]/25 bg-[#171411]">
                  <table className="w-full text-left text-xs text-[#cbbda2]">
                    <thead className="border-b border-[#c8a25a]/20 bg-[#231f1a] text-[11px] text-[#e0bc72] uppercase">
                      <tr>
                        <th className="px-3 py-2">Spec Dimension</th>
                        {comparison.hardwareMatrix.map((hw) => (
                          <th key={hw.id} className="font-mono-spec px-3 py-2">
                            {hw.exactModelCode}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c8a25a]/15">
                      <tr>
                        <td className="px-3 py-2 font-semibold text-[#f2e8d2]">
                          <span className="inline-flex items-center gap-1">
                            <Cpu className="h-3.5 w-3.5 text-[#c8a25a]" aria-hidden="true" /> CPU
                          </span>
                        </td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="px-3 py-2">
                            {hw.cpu} ({hw.cpuCoresThreads})
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-[#f2e8d2]">GPU &amp; Class</td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="px-3 py-2">
                            {hw.gpu} [{hw.gpuDeviceClass}]
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-[#f2e8d2]">VRAM / GPU TGP</td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="font-mono-spec px-3 py-2">
                            {hw.vramGb !== null ? `${hw.vramGb} GB` : 'Unknown'} •{' '}
                            <span className={hw.gpuTgpW ? 'text-[#e0bc72]' : 'text-[#ee8b7e]'}>
                              {hw.gpuTgpW ? `${hw.gpuTgpW} W` : 'TGP Unknown'}
                            </span>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-[#f2e8d2]">RAM / Display</td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="px-3 py-2">
                            {hw.ramGb} GB ({hw.ramType}) • {hw.displayResolution}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2 font-semibold text-[#f2e8d2]">
                          Playable Coverage
                        </td>
                        {comparison.hardwareMatrix.map((hw) => (
                          <td key={hw.id} className="font-mono-spec px-3 py-2">
                            {hw.summary.displayRatio} (Unknown: {hw.summary.unknownCount})
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {comparison.gameDifferences?.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-[#c8a25a]/25 bg-[#171411]">
                    <table className="w-full text-left text-xs text-[#cbbda2]">
                      <thead className="border-b border-[#c8a25a]/20 bg-[#231f1a] text-[11px] text-[#e0bc72] uppercase">
                        <tr>
                          <th className="px-3 py-2">Catalog Game</th>
                          {comparison.hardwareMatrix.map((hw) => (
                            <th key={hw.id} className="font-mono-spec px-3 py-2">
                              {hw.exactModelCode} Verdict
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#c8a25a]/15">
                        {comparison.gameDifferences.map((row) => (
                          <tr key={row.gameId}>
                            <td className="px-3 py-2 font-medium text-[#f2e8d2]">{row.title}</td>
                            {comparison.hardwareMatrix.map((hw) => {
                              const cell = row.perLaptop[hw.id];
                              return (
                                <td key={hw.id} className="px-3 py-2">
                                  <span className="font-semibold">{cell?.group || 'N/A'}</span>
                                  <span className="block text-[11px] text-[#8f8574]">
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
        </section>
      </div>
    </PageShell>
  );
}
