export function RPGStatPanel({ title, tamilLabel, badge, children, className = '' }) {
  return (
    <section
      className={`ink-wash-surface rpg-panel-border relative rounded-xl p-5 sm:p-6 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-[#c8a25a]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-[#c8a25a]/60"
      />

      {(title || tamilLabel || badge) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#c8a25a]/20 pb-3">
          <div>
            {tamilLabel && (
              <p className="font-tamil text-xs font-medium text-[#c8a25a]">{tamilLabel}</p>
            )}
            {title && (
              <h2 className="font-display mt-0.5 text-lg font-semibold text-[#f2e8d2]">{title}</h2>
            )}
          </div>
          {badge && <div>{badge}</div>}
        </header>
      )}

      <div>{children}</div>
    </section>
  );
}
