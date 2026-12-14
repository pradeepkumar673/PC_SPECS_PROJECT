const TONE_FILL = {
  moss: 'bg-[#718A5D]',
  gold: 'bg-[#AA8950]',
  forest: 'bg-[#294C36]',
  blossom: 'bg-[#E9A6B7]',
  vermilion: 'bg-[#A94C36]',
};

/**
 * Accessible tabular-numeric progress bar for telemetry confidence, headroom, or loading progress.
 */
export function ProgressBar({
  label,
  value = 0,
  max = 100,
  tone = 'moss',
  surface = 'dark',
  showValue = true,
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, Number(value) || 0));
  const percent = Math.round((clamped / safeMax) * 100);
  const fillClass = TONE_FILL[tone] || TONE_FILL.moss;
  const isLight = surface === 'light';

  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          {label && (
            <span className={isLight ? 'font-medium text-[#211F1B]' : 'font-medium text-[#FAF6EC]'}>
              {label}
            </span>
          )}
          {showValue && (
            <span
              className={`font-numeric font-semibold ${
                isLight ? 'text-[#203B2B]' : 'text-[#E5C98F]'
              }`}
            >
              {percent}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={`h-2 w-full overflow-hidden rounded border ${
          isLight ? 'border-[#AA8950]/40 bg-[#E5D7B9]' : 'border-[#AA8950]/30 bg-[#14231B]'
        }`}
      >
        <div
          className={`h-full transition-[width] duration-300 ease-out ${fillClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
