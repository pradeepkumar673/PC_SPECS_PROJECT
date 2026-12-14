import { useId } from 'react';
import { Check } from 'lucide-react';

export function Checkbox({
  id,
  checked = false,
  onChange,
  label,
  description,
  disabled = false,
  surface = 'dark',
  className = '',
}) {
  const generatedId = useId();
  const checkboxId = id || generatedId;
  const textTitle = surface === 'light' ? 'text-[#211F1B]' : 'text-[#FAF6EC]';
  const textDesc = surface === 'light' ? 'text-[#5A5244]' : 'text-[#9BA896]';

  return (
    <label
      htmlFor={checkboxId}
      className={`flex cursor-pointer items-start gap-3 select-none ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${className}`}
    >
      <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded border transition ${
            checked
              ? 'border-[#E9A6B7] bg-[#294C36] text-[#F4C8D2]'
              : 'border-[#AA8950]/55 bg-[#14231B] text-transparent peer-hover:border-[#E9A6B7]/75'
          } peer-focus-visible:ring-2 peer-focus-visible:ring-[#E9A6B7]`}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
        </span>
      </span>
      <span className="min-w-0">
        {label && <span className={`block text-sm font-medium ${textTitle}`}>{label}</span>}
        {description && <span className={`mt-0.5 block text-xs ${textDesc}`}>{description}</span>}
      </span>
    </label>
  );
}

export function RadioGroup({
  name,
  legend,
  options = [],
  value,
  onChange,
  disabled = false,
  surface = 'dark',
  className = '',
}) {
  const generatedName = useId();
  const groupName = name || generatedName;
  const textTitle = surface === 'light' ? 'text-[#211F1B]' : 'text-[#FAF6EC]';
  const textMuted = surface === 'light' ? 'text-[#5A5244]' : 'text-[#9BA896]';

  return (
    <fieldset className={className} disabled={disabled}>
      {legend && (
        <legend className={`mb-2 text-xs font-semibold tracking-wider uppercase ${textMuted}`}>
          {legend}
        </legend>
      )}
      <div className="space-y-2.5">
        {options.map((opt) => {
          const isSelected = value === opt.value;
          const itemId = `${groupName}-${opt.value}`;
          return (
            <label
              key={opt.value}
              htmlFor={itemId}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 transition ${
                isSelected
                  ? 'border-[#AA8950] bg-[#203B2B]/85 text-[#FAF6EC]'
                  : surface === 'light'
                    ? 'border-[#AA8950]/35 bg-[#FAF6EC] hover:border-[#AA8950]'
                    : 'border-[#AA8950]/25 bg-[#14231B]/75 hover:border-[#AA8950]/60'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <input
                id={itemId}
                type="radio"
                name={groupName}
                value={opt.value}
                checked={isSelected}
                disabled={disabled}
                onChange={() => onChange?.(opt.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                  isSelected ? 'border-[#E9A6B7]' : 'border-[#AA8950]/60'
                }`}
              >
                {isSelected && <span className="h-2 w-2 rounded-full bg-[#E9A6B7]" />}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-sm font-medium ${isSelected ? 'text-[#FAF6EC]' : textTitle}`}
                >
                  {opt.label}
                </span>
                {opt.description && (
                  <span className={`block text-xs ${isSelected ? 'text-[#C9D2C4]' : textMuted}`}>
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
