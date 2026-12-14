import { useId } from 'react';

/**
 * Accessible themed range slider supporting default, hover, focus, error, and disabled states
 * alongside tabular value readout.
 */
export function RangeSlider({
  label,
  value = 60,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  error,
  hint,
  disabled = false,
  surface = 'dark',
  id,
  className = '',
}) {
  const generatedId = useId();
  const sliderId = id || generatedId;
  const isLight = surface === 'light';

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        {label && (
          <label
            htmlFor={sliderId}
            className={`text-xs font-semibold tracking-wider uppercase ${
              isLight ? 'text-[#5A5244]' : 'text-[#C9D2C4]'
            }`}
          >
            {label}
          </label>
        )}
        <span
          className={`font-numeric text-xs font-semibold ${
            isLight ? 'text-[#203B2B]' : 'text-[#F4C8D2]'
          }`}
        >
          {value}
          {unit}
        </span>
      </div>

      <input
        id={sliderId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange?.(Number(e.target.value))}
        className={`h-2 w-full cursor-pointer appearance-none rounded border transition focus-visible:ring-2 focus-visible:ring-[#E9A6B7] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${
          isLight
            ? 'border-[#AA8950]/55 bg-[#E5D7B9] accent-[#294C36]'
            : 'border-[#AA8950]/45 bg-[#203B2B] accent-[#E9A6B7]'
        } ${error ? '!border-[#A94C36]' : ''}`}
      />

      {hint && !error && (
        <p className={`mt-1 text-xs ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}>{hint}</p>
      )}
      {error && (
        <p role="alert" className={`mt-1 text-xs ${isLight ? 'text-[#A94C36]' : 'text-[#e89888]'}`}>
          {error}
        </p>
      )}
    </div>
  );
}
