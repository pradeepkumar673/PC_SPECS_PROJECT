import { TamilAsciiRain } from '../fx/TamilAsciiRain.jsx';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';

/**
 * Restrained analysis/loading panel incorporating Tamil-only ASCII Rain behind status copy.
 */
export function Loading({
  label = 'Analyzing hardware compatibility…',
  tamilLabel = TAMIL_LABELS.sections.analysisRunning,
  showAsciiRain = true,
  className = '',
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`relative overflow-hidden rounded-xl border border-[#AA8950]/40 bg-[#14231B] p-6 ${className}`}
    >
      {showAsciiRain && (
        <TamilAsciiRain className="absolute inset-0 opacity-35" fadeEdges={false} />
      )}
      <div className="relative z-10 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#E9A6B7] border-t-transparent"
        />
        <div>
          <p className="font-tamil text-xs font-medium text-[#F4C8D2]">{tamilLabel}</p>
          <p className="text-sm font-medium text-[#FAF6EC]">{label}</p>
        </div>
      </div>
    </div>
  );
}
