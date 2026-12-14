import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Flag,
  HelpCircle,
  Info,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { fetchCompatibilityEvaluation } from '../api/evaluations.js';
import { TAMIL_LABELS } from '../theme/tamilCopy.js';
import { PageShell } from '../components/layout/PageShell.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Breadcrumbs } from '../components/ui/Breadcrumbs.jsx';
import { Button, IconButton } from '../components/ui/Button.jsx';
import { Textarea } from '../components/ui/Input.jsx';
import { Select } from '../components/ui/Select.jsx';
import { RPGStatPanel } from '../components/ui/RPGStatPanel.jsx';
import { Loading } from '../components/ui/Loading.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { SakugaButton } from '../components/ui/SakugaButton.jsx';
import { SakugaCopy } from '../components/ui/SakugaComponents.jsx';

const CATEGORY_VARIANTS = {
  meets_recommended: 'jade',
  minimum_level: 'gold',
  below_minimum: 'vermilion',
  insufficient_data: 'stone',
};

const CHECK_STATUS_META = {
  meets_recommended: { label: 'Meets Recommended', variant: 'jade', Icon: CheckCircle2 },
  meets_minimum: { label: 'Meets Minimum', variant: 'gold', Icon: CheckCircle2 },
  below_minimum: { label: 'Below Minimum', variant: 'vermilion', Icon: XCircle },
  unknown: { label: 'Unknown / Needs Review', variant: 'stone', Icon: HelpCircle },
};

const COMPONENT_LABELS = [
  { key: 'cpu', label: 'Processor (CPU)' },
  { key: 'gpu', label: 'Graphics (GPU)' },
  { key: 'ram', label: 'System Memory (RAM)' },
  { key: 'vram', label: 'Dedicated VRAM' },
  { key: 'storage', label: 'Storage Space' },
];

