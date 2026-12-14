import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({
  page = 1,
  totalPages = 1,
  onPageChange,
  surface = 'dark',
  className = '',
}) {
  if (totalPages <= 1) return null;
  const isLight = surface === 'light';
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label="Pagination" className={`flex items-center justify-center gap-2 ${className}`}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange?.(page - 1)}
        aria-label="Previous page"
        className={`inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
          isLight
            ? 'border-[#AA8950]/50 bg-[#FAF6EC] text-[#211F1B] hover:border-[#AA8950]'
            : 'border-[#AA8950]/40 bg-[#14231B] text-[#FAF6EC] hover:border-[#E9A6B7]/70'
        }`}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>Prev</span>
      </button>

      <div className="flex items-center gap-1">
        {pages.map((num) => {
          const active = num === page;
          return (
            <button
              key={num}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onPageChange?.(num)}
              className={`font-numeric inline-flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                active
                  ? 'border-[#E9A6B7] bg-[#294C36] text-[#FAF6EC]'
                  : isLight
                    ? 'border-[#AA8950]/35 bg-[#F1E8D2] text-[#211F1B] hover:border-[#AA8950]'
                    : 'border-[#AA8950]/25 bg-[#14231B]/70 text-[#C9D2C4] hover:border-[#AA8950]'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange?.(page + 1)}
        aria-label="Next page"
        className={`inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
          isLight
            ? 'border-[#AA8950]/50 bg-[#FAF6EC] text-[#211F1B] hover:border-[#AA8950]'
            : 'border-[#AA8950]/40 bg-[#14231B] text-[#FAF6EC] hover:border-[#E9A6B7]/70'
        }`}
      >
        <span>Next</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
