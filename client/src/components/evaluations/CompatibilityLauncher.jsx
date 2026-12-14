import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Cpu, ShieldCheck } from 'lucide-react';
import { searchLaptops } from '../../api/hardware.js';
import { runCompatibilityEvaluation } from '../../api/evaluations.js';
import { useHardwareStore } from '../../store/useHardwareStore.js';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Select } from '../ui/Select.jsx';
import { SakugaButton } from '../ui/SakugaButton.jsx';
import { CompatibilityBadge } from '../ui/TelemetryPrimitives.jsx';

const RESOLUTION_OPTIONS = [
  { value: '1920x1080', label: '1920x1080 (FHD Baseline)' },
  { value: '1920x1200', label: '1920x1200 (WUXGA)' },
  { value: '2560x1440', label: '2560x1440 (QHD 1.78x Load)' },
  { value: '2560x1600', label: '2560x1600 (WQXGA 1.98x Load)' },
  { value: '3840x2160', label: '3840x2160 (4K 4.0x Load)' },
];

const FPS_OPTIONS = [
  { value: '30', label: '30 FPS (Context Only)' },
  { value: '60', label: '60 FPS (Context Only)' },
  { value: '90', label: '90 FPS (Context Only)' },
  { value: '120', label: '120 FPS (Context Only)' },
  { value: '144', label: '144 FPS (Context Only)' },
];

const PREFERENCE_OPTIONS = [
  { value: 'balanced', label: 'Balanced (Medium–High)' },
  { value: 'performance', label: 'Performance Priority (Low–Medium)' },
  { value: 'quality', label: 'Visual Quality Priority (High–Ultra)' },
];

