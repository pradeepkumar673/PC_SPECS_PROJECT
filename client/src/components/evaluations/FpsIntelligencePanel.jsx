import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, ExternalLink, Gauge, Info } from 'lucide-react';
import { searchLaptops } from '../../api/hardware.js';
import { runFpsEvaluation } from '../../api/evaluations.js';
import { useHardwareStore } from '../../store/useHardwareStore.js';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { Badge } from '../ui/Badge.jsx';
import { SakugaButton } from '../ui/SakugaButton.jsx';

const METHOD_META = {
  direct_benchmark: {
    label: 'Measured (Direct Benchmark)',
    badgeVariant: 'moss',
    barColor: '#718A5D',
  },
  interpolation: {
    label: 'Estimated (Interpolation)',
    badgeVariant: 'gold',
    barColor: '#AA8950',
  },
  model_estimate: {
    label: 'Estimated (Calibrated Model)',
    badgeVariant: 'vermilion',
    barColor: '#E9A6B7',
  },
  unavailable: {
    label: 'Unavailable (Insufficient Evidence)',
    badgeVariant: 'stone',
    barColor: '#6b6152',
  },
};

function renderChartTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  const meta = METHOD_META[row.method] || METHOD_META.unavailable;

  return (
    <div className="rounded-lg border border-[#AA8950]/60 bg-[#14231B] p-3 text-xs text-[#FAF6EC] shadow-lg">
      <p className="font-semibold text-[#F4C8D2]">
        {row.label} ({row.preset})
      </p>
      <p className="mt-1 text-[#C9D2C4]">{meta.label}</p>
      {row.averageFps !== null ? (
        <>
          <p className="font-mono-spec mt-1 font-semibold">
            Average: {row.averageFps} FPS ({row.fpsRange?.min}–{row.fpsRange?.max} FPS)
          </p>
          <p className="text-[11px] text-[#8F9B8A]">
            1% Low:{' '}
            {row.low1PercentFps !== null ? `${row.low1PercentFps} FPS (measured)` : 'Omitted'}
          </p>
          <p className="text-[11px] text-[#8F9B8A]">
            Confidence: {row.confidence} • Samples: {row.sampleCount}
          </p>
        </>
      ) : (
        <p className="mt-1 text-[#ee8b7e]">No verified evidence for this setting</p>
      )}
    </div>
  );
}

