import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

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
          className={`w-full appearance-none rounded-md border py-2.5 pr-9 pl-3.5 text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            isLight
              ? 'border-[#AA8950]/55 bg-[#FAF6EC] text-[#211F1B] hover:border-[#AA8950] focus:border-[#294C36] focus:ring-1 focus:ring-[#294C36]/35'
              : 'border-[#AA8950]/40 bg-[#14231B] text-[#FAF6EC] hover:border-[#AA8950]/80 focus:border-[#E9A6B7] focus:ring-1 focus:ring-[#E9A6B7]/35'
          } ${error ? '!border-[#A94C36]' : ''}`}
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
        <p role="alert" className={`mt-1 text-xs ${isLight ? 'text-[#A94C36]' : 'text-[#e89888]'}`}>
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Accessible keyboard-navigable multi-select with tag chips, focus/hover/error/disabled states.
 */
export function MultiSelect({
  label,
  options = [],
  value = [],
  onChange,
  placeholder = 'Select options…',
  error,
  hint,
  disabled = false,
  surface = 'dark',
  id,
  className = '',
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const containerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const isLight = surface === 'light';

  useEffect(() => {
    if (!open) return undefined;
    const onOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutsideClick);
    window.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      window.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  function toggleValue(optionValue) {
    if (disabled) return;
    const exists = value.includes(optionValue);
    const next = exists ? value.filter((item) => item !== optionValue) : [...value, optionValue];
    onChange?.(next);
  }

  const selectedOptions = options.filter((opt) => value.includes(opt.value));

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label
          id={`${fieldId}-label`}
          htmlFor={fieldId}
          className={`mb-1.5 block text-xs font-semibold tracking-wider uppercase ${
            isLight ? 'text-[#5A5244]' : 'text-[#C9D2C4]'
          }`}
        >
          {label}
        </label>
      )}

      <button
        id={fieldId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={Boolean(error)}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          isLight
            ? 'border-[#AA8950]/55 bg-[#FAF6EC] text-[#211F1B] hover:border-[#AA8950] focus:border-[#294C36]'
            : 'border-[#AA8950]/40 bg-[#14231B] text-[#FAF6EC] hover:border-[#AA8950]/80 focus:border-[#E9A6B7]'
        } ${error ? '!border-[#A94C36]' : ''}`}
      >
        <span className="flex flex-wrap gap-1.5">
          {selectedOptions.length === 0 ? (
            <span className={isLight ? 'text-[#7A7162]' : 'text-[#8F9B8A]'}>{placeholder}</span>
          ) : (
            selectedOptions.map((opt) => (
              <span
                key={opt.value}
                className="inline-flex items-center gap-1 rounded border border-[#AA8950]/50 bg-[#203B2B] px-2 py-0.5 text-xs text-[#FAF6EC]"
              >
                <span>{opt.label}</span>
                {!disabled && (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${opt.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleValue(opt.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleValue(opt.value);
                      }
                    }}
                    className="cursor-pointer rounded text-[#F4C8D2] hover:text-white"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </span>
                )}
              </span>
            ))
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#AA8950] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && !disabled && (
        <ul
          role="listbox"
          aria-multiselectable="true"
          aria-labelledby={label ? `${fieldId}-label` : undefined}
          className={`ui-panel-enter absolute right-0 left-0 z-30 mt-1.5 max-h-56 overflow-auto rounded-md border p-1.5 shadow-xl ${
            isLight
              ? 'border-[#AA8950]/65 bg-[#FAF6EC] text-[#211F1B]'
              : 'border-[#AA8950]/55 bg-[#14231B] text-[#FAF6EC]'
          }`}
        >
          {options.map((opt) => {
            const selected = value.includes(opt.value);
            return (
              <li key={opt.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => toggleValue(opt.value)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded px-2.5 py-2 text-left text-xs transition ${
                    selected
                      ? 'bg-[#294C36] font-semibold text-[#FAF6EC]'
                      : isLight
                        ? 'text-[#211F1B] hover:bg-[#E5D7B9]'
                        : 'text-[#C9D2C4] hover:bg-[#203B2B]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {selected && <Check className="h-3.5 w-3.5 text-[#E9A6B7]" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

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
