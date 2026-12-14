import { useState } from 'react';
import { Gamepad2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './Badge.jsx';

/**
 * Collectible RPG-styled GameCard.
 * Displays artwork fallback cleanly (including on image load failure) and NEVER
 * displays a compatibility badge until an actual evaluation result prop is supplied.
 */
export function GameCard({
  title,
  slug,
  coverUrl,
  developer,
  genres = [],
  hasRequirements = false,
  verificationStatus = 'unverified',
  evaluationBadge = null,
  actionTo,
  actionLabel = 'Inspect Specs',
}) {
  const [brokenCoverUrl, setBrokenCoverUrl] = useState(null);
  const targetUrl = actionTo || `/games/${slug}`;
  const showImage = Boolean(coverUrl) && brokenCoverUrl !== coverUrl;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#c8a25a]/35 bg-[#1b1814] shadow-lg transition hover:border-[#e0bc72]/70">
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#c8a25a]/25 bg-[#12100e]">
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
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#231f1a] to-[#12100e] px-4 text-center">
            <Gamepad2 className="h-8 w-8 text-[#c8a25a]/70" aria-hidden="true" />
            <span className="font-display text-xs tracking-wider text-[#cbbda2] uppercase">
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
          <h3 className="font-display text-base font-semibold text-[#f2e8d2]">{title}</h3>
          <p className="mt-0.5 text-xs text-[#8f8574]">{developer || 'Developer not disclosed'}</p>

          {genres.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {genres.slice(0, 3).map((genre) => (
                <Badge key={genre} variant="outline">
                  {genre}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#c8a25a]/15 pt-3">
          <span className="text-xs text-[#cbbda2]">
            {hasRequirements ? 'Official specs recorded' : 'Specs pending'}
          </span>
          <Link
            to={targetUrl}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-[#e0bc72] transition hover:bg-[#c8a25a]/15"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
