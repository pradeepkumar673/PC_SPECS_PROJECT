export function RPGStatPanel({
  title,
  tamilLabel,
  badge,
  surface = 'dark',
  children,
  className = '',
}) {
  const isLight = surface === 'light';

  return (
    <section
      className={`relative overflow-hidden rounded-xl p-5 sm:p-6 ${
        isLight
          ? 'parchment-card text-[#211F1B]'
          : 'ink-wash-surface codex-panel-border text-[#FAF6EC]'
      } ${className}`}
    >
      {/* Manga screentone corner accent */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 h-20 w-28 opacity-75 ${
          isLight ? 'manga-halftone' : 'manga-halftone-dark'
        }`}
        style={{ maskImage: 'radial-gradient(circle at top right, black, transparent 74%)' }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t-2 border-l-2 border-[#AA8950]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 h-3.5 w-3.5 border-r-2 border-b-2 border-[#AA8950]"
      />

      {(title || tamilLabel || badge) && (
        <header
          className={`mb-4 flex flex-wrap items-start justify-between gap-3 border-b pb-3 ${
            isLight ? 'border-[#AA8950]/25' : 'border-[#AA8950]/20'
          }`}
        >
          <div>
            {tamilLabel && (
              <p
                className={`text-[11px] font-semibold tracking-widest uppercase ${
                  isLight ? 'text-[#A94C36]' : 'text-[#E9A6B7]'
                }`}
              >
                {tamilLabel}
              </p>
            )}
            {title && (
              <h2
                className={`font-display mt-0.5 text-xl font-bold ${
                  isLight ? 'text-[#211F1B]' : 'text-[#FAF6EC]'
                }`}
              >
                {title}
              </h2>
            )}
          </div>
          {badge && <div>{badge}</div>}
        </header>
      )}

      <div>{children}</div>
    </section>
  );
}
