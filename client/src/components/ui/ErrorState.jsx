import { AlertTriangle } from 'lucide-react';

export function ErrorState({
  title = 'Unable to load data',
  message = 'An error occurred while contacting the API.',
  onRetry,
  retryLabel = 'Try Again',
}) {
  return (
    <div role="alert" className="rounded-xl border border-[#b83a2d]/60 bg-[#261412] p-6 text-left">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#ee8b7e]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold text-[#f8d7d3]">{title}</h3>
          <p className="mt-1 text-sm text-[#e6b5af]">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded border border-[#e0bc72]/50 bg-[#171411] px-3 py-1.5 text-xs font-semibold text-[#f2e8d2] transition hover:border-[#e0bc72]"
            >
              {retryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
