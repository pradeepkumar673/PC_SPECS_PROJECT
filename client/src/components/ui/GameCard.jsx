import { useState } from 'react';
import { Gamepad2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './Badge.jsx';

/**
 * Editorial RPG GameCard.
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
  surface = 'dark',
  actionTo,
  actionLabel = 'Inspect Specs',
}) {
  const [brokenCoverUrl, setBrokenCoverUrl] = useState(null);
  const targetUrl = actionTo || `/games/${slug}`;
  const showImage = Boolean(coverUrl) && brokenCoverUrl !== coverUrl;
  const isLight = surface === 'light';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border transition ${
        isLight
          ? 'border-[#AA8950]/45 bg-[#FAF6EC] text-[#211F1B] shadow-[0_14px_34px_-14px_rgba(33,31,27,0.22)] hover:border-[#AA8950]'
          : 'border-[#AA8950]/35 bg-[#192D21] text-[#FAF6EC] shadow-[0_18px_42px_-16px_rgba(10,18,13,0.72)] hover:border-[#E9A6B7]/65'
      }`}
    >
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
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#203B2B] to-[#14231B] px-4 text-center">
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
          <h3
            className={`font-display text-lg font-bold ${
              isLight ? 'text-[#211F1B]' : 'text-[#FAF6EC]'
            }`}
          >
            {title}
          </h3>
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
