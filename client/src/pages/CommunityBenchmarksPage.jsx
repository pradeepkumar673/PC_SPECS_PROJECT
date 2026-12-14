import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Flag,
  Info,
  ShieldCheck,
  ShieldOff,
  Upload,
} from 'lucide-react';
import { fetchGames } from '../api/games.js';
import { searchCpus, searchGpus, searchLaptops } from '../api/hardware.js';
import {
  fetchAdminModerationQueue,
  fetchMyBenchmarkReports,
  fetchPublicCommunityBenchmarks,
  moderateBenchmarkReport,
  submitBenchmarkReport,
} from '../api/benchmarks.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { BlossomCanopy } from '../components/botanical/BlossomCanopy.jsx';
import { BotanicalSectionDivider } from '../components/botanical/BotanicalSectionDivider.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { AuthPanel } from '../components/auth/AuthPanel.jsx';
import { useToast } from '../components/ui/toastContext.js';

const MODERATION_BADGE_VARIANT = {
  pending: 'gold',
  approved: 'jade',
  rejected: 'vermilion',
};

export function CommunityBenchmarksPage() {
  const { user, initAuth } = useAuthStore();
  const { showToast } = useToast();
  const isModeratorOrAdmin = user?.role === 'admin' || user?.role === 'moderator';

  const [activeTab, setActiveTab] = useState('feed');
  const [refreshNonce, setRefreshNonce] = useState(0);

  // Reference lists for submission form
  const [games, setGames] = useState([]);
  const [cpus, setCpus] = useState([]);
  const [gpus, setGpus] = useState([]);
  const [laptops, setLaptops] = useState([]);

  // Feed / my reports / admin queue async state
  const [publicFeed, setPublicFeed] = useState({ benchmarks: [], methodologyDisclosure: '' });
  const [feedLoaded, setFeedLoaded] = useState(false);

  const [myReports, setMyReports] = useState([]);
  const [queueFilter, setQueueFilter] = useState('pending');
  const [adminQueue, setAdminQueue] = useState({ reports: [], auditLogs: [] });
  const [moderationReasons, setModerationReasons] = useState({});
  const [moderatingId, setModeratingId] = useState(null);

  // Submission form state
  const [deviceClass, setDeviceClass] = useState('laptop');
  const [gameId, setGameId] = useState('');
  const [cpuId, setCpuId] = useState('');
  const [gpuId, setGpuId] = useState('');
  const [laptopConfigurationId, setLaptopConfigurationId] = useState('');
  const [ramGb, setRamGb] = useState('16');
  const [gpuTgpW, setGpuTgpW] = useState('');
  const [resolution, setResolution] = useState('1920x1080');
  const [preset, setPreset] = useState('High');
  const [upscaling, setUpscaling] = useState('none');
  const [frameGeneration, setFrameGeneration] = useState(false);
  const [gameVersion, setGameVersion] = useState('1.0');
  const [averageFps, setAverageFps] = useState('');
  const [low1PercentFps, setLow1PercentFps] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isOwnTestConfirmed, setIsOwnTestConfirmed] = useState(false);
  const [overlayVerified, setOverlayVerified] = useState(false);
  const [powerModeDisclosed, setPowerModeDisclosed] = useState(false);
  const [noSyntheticScaling, setNoSyntheticScaling] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Community Benchmarks & Moderation | Gaming Intelligence Platform';
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetchPublicCommunityBenchmarks().catch(() => ({
        benchmarks: [],
        methodologyDisclosure:
          'Community benchmarks vary with cooling, drivers, power mode, and game patch.',
      })),
      fetchGames({ limit: 30 }).catch(() => ({ data: [] })),
      searchCpus({ limit: 30 }).catch(() => ({ data: [] })),
      searchLaptops({ limit: 20 }).catch(() => ({ data: [] })),
    ]).then(([feedRes, gamesRes, cpusRes, laptopsRes]) => {
      if (cancelled) return;
      setPublicFeed(feedRes);
      setFeedLoaded(true);
      const gameList = gamesRes?.data || [];
      const cpuList = cpusRes?.data || [];
      setGames(gameList);
      setCpus(cpuList);
      setLaptops(laptopsRes?.data || []);
      if (gameList.length > 0 && !gameId) setGameId(gameList[0].id);
      if (cpuList.length > 0 && !cpuId) setCpuId(cpuList[0].id);
    });

    return () => {
      cancelled = true;
    };
  }, [cpuId, gameId, refreshNonce]);

  useEffect(() => {
    let cancelled = false;
    searchGpus({ deviceClass, limit: 30 })
      .then((res) => {
        if (cancelled) return;
        const list = res?.data || [];
        setGpus(list);
        if (list.length > 0) {
          setGpuId((prev) => (list.some((g) => g.id === prev) ? prev : list[0].id));
        } else {
          setGpuId('');
        }
      })
      .catch(() => {
        if (!cancelled) setGpus([]);
      });
    return () => {
      cancelled = true;
    };
  }, [deviceClass]);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;

    fetchMyBenchmarkReports()
      .then((list) => {
        if (!cancelled) setMyReports(list || []);
      })
      .catch(() => {
        if (!cancelled) setMyReports([]);
      });

    if (isModeratorOrAdmin) {
      fetchAdminModerationQueue(queueFilter)
        .then((qData) => {
          if (!cancelled) setAdminQueue(qData || { reports: [], auditLogs: [] });
        })
        .catch(() => {
          if (!cancelled) setAdminQueue({ reports: [], auditLogs: [] });
        });
    }

    return () => {
      cancelled = true;
    };
  }, [isModeratorOrAdmin, queueFilter, refreshNonce, user]);

  async function handleSubmitReport(event) {
    event.preventDefault();
    setSubmitError(null);

    if (!isOwnTestConfirmed || !overlayVerified || !powerModeDisclosed || !noSyntheticScaling) {
      setSubmitError(
        'Confirm that this result is your own direct test and complete all three checklist checks.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitBenchmarkReport({
        gameId,
        cpuId,
        gpuId,
        laptopConfigurationId: laptopConfigurationId || null,
        deviceClass,
        ramGb: Number(ramGb),
        gpuTgpW: gpuTgpW === '' ? null : Number(gpuTgpW),
        resolution,
        preset,
        upscaling,
        frameGeneration,
        gameVersion: gameVersion.trim(),
        averageFps: Number(averageFps),
        low1PercentFps: low1PercentFps === '' ? null : Number(low1PercentFps),
        proofUrl: proofUrl.trim() || null,
        notes: notes.trim(),
        isOwnTestConfirmed: true,
        checklist: {
          overlayVerified: true,
          powerModeDisclosed: true,
          noSyntheticScaling: true,
        },
      });
      showToast('Submitted to pending moderation queue.');
      setAverageFps('');
      setLow1PercentFps('');
      setProofUrl('');
      setNotes('');
      setIsOwnTestConfirmed(false);
      setOverlayVerified(false);
      setPowerModeDisclosed(false);
      setNoSyntheticScaling(false);
      setRefreshNonce((n) => n + 1);
      setActiveTab('mine');
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error?.message || err?.message || 'Failed to submit benchmark report.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleModerationAction(reportId, action) {
    const reason = (moderationReasons[reportId] || '').trim();
    if (reason.length < 3) {
      showToast('Enter a moderation reason (>= 3 characters) before moderating.');
      return;
    }
    setModeratingId(reportId);
    try {
      await moderateBenchmarkReport(reportId, { action, reason });
      showToast(`Report ${action === 'approve' ? 'approved' : 'rejected'} and audit-logged.`);
      setRefreshNonce((n) => n + 1);
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Moderation request failed.');
    } finally {
      setModeratingId(null);
    }
  }

  const publicFeedTab = (
    <div className="space-y-6">
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-[#AA8950]/35 bg-[#1A2E23] p-4 text-xs text-[#C9D2C4]"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#AA8950]" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#FAF6EC]">
            Why Community Benchmark Results Vary Between Systems
          </p>
          <p className="mt-1 leading-relaxed">
            {publicFeed.methodologyDisclosure ||
              'Real-world user measurements vary with ambient room temperature and laptop cooling, GPU driver releases, Windows power profiles, background processes, dual-channel RAM setup, and game patches. Approved reports preserve individual sample rows and are never silently merged.'}
          </p>
        </div>
      </div>

      {!feedLoaded ? (
        <Loading label="Loading approved community benchmarks…" />
      ) : publicFeed.benchmarks?.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#AA8950]/35 bg-[#14231B] p-6 text-center text-xs text-[#C9D2C4]">
          <p className="font-semibold text-[#FAF6EC]">
            Zero Approved Community Benchmarks Published Yet
          </p>
          <p className="mt-1 text-[#8F9B8A]">
            Pending submissions remain isolated from public predictions until reviewed by a
            moderator.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {publicFeed.benchmarks.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-[#AA8950]/30 bg-[#14231B] p-4 text-xs"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#AA8950]/15 pb-2">
                <div>
                  <Link
                    to={`/games/${b.game?.slug}`}
                    className="font-display text-sm font-semibold text-[#FAF6EC] hover:text-[#F4C8D2]"
                  >
                    {b.game?.title}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-[#8F9B8A]">
                    {b.gpu?.vendor} {b.gpu?.model} [{b.gpu?.deviceClass}] • {b.cpu?.model}
                  </p>
                </div>
                <Badge variant="jade">community_verified</Badge>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[#C9D2C4]">
                <span className="font-mono-spec font-semibold text-[#F4C8D2]">
                  {b.averageFps} FPS
                  {b.low1PercentFps !== null ? ` (1% low: ${b.low1PercentFps})` : ''}
                </span>
                <span>
                  {b.resolution} • {b.preset} • {b.upscaling}
                  {b.frameGeneration ? ' + FG' : ''}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-[#8F9B8A]">
                Build: {b.gameVersion || 'Disclosed in audit'} • Source: {b.source?.name}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const submitTab = !user ? (
    <AuthPanel onSuccess={() => setRefreshNonce((n) => n + 1)} />
  ) : (
    <RPGStatPanel
      title="Submit Reproducible Benchmark Report"
      tamilLabel="Benchmark Submission"
      badge={<Badge variant="gold">Enters Pending Moderation</Badge>}
    >
      <form onSubmit={handleSubmitReport} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bench-game"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Game Title *
            </label>
            <select
              id="bench-game"
              value={gameId}
              onChange={(e) => setGameId(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-device-class"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Hardware Device Class *
            </label>
            <select
              id="bench-device-class"
              value={deviceClass}
              onChange={(e) => setDeviceClass(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="laptop">Laptop Discrete GPU</option>
              <option value="desktop">Desktop GPU</option>
              <option value="integrated">Integrated Graphics</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-cpu"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Exact CPU *
            </label>
            <select
              id="bench-cpu"
              value={cpuId}
              onChange={(e) => setCpuId(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              {cpus.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.vendor} {c.model}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-gpu"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Exact GPU ({deviceClass}) *
            </label>
            <select
              id="bench-gpu"
              value={gpuId}
              onChange={(e) => setGpuId(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              {gpus.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.vendor} {g.model} [{g.deviceClass}]
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <div>
            <label
              htmlFor="bench-ram"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              System RAM (GB) *
            </label>
            <input
              id="bench-ram"
              type="number"
              min={1}
              max={512}
              required
              value={ramGb}
              onChange={(e) => setRamGb(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
          </div>

          <div>
            <label
              htmlFor="bench-tgp"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              GPU TGP (W, Optional)
            </label>
            <input
              id="bench-tgp"
              type="number"
              min={5}
              max={600}
              placeholder="Unknown"
              value={gpuTgpW}
              onChange={(e) => setGpuTgpW(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
          </div>

          <div>
            <label
              htmlFor="bench-res"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Resolution *
            </label>
            <select
              id="bench-res"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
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
              htmlFor="bench-preset"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Preset *
            </label>
            <select
              id="bench-preset"
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Ultra">Ultra</option>
              <option value="Custom">Custom</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-upscaling"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Upscaling *
            </label>
            <select
              id="bench-upscaling"
              value={upscaling}
              onChange={(e) => setUpscaling(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="none">None (Native)</option>
              <option value="dlss_quality">DLSS Quality</option>
              <option value="fsr_quality">FSR Quality</option>
              <option value="xess_quality">XeSS Quality</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-version"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Game Version *
            </label>
            <input
              id="bench-version"
              type="text"
              required
              value={gameVersion}
              onChange={(e) => setGameVersion(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
          </div>

          <div>
            <label
              htmlFor="bench-avg-fps"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Average FPS *
            </label>
            <input
              id="bench-avg-fps"
              type="number"
              step="0.1"
              min={1}
              max={1000}
              required
              value={averageFps}
              onChange={(e) => setAverageFps(e.target.value)}
              placeholder="e.g. 74.5"
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
          </div>

          <div>
            <label
              htmlFor="bench-low1-fps"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              1% Low FPS (Optional)
            </label>
            <input
              id="bench-low1-fps"
              type="number"
              step="0.1"
              min={1}
              max={1000}
              value={low1PercentFps}
              onChange={(e) => setLow1PercentFps(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="bench-laptop"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Exact Laptop SKU (Optional)
            </label>
            <select
              id="bench-laptop"
              value={laptopConfigurationId}
              onChange={(e) => setLaptopConfigurationId(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            >
              <option value="">-- Custom / Other System --</option>
              {laptops.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.exactModelCode}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bench-proof-url"
              className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
            >
              Proof Screenshot / Video URL (Optional, Untrusted)
            </label>
            <input
              id="bench-proof-url"
              type="url"
              placeholder="https://..."
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="bench-notes"
            className="mb-1 block text-xs font-semibold text-[#C9D2C4] uppercase"
          >
            Test Environment Notes (Drivers, Power Mode, Cooling)
          </label>
          <input
            id="bench-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Performance mode, AC plugged in, Driver 566.14"
            className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#C9D2C4]">
          <input
            type="checkbox"
            checked={frameGeneration}
            onChange={(e) => setFrameGeneration(e.target.checked)}
          />
          <span>Frame Generation enabled during measurement</span>
        </label>

        <fieldset className="space-y-2 rounded-lg border border-[#AA8950]/30 bg-[#14231B] p-4 text-xs text-[#C9D2C4]">
          <legend className="px-1 font-semibold text-[#F4C8D2]">
            Required Own-Test Confirmation &amp; Methodology Checklist
          </legend>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={isOwnTestConfirmed}
              onChange={(e) => setIsOwnTestConfirmed(e.target.checked)}
            />
            <span>I confirm these benchmark metrics come from my own direct hardware test.</span>
          </label>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={overlayVerified}
              onChange={(e) => setOverlayVerified(e.target.checked)}
            />
            <span>Frame rate logged via verified hardware overlay / benchmark pass.</span>
          </label>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={powerModeDisclosed}
              onChange={(e) => setPowerModeDisclosed(e.target.checked)}
            />
            <span>Power mode, cooling constraints, and driver version noted honestly.</span>
          </label>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={noSyntheticScaling}
              onChange={(e) => setNoSyntheticScaling(e.target.checked)}
            />
            <span>Values represent genuine gameplay FPS (not estimated or extrapolated).</span>
          </label>
        </fieldset>

        {submitError && <ErrorState title="Submission Validation Error" message={submitError} />}

        <div className="flex items-center justify-end">
          <SakugaButton type="submit" disabled={submitting}>
            <span className="inline-flex items-center gap-1.5">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Submitting…' : 'Submit Benchmark Report'}</span>
            </span>
          </SakugaButton>
        </div>
      </form>
    </RPGStatPanel>
  );

  const mineTab = !user ? (
    <AuthPanel onSuccess={() => setRefreshNonce((n) => n + 1)} />
  ) : (
    <RPGStatPanel
      title={`My Submitted Benchmark Reports (${myReports.length})`}
      tamilLabel="My Submissions"
      badge={<Badge variant="jade">{user.displayName}</Badge>}
    >
      {myReports.length === 0 ? (
        <p className="text-xs text-[#C9D2C4]">
          You have not submitted any community benchmark reports yet.
        </p>
      ) : (
        <div className="space-y-3">
          {myReports.map((r) => (
            <div
              key={r.id}
              className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#FAF6EC]">
                  {r.game?.title} • {r.resolution} {r.preset} ({r.averageFps} FPS)
                </span>
                <Badge variant={MODERATION_BADGE_VARIANT[r.moderationStatus] || 'stone'}>
                  {r.moderationStatus}
                </Badge>
              </div>
              <p className="mt-1 text-[#C9D2C4]">
                {r.gpu?.model} [{r.deviceClass}] • {r.ramGb} GB RAM
                {r.gpuTgpW ? ` • ${r.gpuTgpW}W TGP` : ''}
              </p>
              {r.duplicateFlag && (
                <p className="mt-1 text-[#ee8b7e]">
                  Flagged as possible duplicate during screening.
                </p>
              )}
              {r.moderationNotes && (
                <p className="mt-1 text-[11px] text-[#F4C8D2]">
                  Moderator note: {r.moderationNotes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </RPGStatPanel>
  );

  const moderationTab = !isModeratorOrAdmin ? (
    <RPGStatPanel
      title="Moderator / Admin Queue Restricted"
      tamilLabel="Moderation Queue"
      badge={<Badge variant="vermilion">RBAC Protected</Badge>}
    >
      <p className="text-xs text-[#C9D2C4]">
        Admin or moderator privileges are required to review pending community benchmark submissions
        and view moderation audit logs.
      </p>
    </RPGStatPanel>
  ) : (
    <div className="space-y-6">
      <RPGStatPanel
        title="Moderation Queue & Suspicious Flag Inspection"
        tamilLabel="Audit Trail"
        badge={<Badge variant="jade">{user.role}</Badge>}
      >
        <div className="mb-4 flex flex-wrap gap-2">
          {['pending', 'approved', 'rejected', 'all'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setQueueFilter(st)}
              className={`rounded border px-3 py-1 text-xs capitalize ${
                queueFilter === st
                  ? 'border-[#AA8950] bg-[#FAF6EC] font-semibold text-[#14231B]'
                  : 'border-[#AA8950]/30 text-[#C9D2C4]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {adminQueue.reports?.length === 0 ? (
          <p className="text-xs text-[#8F9B8A]">No reports in this moderation view.</p>
        ) : (
          <div className="space-y-4">
            {adminQueue.reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl border border-[#AA8950]/35 bg-[#14231B] p-4 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#FAF6EC]">
                      {rep.game?.title} — {rep.averageFps} FPS
                      {rep.low1PercentFps ? ` (1% low ${rep.low1PercentFps})` : ''}
                    </h3>
                    <p className="mt-0.5 text-[#C9D2C4]">
                      Submitted by {rep.user?.displayName || 'User'} • {rep.gpu?.model} [
                      {rep.deviceClass}] • {rep.resolution} {rep.preset} • Build {rep.gameVersion}
                    </p>
                  </div>
                  <Badge variant={MODERATION_BADGE_VARIANT[rep.moderationStatus] || 'stone'}>
                    {rep.moderationStatus}
                  </Badge>
                </div>

                {rep.suspiciousFlags?.length > 0 && (
                  <div className="mt-2 rounded border border-[#b83a2d]/45 bg-[#b83a2d]/10 p-2 text-[#ee8b7e]">
                    {rep.suspiciousFlags.map((f, i) => (
                      <p key={i} className="flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{f}</span>
                      </p>
                    ))}
                  </div>
                )}

                {rep.abuseReportsCount > 0 && (
                  <p className="mt-2 flex items-center gap-1 text-[#ee8b7e]">
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Abuse Flags: {rep.abuseReportsCount}</span>
                  </p>
                )}

                {rep.proofUrl && (
                  <p className="mt-2 text-[#8F9B8A]">
                    Proof URL (untrusted user input):{' '}
                    <a
                      href={rep.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#F4C8D2] underline"
                    >
                      <span>{rep.proofUrl}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </p>
                )}

                {rep.moderationStatus === 'pending' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#AA8950]/15 pt-3">
                    <input
                      type="text"
                      aria-label={`Moderation reason for ${rep.id}`}
                      placeholder="Required audit reason…"
                      value={moderationReasons[rep.id] || ''}
                      onChange={(e) =>
                        setModerationReasons((prev) => ({ ...prev, [rep.id]: e.target.value }))
                      }
                      className="flex-1 rounded border border-[#AA8950]/35 bg-[#14231B] px-2.5 py-1.5 text-xs text-[#FAF6EC]"
                    />
                    <button
                      type="button"
                      disabled={moderatingId === rep.id}
                      onClick={() => handleModerationAction(rep.id, 'approve')}
                      className="inline-flex items-center gap-1 rounded border border-[#4f8f69] bg-[#4f8f69]/20 px-3 py-1.5 font-semibold text-[#92d6ad] hover:bg-[#4f8f69]/35"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={moderatingId === rep.id}
                      onClick={() => handleModerationAction(rep.id, 'reject')}
                      className="inline-flex items-center gap-1 rounded border border-[#b83a2d] bg-[#b83a2d]/20 px-3 py-1.5 font-semibold text-[#ee8b7e] hover:bg-[#b83a2d]/35"
                    >
                      <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </RPGStatPanel>

      <RPGStatPanel
        title="Moderation Audit Trail"
        tamilLabel={TAMIL_LABELS.sections.provenance}
        badge={<Badge variant="stone">{adminQueue.auditLogs?.length || 0} Entry</Badge>}
      >
        {(adminQueue.auditLogs?.length || 0) === 0 ? (
          <p className="text-xs text-[#8F9B8A]">No moderation actions recorded yet.</p>
        ) : (
          <ul className="space-y-2 text-xs text-[#C9D2C4]">
            {(adminQueue.auditLogs || []).map((log) => (
              <li
                key={log.id}
                className="flex items-start justify-between gap-2 rounded border border-[#AA8950]/20 bg-[#14231B] p-2.5"
              >
                <div>
                  <span className="font-mono-spec font-semibold text-[#F4C8D2]">{log.jobType}</span>
                  <p className="mt-0.5 text-[11px] text-[#8F9B8A]">{log.errorSummary}</p>
                </div>
                <ClipboardCheck className="h-4 w-4 shrink-0 text-[#92d6ad]" aria-hidden="true" />
              </li>
            ))}
          </ul>
        )}
      </RPGStatPanel>
    </div>
  );

  return (
    <PageShell>
      <section className="relative overflow-hidden bg-[#14231B] pt-10 pb-12 text-[#FAF6EC]">
        <BlossomCanopy intensity="subtle" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            className="mb-3"
            items={[{ label: 'Home', to: '/' }, { label: 'Performance & Benchmarks' }]}
          />
          <p className="text-xs font-semibold tracking-widest text-[#E9A6B7] uppercase">
            Community Telemetry Contributions
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-wide text-[#FAF6EC] uppercase sm:text-4xl">
            Community Benchmarks &amp; Moderated Verification
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#C9D2C4]">
            Submit reproducible hardware test runs or inspect verified community samples. Pending
            reports never influence public estimates until verified by a moderator.
          </p>
        </div>
      </section>

      <BotanicalSectionDivider from="forest" to="parchment" withPetals />

      <section className="parchment-surface py-10 text-[#211F1B]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Tabs
            activeTabId={activeTab}
            onTabChange={setActiveTab}
            tabs={[
              {
                id: 'feed',
                label: 'Community Benchmarks',
                tamilLabel: 'Community',
                content: publicFeedTab,
              },
              {
                id: 'submit',
                label: 'Submit Report',
                tamilLabel: 'Submit',
                content: submitTab,
              },
              {
                id: 'mine',
                label: `My Submissions${user ? ` (${myReports.length})` : ''}`,
                tamilLabel: 'Catalog',
                content: mineTab,
              },
              ...(isModeratorOrAdmin
                ? [
                    {
                      id: 'moderation',
                      label: 'Moderation Queue',
                      tamilLabel: 'Admin',
                      content: moderationTab,
                    },
                  ]
                : []),
            ]}
          />

          {user && isModeratorOrAdmin && (
            <p className="mt-6 inline-flex items-center gap-1.5 rounded-lg border border-[#294C36]/30 bg-[#FAF6EC] px-3 py-1.5 text-xs font-medium text-[#203B2B]">
              <ShieldCheck className="h-4 w-4 text-[#294C36]" aria-hidden="true" />
              <span>Moderator tools active for role: {user.role}</span>
            </p>
          )}
        </div>
      </section>
    </PageShell>
  );
}
