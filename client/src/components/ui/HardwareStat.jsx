import { Badge } from './Badge.jsx';

export function HardwareStat({
  label,
  value,
  subvalue,
  icon: Icon,
  unknownText = 'Unknown',
  className = '',
}) {
  const isMissing = value === null || value === undefined || value === '';

  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-lg border border-[#c8a25a]/20 bg-[#171411]/85 px-3.5 py-2.5 ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-[#c8a25a]" aria-hidden="true" />}
        <div className="min-w-0">
          <div className="text-[11px] tracking-wider text-[#8f8574] uppercase">{label}</div>
          {subvalue && <div className="truncate text-xs text-[#cbbda2]">{subvalue}</div>}
        </div>
      </div>

      <div className="shrink-0 text-right">
        {isMissing ? (
          <Badge variant="stone">{unknownText}</Badge>
        ) : (
          <span className="font-mono-spec text-sm font-semibold text-[#f2e8d2]">{value}</span>
        )}
      </div>
    </div>
  );
}
