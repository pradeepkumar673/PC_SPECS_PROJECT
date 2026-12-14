import { useId, useState } from 'react';

export function Tooltip({ content, children, className = '' }) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? tooltipId : undefined}>{children}</span>
      {open && content && (
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-xs -translate-x-1/2 rounded-md border border-[#AA8950]/70 bg-[#14231B] px-2.5 py-1.5 text-xs font-medium text-[#FAF6EC] shadow-xl"
        >
          {content}
        </span>
      )}
    </span>
  );
}
