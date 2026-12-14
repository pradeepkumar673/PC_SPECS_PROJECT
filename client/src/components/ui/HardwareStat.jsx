import { Badge } from './Badge.jsx';

export function HardwareStat({
  label,
  value,
  subvalue,
  icon: Icon,
  unknownText = 'Unknown',
  surface = 'dark',
  className = '',
}) {
  const isMissing = value === null || value === undefined || value === '';
  const isLight = surface === 'light';

  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${
        isLight
          ? 'border-[#AA8950]/35 bg-[#FAF6EC] text-[#211F1B]'
          : 'border-[#AA8950]/25 bg-[#14231B]/85 text-[#FAF6EC]'
      } ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && <Icon className="h-4 w-4 shrink-0 text-[#AA8950]" aria-hidden="true" />}
        <div className="min-w-0">
          <div
            className={`text-[11px] tracking-wider uppercase ${
              isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'
            }`}
          >
            {label}
          </div>
          {subvalue && (
            <div className={`truncate text-xs ${isLight ? 'text-[#211F1B]' : 'text-[#C9D2C4]'}`}>
              {subvalue}
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 text-right">
        {isMissing ? (
          <Badge variant="stone">{unknownText}</Badge>
        ) : (
          <span
            className={`font-numeric text-sm font-semibold ${
              isLight ? 'text-[#211F1B]' : 'text-[#FAF6EC]'
            }`}
          >
            {value}
          </span>
        )}
      </div>
    </div>
  );
}