export function FpsIntelligencePanel({ game }) {
  const activeHardware = useHardwareStore((s) => s.activeHardware);

  const [quickLaptops, setQuickLaptops] = useState([]);
  const [selectedQuickLaptopId, setSelectedQuickLaptopId] = useState('');

  const defaultRes =
    activeHardware?.laptopConfiguration?.displayResolution ||
    activeHardware?.customSpecsJson?.displayResolution ||
    '1920x1080';

  const [resolutionOverride, setResolutionOverride] = useState(null);
  const resolution = resolutionOverride ?? defaultRes;
  const [preset, setPreset] = useState('High');
  const [upscaling, setUpscaling] = useState('none');
  const [frameGeneration, setFrameGeneration] = useState(false);
  const [targetFps, setTargetFps] = useState(60);
  const [chartDimension, setChartDimension] = useState('byResolution');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (activeHardware) return undefined;

    searchLaptops({ limit: 15 })
      .then((res) => {
        if (cancelled) return;
        const list = res?.data || [];
        setQuickLaptops(list);
        if (list.length > 0 && !selectedQuickLaptopId) {
          setSelectedQuickLaptopId(list[0].id);
        }
      })
      .catch(() => {
        if (!cancelled) setQuickLaptops([]);
      });

    return () => {
      cancelled = true;
    };
  }, [activeHardware, selectedQuickLaptopId]);

  const hasHardware = Boolean(activeHardware) || Boolean(selectedQuickLaptopId);

  async function handleRunFpsEstimate(event) {
    event?.preventDefault();
    if (!game?.id || !hasHardware || loading) return;

    setLoading(true);
    setError(null);
    try {
      const payload = {
        gameId: game.id,
        resolution,
        targetFps: Number(targetFps),
        preset,
        upscaling,
        frameGeneration,
      };

      if (activeHardware?.mode === 'exact' && activeHardware.laptopConfiguration?.id) {
        payload.laptopConfigurationId = activeHardware.laptopConfiguration.id;
      } else if (activeHardware?.customSpecsJson) {
        payload.customSpecs = activeHardware.customSpecsJson;
      } else if (selectedQuickLaptopId) {
        payload.laptopConfigurationId = selectedQuickLaptopId;
      }

      const data = await runFpsEvaluation(payload);
      setResult(data);
    } catch (err) {
      setError(
        err?.response?.data?.error?.message || err?.message || 'Unable to evaluate FPS benchmarks.'
      );
    } finally {
      setLoading(false);
    }
  }

  const activeMeta = METHOD_META[result?.method] || METHOD_META.unavailable;
  const chartRows = (result?.matrix?.[chartDimension] || []).map((row) => ({
    ...row,
    chartFps: row.averageFps ?? 0,
  }));
  const hasAnyNumericPoint = chartRows.some((r) => r.averageFps !== null && r.averageFps > 0);

  return (
    <RPGStatPanel
      title="Benchmark-Backed FPS Estimation & Confidence"
      tamilLabel="Telemetry Confidence"
      badge={
        result ? (
          <Badge variant={activeMeta.badgeVariant}>{activeMeta.label}</Badge>
        ) : (
          <Badge variant="stone">Strict Evidence Hierarchy (v1)</Badge>
        )
      }
    >
      <p className="text-sm text-[#C9D2C4]">
        Evaluates measured benchmarks first (
        <code className="text-[#F4C8D2]">direct_benchmark</code>
        ), then transparent same-GPU <code className="text-[#F4C8D2]">interpolation</code>, then
        empirically calibrated estimates, or <code className="text-[#F4C8D2]">unavailable</code>.
        Desktop and laptop GPUs are strictly isolated and synthetic GPU scores are never linearly
        scaled without validation metrics.
      </p>

      <form onSubmit={handleRunFpsEstimate} className="mt-5 space-y-4">
        {!activeHardware && quickLaptops.length > 0 && (
          <div>
            <label
              htmlFor="fps-quick-laptop"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              Benchmark Target Hardware SKU
            </label>
            <select
              id="fps-quick-laptop"
              value={selectedQuickLaptopId}
              onChange={(e) => setSelectedQuickLaptopId(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              {quickLaptops.map((cfg) => (
                <option key={cfg.id} value={cfg.id}>
                  {cfg.exactModelCode} — {cfg.gpu?.model} [{cfg.gpu?.deviceClass}] (
                  {cfg.gpuTgpW ? `${cfg.gpuTgpW}W TGP` : 'TGP unknown'})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="fps-resolution"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              Resolution
            </label>
            <select
              id="fps-resolution"
              value={resolution}
              onChange={(e) => setResolutionOverride(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="1920x1080">1920x1080</option>
              <option value="1920x1200">1920x1200</option>
              <option value="2560x1440">2560x1440</option>
              <option value="2560x1600">2560x1600</option>
              <option value="3840x2160">3840x2160</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="fps-preset"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              Quality Preset
            </label>
            <select
              id="fps-preset"
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Ultra">Ultra</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="fps-upscaling"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              Upscaling
            </label>
            <select
              id="fps-upscaling"
              value={upscaling}
              onChange={(e) => setUpscaling(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="none">Native (No Upscaling)</option>
              <option value="dlss_quality">DLSS Quality</option>
              <option value="dlss_balanced">DLSS Balanced</option>
              <option value="fsr_quality">FSR Quality</option>
              <option value="fsr_balanced">FSR Balanced</option>
              <option value="xess_quality">XeSS Quality</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="fps-target-fps"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              Target FPS Line
            </label>
            <select
              id="fps-target-fps"
              value={String(targetFps)}
              onChange={(e) => setTargetFps(Number(e.target.value))}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="30">30 FPS</option>
              <option value="60">60 FPS</option>
              <option value="90">90 FPS</option>
              <option value="120">120 FPS</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#C9D2C4]">
            <input
              type="checkbox"
              checked={frameGeneration}
              onChange={(e) => setFrameGeneration(e.target.checked)}
              className="h-4 w-4 rounded border-[#AA8950]/50 bg-[#14231B]"
            />
            <span>Include Frame Generation Runs Only When Verified</span>
          </label>

          <SakugaButton type="submit" disabled={!hasHardware || loading}>
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Querying Benchmarks…' : 'Estimate FPS From Benchmarks'}</span>
            </span>
          </SakugaButton>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-[#b83a2d]/50 bg-[#b83a2d]/10 p-3 text-xs text-[#ee8b7e]"
        >
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-5 border-t border-[#AA8950]/25 pt-5">
          <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
              <span className="block text-[11px] text-[#8F9B8A] uppercase">Method</span>
              <span className="mt-1 block font-semibold text-[#FAF6EC]">{result.method}</span>
            </div>
            <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
              <span className="block text-[11px] text-[#8F9B8A] uppercase">Confidence</span>
              <span className="mt-1 block font-semibold text-[#F4C8D2] capitalize">
                {result.confidence}
              </span>
            </div>
            <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
              <span className="block text-[11px] text-[#8F9B8A] uppercase">FPS Range</span>
              <span className="font-mono-spec mt-1 block font-semibold text-[#FAF6EC]">
                {result.fpsRange
                  ? `${result.fpsRange.min}–${result.fpsRange.max} FPS`
                  : 'Unavailable'}
              </span>
            </div>
            <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
              <span className="block text-[11px] text-[#8F9B8A] uppercase">1% Low FPS</span>
              <span className="font-mono-spec mt-1 block font-semibold text-[#FAF6EC]">
                {result.low1PercentFps !== null && result.low1PercentFps !== undefined
                  ? `${result.low1PercentFps} FPS (measured)`
                  : 'Omitted (Not Measured)'}
              </span>
            </div>
            <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
              <span className="block text-[11px] text-[#8F9B8A] uppercase">Sample Count</span>
              <span className="font-mono-spec mt-1 block font-semibold text-[#FAF6EC]">
                {result.sampleCount}
              </span>
            </div>
          </div>

          <div
            role="note"
            className="flex items-start gap-2.5 rounded-lg border border-[#AA8950]/30 bg-[#14231B] p-3.5 text-xs text-[#C9D2C4]"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#AA8950]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#FAF6EC]">{result.matchExplanation}</p>
              {result.dataFreshness && (
                <p className="mt-1 text-[11px] text-[#8F9B8A]">
                  Latest Observation Date: {result.dataFreshness.slice(0, 10)} •{' '}
                  {result.isMeasured ? 'Measured Result' : 'Non-Measured / Unavailable'}
                </p>
              )}
            </div>
          </div>

          {hasAnyNumericPoint ? (
            <div className="rounded-xl border border-[#AA8950]/25 bg-[#14231B] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#AA8950]" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-[#FAF6EC]">
                    FPS Comparison Across Settings
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setChartDimension('byResolution')}
                    className={`rounded border px-2.5 py-1 ${
                      chartDimension === 'byResolution'
                        ? 'border-[#AA8950] bg-[#FAF6EC] font-semibold text-[#14231B]'
                        : 'border-[#AA8950]/30 text-[#C9D2C4]'
                    }`}
                  >
                    By Resolution ({preset})
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartDimension('byPreset')}
                    className={`rounded border px-2.5 py-1 ${
                      chartDimension === 'byPreset'
                        ? 'border-[#AA8950] bg-[#FAF6EC] font-semibold text-[#14231B]'
                        : 'border-[#AA8950]/30 text-[#C9D2C4]'
                    }`}
                  >
                    By Preset ({resolution})
                  </button>
                </div>
              </div>

              <div className="h-60 w-full min-w-0">
                <ResponsiveContainer width="100%" height={240} minWidth={0}>
                  <BarChart data={chartRows} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid stroke="#AA8950" strokeOpacity={0.14} strokeDasharray="3 3" />
                    <XAxis dataKey="label" stroke="#C9D2C4" fontSize={12} />
                    <YAxis stroke="#C9D2C4" fontSize={12} unit=" FPS" />
                    <Tooltip content={renderChartTooltip} />
                    <ReferenceLine
                      y={Number(targetFps)}
                      stroke="#E9A6B7"
                      strokeDasharray="4 4"
                      label={{ value: `${targetFps} FPS Target`, fill: '#F4C8D2', fontSize: 11 }}
                    />
                    <Bar dataKey="chartFps" radius={[4, 4, 0, 0]}>
                      {chartRows.map((entry) => {
                        const cellColor =
                          METHOD_META[entry.method]?.barColor || METHOD_META.unavailable.barColor;
                        return <Cell key={entry.label} fill={cellColor} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Dual Resolution (1080p/1440p/4K) + Preset (Low/Med/High/Ultra) Breakdown Strips */}
              <div className="mt-5 grid gap-4 border-t border-[#AA8950]/20 pt-4 md:grid-cols-2">
                <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
                  <p className="text-[11px] font-semibold tracking-wider text-[#E9A6B7] uppercase">
                    Resolution Matrix (1080p / 1440p / 4K)
                  </p>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {(result?.matrix?.byResolution || []).map((r) => (
                      <div key={r.label} className="flex items-center justify-between gap-2">
                        <span className="text-[#C9D2C4]">{r.label}</span>
                        <span className="font-numeric font-semibold text-[#FAF6EC]">
                          {r.averageFps !== null ? `${r.averageFps} FPS` : 'No data'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
                  <p className="text-[11px] font-semibold tracking-wider text-[#AA8950] uppercase">
                    Preset Scaling (Low / Medium / High / Ultra)
                  </p>
                  <div className="mt-2 space-y-1.5 text-xs">
                    {(result?.matrix?.byPreset || []).map((p) => (
                      <div key={p.label} className="flex items-center justify-between gap-2">
                        <span className="text-[#C9D2C4]">{p.label}</span>
                        <span className="font-numeric font-semibold text-[#FAF6EC]">
                          {p.averageFps !== null ? `${p.averageFps} FPS` : 'No data'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              role="status"
              className="rounded-xl border border-dashed border-[#AA8950]/35 bg-[#14231B] p-5 text-center text-xs text-[#C9D2C4]"
            >
              <p className="font-semibold text-[#FAF6EC]">
                No Measured or Calibrated FPS Chart Available
              </p>
              <p className="mt-1 text-[#8F9B8A]">
                We never plot fabricated or linearly PassMark-scaled FPS bars when verified data is
                absent.
              </p>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-[#AA8950]/25 bg-[#14231B]">
            <table className="w-full text-left text-xs text-[#C9D2C4]">
              <thead className="border-b border-[#AA8950]/20 bg-[#203B2B] text-[11px] text-[#F4C8D2] uppercase">
                <tr>
                  <th className="px-3 py-2">Condition</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Avg / Range</th>
                  <th className="px-3 py-2">1% Low</th>
                  <th className="px-3 py-2">Confidence</th>
                  <th className="px-3 py-2">Samples</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#AA8950]/15">
                {chartRows.map((row) => (
                  <tr key={row.label}>
                    <td className="font-mono-spec px-3 py-2 font-medium text-[#FAF6EC]">
                      {row.label} ({row.preset})
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant={METHOD_META[row.method]?.badgeVariant || 'stone'}>
                        {row.isMeasured
                          ? 'Measured'
                          : row.method === 'unavailable'
                            ? 'Unavailable'
                            : 'Estimated'}
                      </Badge>
                    </td>
                    <td className="font-mono-spec px-3 py-2">
                      {row.averageFps !== null
                        ? `${row.averageFps} FPS (${row.fpsRange?.min}–${row.fpsRange?.max})`
                        : 'Unavailable'}
                    </td>
                    <td className="font-mono-spec px-3 py-2">
                      {row.low1PercentFps !== null ? `${row.low1PercentFps} FPS` : 'Not predicted'}
                    </td>
                    <td className="px-3 py-2 capitalize">{row.confidence}</td>
                    <td className="font-mono-spec px-3 py-2">{row.sampleCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3.5 text-xs">
              <h4 className="font-semibold text-[#FAF6EC]">Test-Condition Differences & Caveats</h4>
              <ul className="mt-2 space-y-1.5 text-[#C9D2C4]">
                {[...(result.testConditionDifferences || []), ...(result.caveats || [])].map(
                  (msg, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F4C8D2]"
                        aria-hidden="true"
                      />
                      <span>{msg}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold text-[#FAF6EC]">Benchmark Sources</h4>
                <Link to="/hardware" className="text-[11px] text-[#F4C8D2] underline">
                  Adjust Hardware →
                </Link>
              </div>
              {result.sourceReferences?.length > 0 ? (
                <ul className="mt-2 space-y-2 text-[#C9D2C4]">
                  {result.sourceReferences.map((ref, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-2">
                      <span>
                        {ref.source?.name || 'Verified Run'} • {ref.resolution} {ref.preset} (
                        {ref.sampleCount}x)
                      </span>
                      {ref.source?.url && (
                        <a
                          href={ref.source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#F4C8D2] underline"
                        >
                          <span>Source</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[#8F9B8A]">
                  No benchmark evidence records matched these query conditions.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </RPGStatPanel>
  );
}
