import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Cpu, ShieldCheck } from 'lucide-react';
import { searchLaptops } from '../../api/hardware.js';
import { runCompatibilityEvaluation } from '../../api/evaluations.js';
import { useHardwareStore } from '../../store/useHardwareStore.js';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { Badge } from '../ui/Badge.jsx';
import { SakugaButton } from '../ui/SakugaButton.jsx';

export function CompatibilityLauncher({ game }) {
  const navigate = useNavigate();
  const activeHardware = useHardwareStore((s) => s.activeHardware);

  const [quickLaptops, setQuickLaptops] = useState([]);
  const [selectedQuickLaptopId, setSelectedQuickLaptopId] = useState('');

  const defaultRes =
    activeHardware?.laptopConfiguration?.displayResolution ||
    activeHardware?.customSpecsJson?.displayResolution ||
    '1920x1080';

  const [resolutionOverride, setResolutionOverride] = useState(null);
  const resolution = resolutionOverride ?? defaultRes;
  const [targetFps, setTargetFps] = useState('60');
  const [preference, setPreference] = useState('balanced');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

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

  const hasReadyHardware = Boolean(activeHardware) || Boolean(selectedQuickLaptopId);

  async function handleRunEvaluation(event) {
    event?.preventDefault();
    if (!game?.id || !hasReadyHardware || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        gameId: game.id,
        resolution,
        targetFps: Number(targetFps),
        preference,
      };

      if (activeHardware?.mode === 'exact' && activeHardware.laptopConfiguration?.id) {
        payload.laptopConfigurationId = activeHardware.laptopConfiguration.id;
      } else if (activeHardware?.customSpecsJson) {
        payload.customSpecs = activeHardware.customSpecsJson;
      } else if (selectedQuickLaptopId) {
        payload.laptopConfigurationId = selectedQuickLaptopId;
      }

      const evaluation = await runCompatibilityEvaluation(payload);
      navigate(`/evaluations/${evaluation.id}`);
    } catch (err) {
      setError(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Unable to complete compatibility evaluation.'
      );
      setSubmitting(false);
    }
  }

  return (
    <RPGStatPanel
      title="Deterministic Compatibility Check"
      tamilLabel={TAMIL_LABELS.sections.compatibility}
      badge={<Badge variant="gold">Rule Engine v1 • No Fake FPS</Badge>}
    >
      <p className="text-sm text-[#cbbda2]">
        Evaluate your exact laptop configuration or custom build against official system
        requirements for <strong>{game.title}</strong>. Official requirements verify baseline
        component readiness only and never claim expected FPS ({game.benchmarkCount ?? 0} benchmark
        record(s) currently linked).
      </p>

      <form onSubmit={handleRunEvaluation} className="mt-5 space-y-4">
        <div className="rounded-lg border border-[#c8a25a]/25 bg-[#171411] p-4">
          {activeHardware ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a25a]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#f2e8d2]">
                    Active Rig:{' '}
                    {activeHardware.name || activeHardware.laptopConfiguration?.exactModelCode}
                  </p>
                  <p className="mt-0.5 text-xs text-[#8f8574]">
                    {activeHardware.mode === 'exact' && activeHardware.laptopConfiguration
                      ? `${activeHardware.laptopConfiguration.cpu?.model} • ${activeHardware.laptopConfiguration.gpu?.model} (${activeHardware.laptopConfiguration.ramGb} GB RAM)`
                      : `Manual (${activeHardware.customSpecsJson?.deviceClass || 'laptop'}) • ${activeHardware.customSpecsJson?.cpuLabel || 'CPU unspecified'} • ${activeHardware.customSpecsJson?.ramGb} GB RAM`}
                  </p>
                </div>
              </div>
              <Link
                to="/hardware"
                className="text-xs font-semibold text-[#e0bc72] underline hover:text-[#f2e8d2]"
              >
                Change in Hardware Studio
              </Link>
            </div>
          ) : quickLaptops.length > 0 ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="eval-quick-laptop"
                  className="text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
                >
                  Select Catalog Laptop SKU (or configure custom rig in Studio)
                </label>
                <Link
                  to="/hardware"
                  className="text-xs font-semibold text-[#e0bc72] underline hover:text-[#f2e8d2]"
                >
                  Open Hardware Studio →
                </Link>
              </div>
              <select
                id="eval-quick-laptop"
                value={selectedQuickLaptopId}
                onChange={(e) => setSelectedQuickLaptopId(e.target.value)}
                className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#12100e] px-3 py-2 text-sm text-[#f2e8d2]"
              >
                {quickLaptops.map((cfg) => (
                  <option key={cfg.id} value={cfg.id}>
                    {cfg.exactModelCode} — {cfg.cpu?.model} • {cfg.gpu?.model} ({cfg.ramGb} GB RAM
                    {cfg.gpuTgpW ? `, ${cfg.gpuTgpW}W TGP` : ', TGP unknown'})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#cbbda2]">
                No hardware rig selected yet. Pick an exact laptop SKU or configure your build in
                the Hardware Studio first.
              </p>
              <Link
                to="/hardware"
                className="inline-flex items-center rounded-lg border border-[#c8a25a] bg-[#f2e8d2] px-3 py-1.5 text-xs font-bold tracking-wide text-[#171411] uppercase hover:bg-[#e0bc72]"
              >
                Open Hardware Studio →
              </Link>
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="eval-resolution"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
            >
              Target Resolution Context
            </label>
            <select
              id="eval-resolution"
              value={resolution}
              onChange={(e) => setResolutionOverride(e.target.value)}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            >
              <option value="1920x1080">1920x1080 (FHD Baseline)</option>
              <option value="1920x1200">1920x1200 (WUXGA)</option>
              <option value="2560x1440">2560x1440 (QHD 1.78x Load)</option>
              <option value="2560x1600">2560x1600 (WQXGA 1.98x Load)</option>
              <option value="3840x2160">3840x2160 (4K 4.0x Load)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="eval-target-fps"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
            >
              Target FPS Preference
            </label>
            <select
              id="eval-target-fps"
              value={targetFps}
              onChange={(e) => setTargetFps(e.target.value)}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            >
              <option value="30">30 FPS (Context Only)</option>
              <option value="60">60 FPS (Context Only)</option>
              <option value="90">90 FPS (Context Only)</option>
              <option value="120">120 FPS (Context Only)</option>
              <option value="144">144 FPS (Context Only)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="eval-preference"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
            >
              Tuning Preference
            </label>
            <select
              id="eval-preference"
              value={preference}
              onChange={(e) => setPreference(e.target.value)}
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] px-3 py-2 text-sm text-[#f2e8d2]"
            >
              <option value="balanced">Balanced</option>
              <option value="performance">Performance Priority</option>
              <option value="quality">Visual Quality Priority</option>
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#b83a2d]/50 bg-[#b83a2d]/10 p-3 text-xs text-[#ee8b7e]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="inline-flex items-center gap-1.5 text-xs text-[#8f8574]">
            <ShieldCheck className="h-4 w-4 text-[#c8a25a]" aria-hidden="true" />
            <span>Result is saved with rule version and requirement source provenance.</span>
          </p>

          <SakugaButton type="submit" disabled={!hasReadyHardware || submitting}>
            {submitting ? 'Evaluating…' : 'Run Compatibility Check'}
          </SakugaButton>
        </div>
      </form>
    </RPGStatPanel>
  );
}
