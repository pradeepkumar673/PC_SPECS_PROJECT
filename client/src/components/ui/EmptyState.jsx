import { Inbox } from 'lucide-react';

export function EmptyState({
  title = 'No matching records',
  description = 'Try clearing filters or selecting a different hardware or game query.',
  surface = 'dark',
  action,
}) {
  const isLight = surface === 'light';

  return (
    <div
      className={`rounded-xl border border-dashed p-8 text-center ${
        isLight
          ? 'border-[#AA8950]/60 bg-[#FAF6EC] text-[#211F1B]'
          : 'border-[#AA8950]/40 bg-[#14231B]/80 text-[#FAF6EC]'
      }`}
    >
      <Inbox className="mx-auto h-9 w-9 text-[#E9A6B7]/85" aria-hidden="true" />
      <h3 className="font-display mt-3 text-lg font-bold">{title}</h3>
      <p
        className={`mx-auto mt-1 max-w-md text-sm ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}
      >
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
