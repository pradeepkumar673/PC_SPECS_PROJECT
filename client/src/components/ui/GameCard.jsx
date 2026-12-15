import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Cpu,
  Gamepad2,
  Gauge,
  Monitor,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfidentialFolder } from '../confidential-folder.jsx';
import { Badge } from './Badge.jsx';
import { Button } from './Button.jsx';

function pickRequirement(requirementsSummary = [], preferredType) {
  if (!Array.isArray(requirementsSummary) || requirementsSummary.length === 0) return null;
  if (preferredType) {
    const exact = requirementsSummary.find((r) => r.requirementType === preferredType);
    if (exact) return exact;
  }
  return (
    requirementsSummary.find((r) => r.requirementType === 'recommended') || requirementsSummary[0]
  );
}

function formatRequirementBlock(req, emptyLabel) {
  if (!req) return emptyLabel;
  const parts = [
    req.cpuText || 'CPU N/A',
    req.gpuText || 'GPU N/A',
    req.ramGb ? `${req.ramGb} GB RAM` : null,
    req.storageGb ? `${req.storageGb} GB Storage` : null,
  ].filter(Boolean);
  return parts.join(' • ');
}

function deriveCompatibilityLabel({
  evaluationBadge,
  activeHardware,
  minReq,
  recReq,
  hasRequirements,
}) {
  if (evaluationBadge) return evaluationBadge;
  if (!hasRequirements) return 'Specs pending';
  if (activeHardware?.ramGb) {
    const recRam = recReq?.ramGb;
    const minRam = minReq?.ramGb;
    if (recRam && activeHardware.ramGb >= recRam) return 'RAM meets recommended';
    if (minRam && activeHardware.ramGb >= minRam) return 'RAM meets minimum';
    if (minRam && activeHardware.ramGb < minRam) return 'Below RAM minimum';
  }
  return 'Specs recorded';
}

/**
 * Collectible Game Archive Card built on @uselayouts/confidential-folder.
 * Preserves the native multi-phase pull/flip interaction triggered either directly
 * or via the visible "CLICK FOR MORE DETAILS" button below card metadata.
 */
