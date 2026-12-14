import { AlertTriangle } from 'lucide-react';

export function ErrorState({
  title = 'Unable to load data',
  message = 'An error occurred while contacting the API.',
  onRetry,
  retryLabel = 'Try Again',
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#A94C36]/75 bg-[#291714] p-6 text-left shadow-lg"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F4C8D2]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold text-[#FAF6EC]">{title}</h3>
          <p className="mt-1 text-sm text-[#f0c0b6]">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-lg border border-[#AA8950] bg-[#14231B] px-3.5 py-1.5 text-xs font-semibold text-[#FAF6EC] transition hover:border-[#E9A6B7]"
            >
              {retryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
