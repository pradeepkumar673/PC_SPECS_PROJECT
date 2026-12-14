import { Activity } from 'lucide-react';
import { Badge } from './Badge.jsx';

export function PerformancePanel({
  kicker = 'Performance Telemetry',
  title,
  subtitle,
  badgeLabel,
  badgeVariant = 'gold',
  metrics = [],
  children,
  className = '',
}) {
  return (
    <section
      className={`forest-surface codex-panel-border relative overflow-hidden rounded-xl p-6 text-[#FAF6EC] ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#AA8950]/25 pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-widest text-[#E9A6B7] uppercase">
            <Activity className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
            <span>{kicker}</span>
          </p>
          {title && (
            <h2 className="font-display mt-1 text-2xl font-bold text-[#FAF6EC]">{title}</h2>
          )}
          {subtitle && <p className="mt-1 text-xs text-[#C9D2C4]">{subtitle}</p>}
        </div>
        {badgeLabel && <Badge variant={badgeVariant}>{badgeLabel}</Badge>}
      </div>

      {metrics.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-[#AA8950]/25 bg-[#14231B]/80 px-4 py-3"
            >
              <div className="text-[11px] tracking-wider text-[#8F9B8A] uppercase">
                {metric.label}
              </div>
              <div className="font-numeric mt-1 text-xl font-semibold text-[#FAF6EC]">
                {metric.value ?? 'Unavailable'}
              </div>
              {metric.note && (
                <div className="mt-0.5 text-[11px] text-[#C9D2C4]">{metric.note}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {children && <div className="mt-5">{children}</div>}
    </section>
  );
}
