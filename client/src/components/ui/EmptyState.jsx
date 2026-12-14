import { Inbox } from 'lucide-react';

export function EmptyState({
  title = 'No matching records',
  description = 'Try clearing filters or selecting a different hardware or game query.',
  action,
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#c8a25a]/35 bg-[#171411]/70 p-8 text-center">
      <Inbox className="mx-auto h-9 w-9 text-[#c8a25a]/75" aria-hidden="true" />
      <h3 className="font-display mt-3 text-base font-semibold text-[#f2e8d2]">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-[#8f8574]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
