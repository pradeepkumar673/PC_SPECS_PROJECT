import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

export function Select({
  label,
  options = [],
  value,
  onChange,
  error,
  hint,
  disabled = false,
  id,
  className = '',
}) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-xs font-semibold tracking-wide text-[#cbbda2] uppercase"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          aria-invalid={Boolean(error)}
          className="w-full appearance-none rounded-lg border border-[#c8a25a]/35 bg-[#171411] py-2.5 pr-9 pl-3.5 text-sm text-[#f2e8d2] transition hover:border-[#c8a25a]/65 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#c8a25a]"
        />
      </div>
      {hint && !error && <p className="mt-1 text-xs text-[#8f8574]">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
          {error}
        </p>
      )}
    </div>
  );
}