export function GameCard({
  title,
  slug,
  coverUrl,
  developer,
  publisher,
  releaseDate,
  description,
  genres = [],
  hasRequirements = false,
  requirementsSummary = [],
  verifiedBenchmarks = [],
  benchmarkCount = 0,
  verificationStatus = 'unverified',
  evaluationBadge = null,
  activeHardware = null,
  surface = 'light',
  actionTo,
  actionLabel = 'Inspect Specs',
}) {
  const [brokenCoverUrl, setBrokenCoverUrl] = useState(null);
  const [folderOpen, setFolderOpen] = useState(false);

  const targetUrl = actionTo || `/games/${slug}`;
  const showImage = Boolean(coverUrl) && brokenCoverUrl !== coverUrl;
  const isLight = surface === 'light';

  const parsedDate = releaseDate ? new Date(releaseDate) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
  const releaseYear = validDate ? String(validDate.getUTCFullYear()) : 'Year TBD';
  const formattedReleaseDate = validDate ? validDate.toISOString().slice(0, 10) : 'Not disclosed';

  const minReq = pickRequirement(requirementsSummary, 'minimum');
  const recReq = pickRequirement(requirementsSummary, 'recommended');
  const primaryReq = recReq || minReq;
  const leadBenchmark =
    Array.isArray(verifiedBenchmarks) && verifiedBenchmarks.length > 0
      ? verifiedBenchmarks[0]
      : null;

  const compatibilityStatus = deriveCompatibilityLabel({
    evaluationBadge,
    activeHardware,
    minReq,
    recReq,
    hasRequirements,
  });

  const coverNode = (
    <div className="flex h-full w-full flex-col justify-between border border-[#AA8950]/55 bg-[#14231B] text-[#FAF6EC]">
      {/* Large game poster frame */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-[#AA8950]/40 bg-[#0F1B14]">
        {showImage ? (
          <img
            src={coverUrl}
            alt={`${title} cover artwork`}
            loading="lazy"
            decoding="async"
            onError={() => setBrokenCoverUrl(coverUrl)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#1C3325] px-4 text-center">
            <Gamepad2 className="h-7 w-7 text-[#E9A6B7]/80" aria-hidden="true" />
            <span className="font-display text-[11px] tracking-widest text-[#C9D2C4] uppercase">
              Artwork Unavailable
            </span>
          </div>
        )}

        <div className="absolute top-2 right-2 flex flex-wrap gap-1">
          {verificationStatus === 'sample' && <Badge variant="stone">Dev Sample</Badge>}
          {evaluationBadge && <Badge variant="moss">{evaluationBadge}</Badge>}
        </div>
        <span className="font-numeric absolute bottom-2 left-2 rounded-sm border border-[#AA8950]/65 bg-[#14231B]/90 px-2 py-0.5 text-[10px] font-semibold text-[#F1E8D2]">
          {releaseYear}
        </span>
      </div>

      {/* Closed-state structured telemetry */}
      <div className="flex flex-1 flex-col justify-between p-3.5 pr-6">
        <div>
          <h3 className="font-display line-clamp-1 text-base leading-snug font-bold text-[#FAF6EC]">
            {title}
          </h3>
          {genres.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {genres.slice(0, 3).map((genre) => (
                <Badge key={genre} variant="parchment">
                  {genre}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <dl className="mt-2.5 space-y-1 border-t border-[#AA8950]/25 pt-2 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex shrink-0 items-center gap-1 text-[#AA8950]">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>Status</span>
            </dt>
            <dd className="truncate font-medium text-[#F4C8D2]">{compatibilityStatus}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex shrink-0 items-center gap-1 text-[#AA8950]">
              <Cpu className="h-3 w-3" aria-hidden="true" />
              <span>CPU</span>
            </dt>
            <dd className="truncate text-right text-[#FAF6EC]">
              {primaryReq?.cpuText || 'Not disclosed'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex shrink-0 items-center gap-1 text-[#AA8950]">
              <Monitor className="h-3 w-3" aria-hidden="true" />
              <span>GPU</span>
            </dt>
            <dd className="truncate text-right text-[#FAF6EC]">
              {primaryReq?.gpuText || 'Not disclosed'}
            </dd>
          </div>
          {(leadBenchmark || benchmarkCount > 0) && (
            <div className="flex items-center justify-between gap-2">
              <dt className="inline-flex shrink-0 items-center gap-1 text-[#AA8950]">
                <Gauge className="h-3 w-3" aria-hidden="true" />
                <span>Est. FPS</span>
              </dt>
              <dd className="font-numeric truncate text-right font-semibold text-[#cfe0c0]">
                {leadBenchmark
                  ? `${leadBenchmark.averageFps} FPS (${leadBenchmark.resolution})`
                  : `${benchmarkCount} verified run(s)`}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );

  const letterFrontNode = (
    <div className="flex h-full flex-col justify-between border border-[#AA8950]/45 bg-[#FAF6EC] p-4 text-[10px] text-[#5A5244]">
      <div>
        <p className="font-mono-spec tracking-widest text-[#A94C36] uppercase">Archive Dossier</p>
        <p className="font-display mt-2 text-sm font-bold text-[#14231B]">Dossier Sheet</p>
        <p className="mt-1 text-[11px] leading-snug">
          Pulling verified specifications &amp; provenance log for catalog entry{' '}
          <span className="font-mono-spec">{slug}</span>.
        </p>
      </div>
      <div className="font-numeric border-t border-[#AA8950]/30 pt-2 text-[10px] uppercase">
        Release: {releaseYear}
      </div>
    </div>
  );

  const letterBackNode = folderOpen ? (
    <div className="flex h-full flex-col overflow-y-auto border border-[#AA8950]/55 bg-[#FAF6EC] p-3.5 text-[11px] text-[#211F1B]">
      <div className="flex items-start justify-between gap-2 border-b border-[#AA8950]/35 pb-2">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold tracking-widest text-[#A94C36] uppercase">
            Open Archive Record
          </p>
          <h4 className="font-display truncate text-sm font-bold text-[#14231B]">
            Dossier: {title}
          </h4>
        </div>
        <span className="font-numeric shrink-0 text-[10px] text-[#5A5244]">
          {formattedReleaseDate}
        </span>
      </div>

      <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
        <div>
          <dt className="text-[#5A5244] uppercase">Developer</dt>
          <dd className="truncate font-semibold">{developer || 'Not disclosed'}</dd>
        </div>
        <div>
          <dt className="text-[#5A5244] uppercase">Publisher</dt>
          <dd className="truncate font-semibold">{publisher || 'Not disclosed'}</dd>
        </div>
      </dl>

      <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-[#4f4638]">
        {description || 'Official store description not synced yet; verified specs shown below.'}
      </p>

      <div className="mt-2 space-y-1.5 border-t border-[#AA8950]/25 pt-2 text-[10px]">
        <div>
          <span className="font-semibold text-[#203B2B] uppercase">Minimum: </span>
          <span>{formatRequirementBlock(minReq, 'Minimum specs not disclosed')}</span>
        </div>
        <div>
          <span className="font-semibold text-[#203B2B] uppercase">Recommended: </span>
          <span>{formatRequirementBlock(recReq, 'Recommended specs not disclosed')}</span>
        </div>
        <div>
          <span className="font-semibold text-[#203B2B] uppercase">Benchmarks: </span>
          <span>
            {leadBenchmark
              ? `${leadBenchmark.averageFps} FPS avg (${leadBenchmark.resolution} ${leadBenchmark.preset}${
                  leadBenchmark.gpuModel ? ` on ${leadBenchmark.gpuModel}` : ''
                })`
              : 'No verified benchmark runs recorded yet.'}
          </span>
        </div>
        <div>
          <span className="font-semibold text-[#203B2B] uppercase">Compatibility: </span>
          <span>{compatibilityStatus}</span>
        </div>
      </div>

      <div className="mt-auto pt-2 text-right">
        <Link
          to={targetUrl}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#203B2B] uppercase hover:underline"
        >
          <span>Full Spec Sheet</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  ) : (
    <div className="h-full w-full bg-[#FAF6EC]" aria-hidden="true" />
  );

  return (
    <article
      data-slot="confidential-folder"
      className={`flex flex-col justify-between rounded-sm border p-3.5 transition-colors ${
        isLight
          ? 'border-[#AA8950]/65 bg-[#F1E8D2] text-[#211F1B] shadow-[0_10px_24px_-12px_rgba(33,31,27,0.22)] hover:border-[#203B2B]'
          : 'border-[#AA8950]/45 bg-[#203B2B] text-[#FAF6EC] shadow-[0_14px_28px_-14px_rgba(10,18,13,0.65)] hover:border-[#E9A6B7]/70'
      }`}
    >
      <div className="flex justify-center">
        <ConfidentialFolder
          stage={false}
          width={296}
          height={375}
          paper="#FAF6EC"
          title={title}
          subtitle={developer || 'Developer not disclosed'}
          badge={releaseYear}
          open={folderOpen}
          onOpenChange={setFolderOpen}
          cover={coverNode}
          letterFront={letterFrontNode}
          letterBack={letterBackNode}
          className="w-full"
        />
      </div>

      <div
        className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 ${
          isLight ? 'border-[#AA8950]/35' : 'border-[#AA8950]/25'
        }`}
      >
        <Button
          variant="primary"
          size="sm"
          disableFx
          aria-expanded={folderOpen}
          rightIcon={folderOpen ? ChevronUp : ChevronDown}
          onClick={() => setFolderOpen((prev) => !prev)}
          className="text-[11px] tracking-wider uppercase"
        >
          {folderOpen ? 'CLOSE DETAILS' : 'CLICK FOR MORE DETAILS'}
        </Button>

        <Link
          to={targetUrl}
          className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition ${
            isLight ? 'text-[#203B2B] hover:bg-[#E5D7B9]' : 'text-[#F4C8D2] hover:bg-[#14231B]/75'
          }`}
        >
          <Calendar className="h-3 w-3 text-[#AA8950]" aria-hidden="true" />
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
