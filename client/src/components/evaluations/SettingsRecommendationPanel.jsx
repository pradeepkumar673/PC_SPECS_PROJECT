import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Ban, Info, ShieldCheck, Sliders } from 'lucide-react';
import { searchLaptops } from '../../api/hardware.js';
import { runSettingsEvaluation } from '../../api/evaluations.js';
import { useHardwareStore } from '../../store/useHardwareStore.js';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Toggle } from '../ui/Toggle.jsx';
import { SakugaSlider } from '../ui/SakugaSlider.jsx';
import { SakugaButton } from '../ui/SakugaButton.jsx';

const CORE_GRAPHICS_CATEGORIES = [
  { label: 'Texture Quality', match: ['texture'] },
  { label: 'Shadow Quality', match: ['shadow'] },
  { label: 'Anti-Aliasing', match: ['anti_alias', 'antialias', 'aa'] },
  { label: 'Ambient Occlusion', match: ['ambient_occlusion', 'ao', 'ssao', 'hbao'] },
  { label: 'View Distance', match: ['view_distance', 'draw_distance', 'lod'] },
  { label: 'Upscaling', match: ['upscal', 'dlss', 'fsr', 'xess'] },
  { label: 'Ray Tracing', match: ['ray_trac', 'rtx', 'rt_'] },
];

