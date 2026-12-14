import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Semantic breadcrumb navigation component (`<nav aria-label="Breadcrumb">`).
 */
export function Breadcrumbs({ items = [], surface = 'dark', className = '' }) {
  if (!items || items.length === 0) return null;
  const isLight = surface === 'light';

  return (
    <nav aria-label="Breadcrumb" className={`text-xs ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[#AA8950]/75"
                />
              )}
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={`font-medium transition hover:underline ${
                    isLight
                      ? 'text-[#5A5244] hover:text-[#203B2B]'
                      : 'text-[#C9D2C4] hover:text-[#F4C8D2]'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={`font-semibold ${isLight ? 'text-[#14231B]' : 'text-[#FAF6EC]'}`}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