const EVIDENCE_DISTINCTIONS = [
  {
    title: 'Official Minimum Requirements',
    note: 'Vendor entry baseline to boot and play. Never defines expected FPS.',
    variant: 'stone',
  },
  {
    title: 'Official Recommended Requirements',
    note: 'Vendor target baseline for standard quality, distinct from measured benchmarks.',
    variant: 'gold',
  },
  {
    title: 'Community Benchmark Measurements',
    note: 'Audited player telemetry pinned to exact GPU class, resolution, and preset.',
    variant: 'moss',
  },
  {
    title: 'Estimated Performance',
    note: 'Transparent same-GPU interpolation or calibrated model only when benchmarks exist.',
    variant: 'blossom',
  },
];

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
  const presetLabel =
    preference === 'performance'
      ? 'Low–Medium'
      : preference === 'quality'
        ? 'High–Ultra'
        : 'Balanced';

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
      title="CAN YOUR MACHINE RUN THIS WORLD?"
      tamilLabel="Deterministic Compatibility Check • Provenance Readiness"
      badge={<Badge variant="gold">Rule Engine v1 • No Fake FPS</Badge>}
    >
      {/* Pre-Run Analysis Telemetry Summary Strip */}
      <div className="grid gap-3 rounded-xl border border-[#AA8950]/30 bg-[#14231B]/85 p-4 text-xs sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <span className="block text-[10px] tracking-wider text-[#8F9B8A] uppercase">
            Compatibility Status
          </span>
          <div className="mt-1">
            <CompatibilityBadge
              status={hasReadyHardware ? 'playable' : 'unknown'}
              label={hasReadyHardware ? 'Ready to Evaluate' : 'Hardware Required'}
            />
          </div>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-[#8F9B8A] uppercase">
            Estimated FPS Range
          </span>
          <span className="font-numeric mt-1 block font-semibold text-[#FAF6EC]">
            {(game.benchmarkCount ?? 0) > 0 ? 'Run FPS Panel Below' : 'Unavailable (0 benchmarks)'}
          </span>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-[#8F9B8A] uppercase">
            Selected Resolution
          </span>
          <span className="font-numeric mt-1 block font-semibold text-[#F4C8D2]">{resolution}</span>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-[#8F9B8A] uppercase">
            Graphics Preset
          </span>
          <span className="mt-1 block font-semibold text-[#FAF6EC]">{presetLabel}</span>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-[#8F9B8A] uppercase">
            Confidence &amp; Samples
          </span>
          <span className="font-numeric mt-1 block font-semibold text-[#AA8950]">
            {(game.benchmarkCount ?? 0) > 0
              ? `Active (${game.benchmarkCount} record)`
              : 'None (0 samples)'}
          </span>
        </div>
        <div>
          <span className="block text-[10px] tracking-wider text-[#8F9B8A] uppercase">
            Data Source
          </span>
          <span className="mt-1 block truncate font-medium text-[#C9D2C4]">
            {game.source?.name || 'Internal Catalog'}
          </span>
        </div>
      </div>

      {/* Explicit 4-way Distinction Banner */}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {EVIDENCE_DISTINCTIONS.map((item) => (
          <div
            key={item.title}
            className="rounded-lg border border-[#AA8950]/25 bg-[#14231B]/65 p-3 text-xs"
          >
            <Badge variant={item.variant}>{item.title}</Badge>
            <p className="mt-2 leading-relaxed text-[#C9D2C4]">{item.note}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleRunEvaluation} className="mt-5 space-y-4">
        <div className="rounded-lg border border-[#AA8950]/30 bg-[#14231B]/90 p-4">
          {activeHardware ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[#AA8950]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#FAF6EC]">
                    Active Rig:{' '}
                    {activeHardware.name || activeHardware.laptopConfiguration?.exactModelCode}
                  </p>
                  <p className="mt-0.5 text-xs text-[#8F9B8A]">
                    {activeHardware.mode === 'exact' && activeHardware.laptopConfiguration
                      ? `${activeHardware.laptopConfiguration.cpu?.model} • ${activeHardware.laptopConfiguration.gpu?.model} (${activeHardware.laptopConfiguration.ramGb} GB RAM)`
                      : `Manual (${activeHardware.customSpecsJson?.deviceClass || 'laptop'}) • ${activeHardware.customSpecsJson?.cpuLabel || 'CPU unspecified'} • ${activeHardware.customSpecsJson?.ramGb} GB RAM`}
                  </p>
                </div>
              </div>
              <Link
                to="/hardware"
                className="text-xs font-semibold text-[#F4C8D2] underline hover:text-[#FAF6EC]"
              >
                Change in Hardware Studio
              </Link>
            </div>
          ) : quickLaptops.length > 0 ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase">
                  Quick Catalog Laptop SKU Selection
                </span>
                <Link
                  to="/hardware"
                  className="text-xs font-semibold text-[#F4C8D2] underline hover:text-[#FAF6EC]"
                >
                  Open Hardware Studio →
                </Link>
              </div>
              <Select
                id="eval-quick-laptop"
                label="Select Catalog Laptop SKU (or configure custom rig in Studio)"
                value={selectedQuickLaptopId}
                onChange={setSelectedQuickLaptopId}
                options={quickLaptops.map((cfg) => ({
                  value: cfg.id,
                  label: `${cfg.exactModelCode} — ${cfg.cpu?.model} • ${cfg.gpu?.model} (${cfg.ramGb} GB RAM${
                    cfg.gpuTgpW ? `, ${cfg.gpuTgpW}W TGP` : ', TGP unknown'
                  })`,
                }))}
              />
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#C9D2C4]">
                No hardware rig selected yet. Pick a machine above or configure your build in the
                Hardware Studio first.
              </p>
              <Link
                to="/hardware"
                className="inline-flex items-center rounded-md border border-[#AA8950] bg-[#F1E8D2] px-3 py-1.5 text-xs font-bold tracking-wide text-[#211F1B] uppercase hover:bg-[#FAF6EC]"
              >
                Open Hardware Studio →
              </Link>
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            id="eval-resolution"
            label="Target Resolution Context"
            value={resolution}
            onChange={setResolutionOverride}
            options={RESOLUTION_OPTIONS}
          />
          <Select
            id="eval-target-fps"
            label="Target FPS Preference"
            value={targetFps}
            onChange={setTargetFps}
            options={FPS_OPTIONS}
          />
          <Select
            id="eval-preference"
            label="Tuning Preference"
            value={preference}
            onChange={setPreference}
            options={PREFERENCE_OPTIONS}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#A94C36]/60 bg-[#A94C36]/15 p-3 text-xs text-[#e89888]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="inline-flex items-center gap-1.5 text-xs text-[#8F9B8A]">
            <ShieldCheck className="h-4 w-4 text-[#AA8950]" aria-hidden="true" />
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
