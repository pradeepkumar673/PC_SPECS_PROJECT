import { useState } from 'react';
import { ArrowRight, Calendar, Cpu, Gamepad2, Gauge, Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './Badge.jsx';

function pickRequirementSummary(requirementsSummary = []) {
  if (!Array.isArray(requirementsSummary) || requirementsSummary.length === 0) return null;
  return (
    requirementsSummary.find((r) => r.requirementType === 'recommended') || requirementsSummary[0]
  );
}

/**
 * Editorial RPG GameCard.
 * Displays artwork fallback cleanly (including on image load failure), supports
 * CPU/GPU/Release/FPS metadata fields when backed by real API data, and NEVER
 * invents compatibility verdicts or FPS figures.
 */
export function GameCard({
  title,
  slug,
  coverUrl,
  developer,
  releaseDate,
  genres = [],
  hasRequirements = false,
  requirementsSummary = [],
  benchmarkCount = 0,
  verificationStatus = 'unverified',
  evaluationBadge = null,
  surface = 'dark',
  confidentialSlot = false,
  showHardwareSpecs = false,
  actionTo,
  actionLabel = 'Inspect Specs',
}) {
  const [brokenCoverUrl, setBrokenCoverUrl] = useState(null);
  const targetUrl = actionTo || `/games/${slug}`;
  const showImage = Boolean(coverUrl) && brokenCoverUrl !== coverUrl;
  const isLight = surface === 'light';

  const parsedYear = releaseDate ? new Date(releaseDate).getUTCFullYear() : null;
  const releaseYear = Number.isFinite(parsedYear) ? String(parsedYear) : 'Year TBD';
  const reqSummary = pickRequirementSummary(requirementsSummary);

  return (
    <article
      data-slot={confidentialSlot ? 'confidential-folder' : undefined}
      className={`group relative flex flex-col overflow-hidden rounded-xl border transition ${
        isLight
          ? 'border-[#AA8950]/50 bg-[#FAF6EC] text-[#211F1B] shadow-[0_14px_34px_-14px_rgba(33,31,27,0.22)] hover:border-[#AA8950]'
          : 'border-[#AA8950]/35 bg-[#192D21] text-[#FAF6EC] shadow-[0_18px_42px_-16px_rgba(10,18,13,0.72)] hover:border-[#E9A6B7]/65'
      }`}
    >
      {/* Reserved Confidential Folder tab accent (Prompt 5) */}
      {confidentialSlot && (
        <div
          aria-hidden="true"
          className="flex items-center justify-between border-b border-[#AA8950]/25 bg-[#E5D7B9]/65 px-3 py-1 text-[10px] font-semibold tracking-widest text-[#5A5244] uppercase"
        >
          <span>Field Dossier</span>
          <span className="font-numeric">{releaseYear}</span>
        </div>
      )}

      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#AA8950]/25 bg-[#14231B]">
        {showImage ? (
          <img
            src={coverUrl}
            alt={`${title} cover artwork`}
            loading="lazy"
            decoding="async"
            onError={() => setBrokenCoverUrl(coverUrl)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#203B2B] via-[#183022] to-[#14231B] px-4 text-center">
            <Gamepad2 className="h-8 w-8 text-[#E9A6B7]/75" aria-hidden="true" />
            <span className="font-display text-xs tracking-wider text-[#C9D2C4] uppercase">
              Artwork Unavailable
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute top-2.5 right-2.5 flex flex-wrap gap-1.5">
          {verificationStatus === 'sample' && <Badge variant="stone">Dev Sample</Badge>}
          {evaluationBadge && <Badge variant="jade">{evaluationBadge}</Badge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`font-display text-lg leading-snug font-bold ${
                isLight ? 'text-[#211F1B]' : 'text-[#FAF6EC]'
              }`}
            >
              {title}
            </h3>
            {showHardwareSpecs && !confidentialSlot && (
              <span
                className={`font-numeric inline-flex shrink-0 items-center gap-1 text-[11px] ${
                  isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'
                }`}
              >
                <Calendar className="h-3 w-3 text-[#AA8950]" aria-hidden="true" />
                {releaseYear}
              </span>
            )}
          </div>
          <p className={`mt-0.5 text-xs ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}>
            {developer || 'Developer not disclosed'}
          </p>

          {genres.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {genres.slice(0, 3).map((genre) => (
                <Badge key={genre} variant={isLight ? 'parchment' : 'outline'}>
                  {genre}
                </Badge>
              ))}
            </div>
          )}

          {showHardwareSpecs && (
            <dl
              className={`mt-3 space-y-1.5 rounded-lg border p-2.5 text-[11px] ${
                isLight
                  ? 'border-[#AA8950]/30 bg-[#F1E8D2]/75 text-[#211F1B]'
                  : 'border-[#AA8950]/25 bg-[#14231B]/70 text-[#C9D2C4]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <dt className="inline-flex shrink-0 items-center gap-1 text-[#AA8950]">
                  <Cpu className="h-3 w-3" aria-hidden="true" />
                  <span>CPU</span>
                </dt>
                <dd className="truncate text-right font-medium">
                  {reqSummary?.cpuText || 'Not disclosed'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="inline-flex shrink-0 items-center gap-1 text-[#AA8950]">
                  <Monitor className="h-3 w-3" aria-hidden="true" />
                  <span>GPU</span>
                </dt>
                <dd className="truncate text-right font-medium">
                  {reqSummary?.gpuText || 'Not disclosed'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="inline-flex shrink-0 items-center gap-1 text-[#AA8950]">
                  <Gauge className="h-3 w-3" aria-hidden="true" />
                  <span>FPS Data</span>
                </dt>
                <dd className="font-numeric truncate text-right">
                  {benchmarkCount > 0
                    ? `${benchmarkCount} verified benchmark${benchmarkCount === 1 ? '' : 's'}`
                    : 'Benchmarks pending'}
                </dd>
              </div>
            </dl>
          )}
        </div>

        <div
          className={`mt-4 flex items-center justify-between border-t pt-3 ${
            isLight ? 'border-[#AA8950]/25' : 'border-[#AA8950]/20'
          }`}
        >
          <span className={`text-xs ${isLight ? 'text-[#5A5244]' : 'text-[#C9D2C4]'}`}>
            {hasRequirements ? 'Official specs recorded' : 'Specs pending'}
          </span>
          <Link
            to={targetUrl}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition ${
              isLight ? 'text-[#203B2B] hover:bg-[#E5D7B9]' : 'text-[#F4C8D2] hover:bg-[#294C36]/75'
            }`}
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