export function SettingsRecommendationPanel({ game }) {
  const activeHardware = useHardwareStore((s) => s.activeHardware);

  const [quickLaptops, setQuickLaptops] = useState([]);
  const [selectedQuickLaptopId, setSelectedQuickLaptopId] = useState('');

  const defaultRes =
    activeHardware?.laptopConfiguration?.displayResolution ||
    activeHardware?.customSpecsJson?.displayResolution ||
    '1920x1080';

  const [resolutionOverride, setResolutionOverride] = useState(null);
  const resolution = resolutionOverride ?? defaultRes;
  const [targetFps, setTargetFps] = useState(60);
  const [preference, setPreference] = useState('balanced');
  const [overrides, setOverrides] = useState({});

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

  async function recalculate({
    nextResolution,
    nextTargetFps,
    nextPreference,
    nextOverrides,
  } = {}) {
    if (!game?.id || !hasHardware) return;
    setLoading(true);
    setError(null);

    try {
      const payload = {
        gameId: game.id,
        resolution: nextResolution ?? resolution,
        targetFps: Number(nextTargetFps ?? targetFps),
        preference: nextPreference ?? preference,
        overrides: nextOverrides ?? overrides,
      };

      if (activeHardware?.mode === 'exact' && activeHardware.laptopConfiguration?.id) {
        payload.laptopConfigurationId = activeHardware.laptopConfiguration.id;
      } else if (activeHardware?.customSpecsJson) {
        payload.customSpecs = activeHardware.customSpecsJson;
      } else if (selectedQuickLaptopId) {
        payload.laptopConfigurationId = selectedQuickLaptopId;
      }

      const data = await runSettingsEvaluation(payload);
      setResult(data);
    } catch (err) {
      setError(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Unable to compute graphics settings recommendations.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSettingChange(settingKey, nextVal) {
    const nextOverrides = { ...overrides, [settingKey]: nextVal };
    setOverrides(nextOverrides);
    recalculate({ nextOverrides });
  }

  function handleResetOverrides() {
    setOverrides({});
    recalculate({ nextOverrides: {} });
  }

  return (
    <RPGStatPanel
      title="Game-Specific Graphics Settings Recommendations"
      tamilLabel="Settings Advisor"
      badge={
        result ? (
          <Badge variant={result.isHeuristicBaseline ? 'gold' : 'jade'}>
            {result.isHeuristicBaseline
              ? 'General Rule / Heuristic Suggestion'
              : 'Evidence-Backed Profile'}
          </Badge>
        ) : (
          <Badge variant="stone">Hardware-Aware Rules (v1)</Badge>
        )
      }
    >
      <p className="text-sm text-[#cbbda2]">
        Computes game-specific graphics profiles on the backend using hardware capabilities (VRAM,
        GPU class, TGP, RT/DLSS support) and linked benchmark evidence. Per-setting FPS gains are
        never fabricated.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          recalculate();
        }}
        className="mt-5 space-y-4"
      >
        {!activeHardware && quickLaptops.length > 0 && (
          <div>
            <label
              htmlFor="settings-quick-laptop"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
            >
              Target Hardware SKU
            </label>
            <select
              id="settings-quick-laptop"
              value={selectedQuickLaptopId}
              onChange={(e) => setSelectedQuickLaptopId(e.target.value)}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            >
              {quickLaptops.map((cfg) => (
                <option key={cfg.id} value={cfg.id}>
                  {cfg.exactModelCode} — {cfg.gpu?.model} [{cfg.gpu?.deviceClass}] (
                  {cfg.gpu?.vramGb} GB VRAM
                  {cfg.gpuTgpW ? `, ${cfg.gpuTgpW}W TGP` : ', TGP unknown'})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="settings-resolution"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
            >
              Resolution
            </label>
            <select
              id="settings-resolution"
              value={resolution}
              onChange={(e) => {
                const val = e.target.value;
                setResolutionOverride(val);
                if (result) recalculate({ nextResolution: val });
              }}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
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
              htmlFor="settings-preference"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
            >
              Quality vs FPS Priority
            </label>
            <select
              id="settings-preference"
              value={preference}
              onChange={(e) => {
                const val = e.target.value;
                setPreference(val);
                if (result) recalculate({ nextPreference: val });
              }}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            >
              <option value="performance">Performance Priority</option>
              <option value="balanced">Balanced</option>
              <option value="quality">Visual Quality Priority</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-target-fps"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
            >
              Target FPS ({targetFps} FPS)
            </label>
            <div className="flex items-center gap-3">
              <SakugaSlider
                value={targetFps}
                min={30}
                max={144}
                step={15}
                unit="FPS"
                label="Target FPS"
                onChange={(val) => {
                  setTargetFps(val);
                  if (result) recalculate({ nextTargetFps: val });
                }}
              />
              <input
                id="settings-target-fps"
                type="number"
                min={24}
                max={240}
                value={targetFps}
                onChange={(e) => setTargetFps(Number(e.target.value) || 60)}
                className="w-20 rounded border border-[#c8a25a]/35 bg-[#171411] px-2 py-1.5 text-xs text-[#f2e8d2]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {Object.keys(overrides).length > 0 ? (
            <button
              type="button"
              onClick={handleResetOverrides}
              className="text-xs font-semibold text-[#e0bc72] underline"
            >
              Reset Manual Tweaks
            </button>
          ) : (
            <span className="text-xs text-[#8f8574]">
              Recalculates live on backend whenever priority or controls change.
            </span>
          )}

          <SakugaButton type="submit" disabled={!hasHardware || loading}>
            <span className="inline-flex items-center gap-1.5">
              <Sliders className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Optimizing…' : 'Generate Recommended Settings'}</span>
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
        <div className="mt-6 space-y-5 border-t border-[#c8a25a]/25 pt-5">
          {result.isHeuristicBaseline && (
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-lg border border-[#e0bc72]/45 bg-[#1f1a13] p-3.5 text-xs text-[#f2e8d2]"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#e0bc72]" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  General Heuristic Baseline — Not a Benchmark-Proven Optimum
                </p>
                <p className="mt-0.5 text-[#cbbda2]">
                  {result.profileAvailable
                    ? 'Curated per-game setting definitions are active, but no verified benchmark IDs currently link to these rules.'
                    : 'This title does not have a curated settings catalog yet; showing safe general hardware baselines only.'}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3">
              <span className="block text-[11px] text-[#8f8574] uppercase">Expected FPS</span>
              <span className="font-mono-spec mt-1 block font-semibold text-[#f2e8d2]">
                {result.expectedFps?.range
                  ? `${result.expectedFps.range.min}–${result.expectedFps.range.max} FPS (${result.expectedFps.status})`
                  : 'Unavailable (No Benchmark Evidence)'}
              </span>
            </div>
            <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3">
              <span className="block text-[11px] text-[#8f8574] uppercase">Rule Version</span>
              <span className="font-mono-spec mt-1 block font-semibold text-[#e0bc72]">
                {result.ruleVersion}
              </span>
            </div>
            <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3">
              <span className="block text-[11px] text-[#8f8574] uppercase">Profile Scope</span>
              <span className="mt-1 block font-semibold text-[#f2e8d2]">
                {result.recommendations?.length || 0} Curated Setting(s)
              </span>
            </div>
          </div>

          {result.expectedFps?.renderedBaseFpsNote && (
            <div
              role="note"
              className="flex items-start gap-2 rounded-lg border border-[#4f8f69]/45 bg-[#4f8f69]/10 p-3 text-xs text-[#92d6ad]"
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{result.expectedFps.renderedBaseFpsNote}</span>
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {(result.recommendations || []).map((rec) => {
              const isToggle = rec.settingType === 'toggle';
              const isChecked = ['on', 'true', 'enabled'].includes(
                String(rec.recommendedValue).toLowerCase()
              );

              return (
                <div
                  key={rec.settingKey}
                  className="flex flex-col justify-between rounded-xl border border-[#c8a25a]/30 bg-[#171411] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 border-b border-[#c8a25a]/15 pb-2.5">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-[#f2e8d2]">
                          {rec.displayName}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#8f8574]">
                          Perf Impact: {rec.performanceImpact} • Visual Impact: {rec.visualImpact}
                        </p>
                      </div>
                      <Badge variant={rec.isEvidenceBacked ? 'jade' : 'stone'}>
                        {rec.isEvidenceBacked ? 'Evidence Rule' : 'Heuristic Rule'}
                      </Badge>
                    </div>

                    <div className="mt-3">
                      {isToggle ? (
                        <Toggle
                          id={`setting-control-${rec.settingKey}`}
                          label={`Recommended: ${rec.recommendedValue}`}
                          checked={isChecked}
                          disabled={rec.supportedOnHardware === false || loading}
                          onChange={(nextBool) =>
                            handleSettingChange(rec.settingKey, nextBool ? 'On' : 'Off')
                          }
                        />
                      ) : (
                        <div>
                          <label
                            htmlFor={`setting-control-${rec.settingKey}`}
                            className="mb-1 block text-[11px] font-semibold text-[#cbbda2] uppercase"
                          >
                            Active Value
                          </label>
                          <select
                            id={`setting-control-${rec.settingKey}`}
                            value={rec.recommendedValue}
                            disabled={rec.supportedOnHardware === false || loading}
                            onChange={(e) => handleSettingChange(rec.settingKey, e.target.value)}
                            className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#12100e] px-2.5 py-1.5 text-xs font-medium text-[#f2e8d2] disabled:opacity-50"
                          >
                            {(rec.allowedValues || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#cbbda2]">{rec.rationale}</p>
                  </div>

                  <p className="mt-3 border-t border-[#c8a25a]/15 pt-2 text-[11px] text-[#8f8574]">
                    Confidence: {rec.confidence} • Rule: {rec.ruleVersion}
                    {rec.evidenceBenchmarkIds?.length > 0
                      ? ` • Evidence: ${rec.evidenceBenchmarkIds.join(', ')}`
                      : ' • No benchmark IDs linked'}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Standard 7-Setting Coverage Summary (from verified recommendations; never fabricated) */}
          <div className="rounded-xl border border-[#AA8950]/30 bg-[#14231B]/90 p-4 text-xs">
            <h4 className="font-display text-sm font-semibold text-[#FAF6EC]">
              Graphics Pipeline Coverage Summary
            </h4>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_GRAPHICS_CATEGORIES.map((cat) => {
                const matched = (result.recommendations || []).find((rec) =>
                  cat.match.some(
                    (token) =>
                      rec.settingKey?.toLowerCase().includes(token) ||
                      rec.displayName?.toLowerCase().includes(token.replace('_', ' '))
                  )
                );
                return (
                  <div
                    key={cat.label}
                    className="rounded-lg border border-[#AA8950]/25 bg-[#203B2B]/65 px-3 py-2"
                  >
                    <div className="text-[11px] font-semibold text-[#C9D2C4]">{cat.label}</div>
                    <div className="font-numeric mt-0.5 font-semibold text-[#F4C8D2]">
                      {matched ? matched.recommendedValue : 'Catalog rule pending'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {result.excludedUnsupportedTechnologies?.length > 0 && (
            <div className="rounded-lg border border-[#b83a2d]/35 bg-[#171411] p-3.5 text-xs">
              <h4 className="flex items-center gap-1.5 font-semibold text-[#ee8b7e]">
                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Excluded Unsupported Hardware Features</span>
              </h4>
              <ul className="mt-2 space-y-1 text-[#cbbda2]">
                {result.excludedUnsupportedTechnologies.map((item, idx) => (
                  <li key={idx}>
                    <strong>{item.feature}:</strong> {item.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.warnings?.length > 0 && (
            <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold text-[#f2e8d2]">Tuning Warnings & Caveats</h4>
                <Link to="/hardware" className="text-[11px] text-[#e0bc72] underline">
                  Update Hardware Profile →
                </Link>
              </div>
              <ul className="mt-2 space-y-1 text-[#cbbda2]">
                {result.warnings.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e0bc72]"
                      aria-hidden="true"
                    />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </RPGStatPanel>
  );
}
