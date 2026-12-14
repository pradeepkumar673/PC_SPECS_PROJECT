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
  surface = 'dark',
  id,
  className = '',
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const isLight = surface === 'light';

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={selectId}
          className={`mb-1.5 block text-xs font-semibold tracking-wider uppercase ${
            isLight ? 'text-[#5A5244]' : 'text-[#C9D2C4]'
          }`}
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
          className={`w-full appearance-none rounded-lg border py-2.5 pr-9 pl-3.5 text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            isLight
              ? 'border-[#AA8950]/55 bg-[#FAF6EC] text-[#211F1B] hover:border-[#AA8950]'
              : 'border-[#AA8950]/40 bg-[#14231B] text-[#FAF6EC] hover:border-[#AA8950]/75'
          }`}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#AA8950]"
        />
      </div>
      {hint && !error && (
        <p className={`mt-1 text-xs ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}>{hint}</p>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs text-[#e89888]">
          {error}
        </p>
      )}
    </div>
  );
}