export function CompatibilityResultPage() {
  const { id } = useParams();
  const [reloadNonce, setReloadNonce] = useState(0);
  const [state, setState] = useState({
    resolvedKey: null,
    evaluation: null,
    error: null,
  });

  // Report / correction dialog state
  const [reportOpen, setReportOpen] = useState(false);
  const [issueType, setIssueType] = useState('cpu_gpu_equivalence');
  const [issueNotes, setIssueNotes] = useState('');
  const [reportCopied, setReportCopied] = useState(false);

  const requestKey = `${id}|${reloadNonce}`;

  useEffect(() => {
    let cancelled = false;

    fetchCompatibilityEvaluation(id)
      .then((data) => {
        if (cancelled) return;
        document.title = `${data.compatibilityCategory} — ${data.game?.title || 'Compatibility'} | Gaming Intelligence Platform`;
        setState({ resolvedKey: requestKey, evaluation: data, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        document.title = 'Compatibility Evaluation — Gaming Intelligence Platform';
        setState({
          resolvedKey: requestKey,
          evaluation: null,
          error:
            err?.response?.data?.error?.message ||
            err?.message ||
            'Unable to load compatibility evaluation.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id, requestKey]);

  useEffect(() => {
    if (!reportOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setReportOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reportOpen]);

  const handleRetry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const loading = state.resolvedKey !== requestKey;
  const { evaluation, error } = state;

  async function handleCopyCorrectionReport(event) {
    event.preventDefault();
    if (!evaluation) return;

    const payload = {
      evaluationId: evaluation.id,
      ruleVersion: evaluation.ruleVersion,
      gameId: evaluation.gameId,
      gameSlug: evaluation.game?.slug || null,
      issueCategory: issueType,
      notes: issueNotes.trim(),
      hardwareSummary: evaluation.inputSnapshot?.hardware || null,
      requirementIds: (evaluation.evidenceReferences || []).map((r) => r.requirementId),
      submittedAt: new Date().toISOString(),
    };

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      }
      setReportCopied(true);
    } catch {
      setReportCopied(true);
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                { label: 'Games', to: '/games' },
                ...(evaluation?.game?.slug
                  ? [{ label: evaluation.game.title, to: `/games/${evaluation.game.slug}` }]
                  : []),
                { label: 'Compatibility Result' },
              ]}
            />
            {evaluation?.game?.slug ? (
              <Link
                to={`/games/${evaluation.game.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#F4C8D2] uppercase hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to {evaluation.game.title}</span>
              </Link>
            ) : (
              <Link
                to="/games"
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#F4C8D2] uppercase hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Game Library</span>
              </Link>
            )}
          </div>

          <Link
            to="/hardware"
            className="text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase hover:text-[#F4C8D2]"
          >
            Hardware Studio →
          </Link>
        </div>

        {loading && (
          <Loading
            label="Loading deterministic compatibility evaluation & provenance…"
            tamilLabel={TAMIL_LABELS.sections.analysisRunning}
            showAsciiRain
          />
        )}

        {!loading && error && (
          <ErrorState
            title="Unable to Load Evaluation Result"
            message={error}
            onRetry={handleRetry}
          />
        )}

        {!loading && !error && evaluation && (
          <div className="space-y-8">
            <RPGStatPanel
              title={`${evaluation.compatibilityCategory} — ${evaluation.game?.title || 'Game Evaluation'}`}
              tamilLabel={TAMIL_LABELS.sections.compatibility}
              badge={
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={CATEGORY_VARIANTS[evaluation.compatibilityKey] || 'stone'}>
                    {evaluation.compatibilityCategory}
                  </Badge>
                  <Badge variant="outline">Confidence: {evaluation.confidence}</Badge>
                </div>
              }
            >
              <div className="grid gap-4 text-xs text-[#C9D2C4] sm:grid-cols-4">
                <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
                  <span className="block text-[11px] text-[#8F9B8A] uppercase">Hardware Rig</span>
                  <span className="mt-1 block font-semibold text-[#FAF6EC]">
                    {evaluation.inputSnapshot?.hardware?.exactModelCode ||
                      evaluation.inputSnapshot?.hardware?.gpu?.label ||
                      'Manual Configuration'}
                  </span>
                </div>
                <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
                  <span className="block text-[11px] text-[#8F9B8A] uppercase">
                    Evaluation Context
                  </span>
                  <span className="font-mono-spec mt-1 block font-semibold text-[#FAF6EC]">
                    {evaluation.resolution} • Target {evaluation.targetFps} FPS
                  </span>
                </div>
                <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
                  <span className="block text-[11px] text-[#8F9B8A] uppercase">
                    Expected FPS Status
                  </span>
                  <span className="mt-1 block font-semibold text-[#F4C8D2]">
                    Unavailable (Req Check Only)
                  </span>
                </div>
                <div className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3">
                  <span className="block text-[11px] text-[#8F9B8A] uppercase">Rule Version</span>
                  <span className="font-mono-spec mt-1 block font-semibold text-[#FAF6EC]">
                    {evaluation.ruleVersion}
                  </span>
                </div>
              </div>

              <div
                role="note"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#F4C8D2]/40 bg-[#203B2B] p-3.5 text-xs text-[#FAF6EC]"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F4C8D2]" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    {evaluation.fpsEstimate?.caveat ||
                      'Official minimum/recommended requirements do not establish expected FPS.'}
                  </p>
                  <p className="mt-1 text-[#C9D2C4]">{evaluation.context?.resolutionLoadNote}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#AA8950]/20 pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-[11px] text-[#8F9B8A]">
                    Evaluated at:{' '}
                    {evaluation.evaluatedAt || evaluation.createdAt
                      ? new Date(evaluation.evaluatedAt || evaluation.createdAt).toISOString()
                      : 'Unknown'}{' '}
                    • Method: {evaluation.method}
                  </p>
                  <div className="max-w-full overflow-x-auto">
                    <SakugaCopy value={evaluation.id} />
                  </div>
                </div>

                <SakugaButton
                  variant="secondary"
                  onClick={() => {
                    setReportCopied(false);
                    setReportOpen(true);
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Report Data / Request Correction</span>
                  </span>
                </SakugaButton>
              </div>
            </RPGStatPanel>

            <section aria-labelledby="component-verdicts-heading">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2
                  id="component-verdicts-heading"
                  className="font-display text-lg font-semibold text-[#FAF6EC]"
                >
                  Component-by-Component Verdicts
                </h2>
                <span className="text-xs font-semibold tracking-wider text-[#AA8950] uppercase">
                  Component Breakdown
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {COMPONENT_LABELS.map(({ key, label }) => {
                  const check = evaluation.checks?.[key];
                  if (!check) return null;
                  const meta = CHECK_STATUS_META[check.status] || CHECK_STATUS_META.unknown;
                  const StatusIcon = meta.Icon;

                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-[#AA8950]/30 bg-[#1A2E23] p-4"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-[#AA8950]/20 pb-2.5">
                        <div className="flex items-center gap-2">
                          <StatusIcon className="h-4 w-4 text-[#AA8950]" aria-hidden="true" />
                          <h3 className="font-display text-sm font-semibold text-[#FAF6EC]">
                            {label}
                          </h3>
                        </div>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </div>

                      <dl className="mt-3 space-y-1.5 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#8F9B8A]">Your Hardware:</dt>
                          <dd className="text-right font-medium text-[#FAF6EC]">
                            {check.actual || 'Not provided / Unknown'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#8F9B8A]">Required Minimum:</dt>
                          <dd className="text-right text-[#C9D2C4]">
                            {check.requiredMinimum || 'Not disclosed'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#8F9B8A]">Required Recommended:</dt>
                          <dd className="text-right text-[#C9D2C4]">
                            {check.requiredRecommended || 'Not disclosed'}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-3 text-xs leading-relaxed text-[#C9D2C4]">{check.reason}</p>
                      {check.deviceClassNote && (
                        <p className="mt-1.5 text-[11px] text-[#8F9B8A]">{check.deviceClassNote}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <RPGStatPanel
                title="Missing Data & Evaluation Caveats"
                tamilLabel="Warnings & Limits"
                badge={
                  <Badge variant="vermilion">
                    {evaluation.missingDataWarnings?.length || 0} Warning(s)
                  </Badge>
                }
              >
                {evaluation.missingDataWarnings?.length > 0 ? (
                  <ul className="space-y-2 text-xs text-[#C9D2C4]">
                    {evaluation.missingDataWarnings.map((warn, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F4C8D2]"
                          aria-hidden="true"
                        />
                        <span>{warn}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#92d6ad]">No missing hardware warnings raised.</p>
                )}

                {evaluation.limitations?.length > 0 && (
                  <div className="mt-4 border-t border-[#AA8950]/20 pt-3">
                    <h3 className="text-xs font-semibold tracking-wide text-[#FAF6EC] uppercase">
                      Rule Limitations
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-[11px] text-[#8F9B8A]">
                      {evaluation.limitations.map((lim, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{lim}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </RPGStatPanel>

              <RPGStatPanel
                title="Requirement Evidence & Provenance"
                tamilLabel={TAMIL_LABELS.sections.provenance}
                badge={
                  <Badge variant="stone">
                    {evaluation.evidenceReferences?.length || 0} Record(s)
                  </Badge>
                }
              >
                {evaluation.evidenceReferences?.length > 0 ? (
                  <div className="space-y-3">
                    {evaluation.evidenceReferences.map((refItem) => (
                      <div
                        key={refItem.requirementId}
                        className="rounded-lg border border-[#AA8950]/25 bg-[#14231B] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#FAF6EC] capitalize">
                            {refItem.requirementType} Requirement
                          </span>
                          <span className="text-[11px] text-[#8F9B8A]">
                            Retrieved{' '}
                            {refItem.retrievedAt
                              ? new Date(refItem.retrievedAt).toISOString().slice(0, 10)
                              : 'Unknown'}
                          </span>
                        </div>
                        <p className="mt-1 text-[#C9D2C4]">
                          CPU: {refItem.cpuText} • GPU: {refItem.gpuText}
                        </p>
                        {refItem.source && (
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#AA8950]/15 pt-2 text-[11px] text-[#8F9B8A]">
                            <span>Source: {refItem.source.name}</span>
                            {refItem.source.url && (
                              <a
                                href={refItem.source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#F4C8D2] underline"
                              >
                                <span>Inspect Source</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#C9D2C4]">
                    No requirement rows exist in the catalog yet for this title.
                  </p>
                )}
              </RPGStatPanel>
            </div>
          </div>
        )}

        {reportOpen && evaluation && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-dialog-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          >
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#AA8950]/55 bg-[#14231B] p-5 text-[#FAF6EC] shadow-2xl sm:p-6">
              <div className="flex items-start justify-between gap-3 border-b border-[#AA8950]/25 pb-3">
                <div>
                  <h2 id="report-dialog-title" className="font-display text-lg font-semibold">
                    Report Data Issue / Suggest Correction
                  </h2>
                  <p className="mt-0.5 text-xs text-[#C9D2C4]">
                    Generate a reproducible provenance correction bundle or adjust your manual rig.
                  </p>
                </div>
                <IconButton
                  icon={X}
                  label="Close correction dialog"
                  variant="outline"
                  size="sm"
                  onClick={() => setReportOpen(false)}
                />
              </div>

              <form onSubmit={handleCopyCorrectionReport} className="mt-4 space-y-4">
                <Select
                  id="correction-issue-type"
                  label="Issue Category"
                  value={issueType}
                  onChange={setIssueType}
                  options={[
                    { value: 'cpu_gpu_equivalence', label: 'Unknown CPU / GPU equivalence' },
                    {
                      value: 'outdated_requirements',
                      label: 'Outdated official game requirements',
                    },
                    {
                      value: 'wrong_laptop_sku_specs',
                      label: 'Incorrect laptop TGP / RAM / VRAM',
                    },
                    { value: 'broken_source_link', label: 'Broken or inaccurate source link' },
                  ]}
                />

                <Textarea
                  id="correction-notes"
                  label="Verified Source URL or Hardware Details"
                  rows={3}
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  placeholder="Provide vendor spec URL or exact laptop SKU configuration notes…"
                />

                {reportCopied && (
                  <Alert variant="success">
                    <span className="inline-flex items-center gap-1.5">
                      <ClipboardCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        Correction report payload prepared and copied (Evaluation ID:{' '}
                        {evaluation.id}).
                      </span>
                    </span>
                  </Alert>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Link
                    to="/hardware"
                    className="text-xs font-semibold text-[#F4C8D2] underline hover:text-[#FAF6EC]"
                  >
                    Edit Hardware Specs Manually →
                  </Link>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setReportOpen(false)}>
                      Close
                    </Button>
                    <Button type="submit" variant="secondary" size="sm">
                      Generate Correction Bundle
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
