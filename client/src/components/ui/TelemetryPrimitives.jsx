import { Badge } from './Badge.jsx';

const COMPATIBILITY_MAP = {
  meets_recommended: { variant: 'moss', label: 'Meets Recommended' },
  recommended: { variant: 'moss', label: 'Meets Recommended' },
  meets_minimum: { variant: 'gold', label: 'Meets Minimum' },
  minimum: { variant: 'gold', label: 'Meets Minimum' },
  playable: { variant: 'moss', label: 'Playable' },
  borderline: { variant: 'gold', label: 'Borderline' },
  below_minimum: { variant: 'vermilion', label: 'Below Minimum' },
  unsupported: { variant: 'vermilion', label: 'Unsupported' },
  unknown: { variant: 'stone', label: 'Unknown Specs' },
};

export function CompatibilityBadge({ status = 'unknown', label, className = '' }) {
  const cfg = COMPATIBILITY_MAP[status] || COMPATIBILITY_MAP.unknown;
  return (
    <Badge variant={cfg.variant} className={className}>
      {label || cfg.label}
    </Badge>
  );
}

/**
 * Displays tabular FPS telemetry with strict non-fabrication semantics:
 * renders "Unavailable" whenever observed FPS measurements are missing.
 */
export function FpsDisplay({
  averageFps = null,
  low1PercentFps = null,
  resolution,
  confidenceLabel,
  className = '',
}) {
  const hasAverage = Number.isFinite(averageFps);
  const hasLow = Number.isFinite(low1PercentFps);

  return (
    <div
      className={`rounded-lg border border-[#AA8950]/30 bg-[#14231B]/85 px-4 py-3 text-[#FAF6EC] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px] tracking-wider text-[#8F9B8A] uppercase">
        <span>FPS Telemetry</span>
        {resolution && <span className="font-numeric text-[#AA8950]">{resolution}</span>}
      </div>
      <div className="mt-1.5 flex items-baseline gap-4">
        <div>
          <span className="font-numeric text-2xl font-bold text-[#FAF6EC]">
            {hasAverage ? `${averageFps} FPS` : 'Unavailable'}
          </span>
          <span className="ml-1.5 text-xs text-[#C9D2C4]">Avg</span>
        </div>
        {hasLow && (
          <div className="text-xs text-[#C9D2C4]">
            <span className="font-numeric font-semibold text-[#F4C8D2]">{low1PercentFps} FPS</span>{' '}
            1% Low
          </div>
        )}
      </div>
      {confidenceLabel && <p className="mt-1 text-[11px] text-[#8F9B8A]">{confidenceLabel}</p>}
    </div>
  );
}

/**
 * Clean hardware specification row used in cards, drawers, and overview summaries.
 */
export function HardwareSpecRow({
  label,
  value,
  subvalue,
  icon: Icon = null,
  surface = 'dark',
  className = '',
}) {
  const isLight = surface === 'light';

  return (
    <div
      className={`flex items-center justify-between gap-3 border-b py-2.5 last:border-b-0 ${
        isLight ? 'border-[#AA8950]/25' : 'border-[#AA8950]/20'
      } ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-[#AA8950]" aria-hidden="true" />}
        <span className={`text-xs font-medium ${isLight ? 'text-[#5A5244]' : 'text-[#C9D2C4]'}`}>
          {label}
        </span>
      </div>
      <div className="min-w-0 text-right">
        <div
          className={`font-numeric truncate text-xs font-semibold ${
            isLight ? 'text-[#14231B]' : 'text-[#FAF6EC]'
          }`}
        >
          {value ?? 'Unknown'}
        </div>
        {subvalue && (
          <div className={`text-[11px] ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}>
            {subvalue}
          </div>
        )}
      </div>
    </div>
  );
}
