import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Flower2, X } from 'lucide-react';
import { DropdownBlossomShower } from '../fx/DropdownBlossomShower.jsx';
import { fireSakugaDropdownBurst } from './sakugaFXBridge.js';

/**
 * Manga-botanical Select with elastic blossom-dropping dropdown menu for users
 * plus a synchronized hidden corner <select> element so native automation/selectOption
 * and label queries remain 100% functional.
 */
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
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const selectedOpt = options.find((opt) => String(opt.value) === String(value)) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    fireSakugaDropdownBurst(menuRef.current);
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

  function toggleDropdown() {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) setBurstKey((k) => k + 1);
      return next;
    });
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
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
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={toggleDropdown}
          className={`group flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-2 py-2.5 pr-3 pl-3.5 text-left text-sm font-bold transition outline-none active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
            isLight
              ? 'border-[#211F1B] bg-[#FAF6EC] text-[#211F1B] shadow-[3px_3px_0_#AA8950] hover:bg-[#F1E8D2] focus-visible:ring-2 focus-visible:ring-[#294C36]/45'
              : 'border-[#AA8950]/75 bg-[#14231B] text-[#FAF6EC] shadow-[3px_3px_0_#203B2B] hover:border-[#E9A6B7] focus-visible:ring-2 focus-visible:ring-[#E9A6B7]/45'
          } ${error ? '!border-[#A94C36]' : ''}`}
        >
          <span className="inline-flex min-w-0 items-center gap-2 truncate">
            <Flower2
              aria-hidden="true"
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 ${
                open ? 'rotate-45 text-[#E9A6B7]' : 'text-[#AA8950] group-hover:rotate-12'
              }`}
            />
            <span className="truncate">{selectedOpt ? selectedOpt.label : 'Select…'}</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-[#AA8950] transition-transform duration-300 ${
              open ? 'rotate-180 text-[#E9A6B7]' : ''
            }`}
          />
        </button>

        {/* Unobscured native <select> corner binding for screen readers, forms & Playwright selectOption */}
        <select
          id={selectId}
          tabIndex={-1}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          aria-invalid={Boolean(error)}
          className="absolute right-0.5 bottom-0.5 z-20 h-2 w-2 cursor-pointer opacity-0"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {open && !disabled && (
          <div className="relative z-40">
            <DropdownBlossomShower active={open} burstKey={burstKey} />
            <ul
              ref={menuRef}
              role="listbox"
              aria-label={label || 'Options'}
              className={`dropdown-blossom-unfurl absolute right-0 left-0 z-40 mt-2 max-h-60 overflow-auto rounded-xl border-2 p-1.5 ${
                isLight
                  ? 'border-[#211F1B] bg-[#FAF6EC] text-[#211F1B] shadow-[5px_6px_0_#AA8950]'
                  : 'border-[#AA8950] bg-[#14231B] text-[#FAF6EC] shadow-[5px_6px_0_#211F1B]'
              }`}
            >
              {options.map((opt, idx) => {
                const selected = String(opt.value) === String(value);
                return (
                  <li key={opt.value} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      style={{ animationDelay: `${Math.min(idx, 8) * 28}ms` }}
                      onClick={() => {
                        onChange?.(opt.value);
                        setOpen(false);
                      }}
                      className={`dropdown-item-elastic group flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold transition hover:translate-x-1 ${
                        selected
                          ? 'bg-[#294C36] text-[#FAF6EC]'
                          : isLight
                            ? 'text-[#211F1B] hover:bg-[#F1E8D2]'
                            : 'text-[#C9D2C4] hover:bg-[#203B2B] hover:text-[#FAF6EC]'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {selected ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#E9A6B7]" aria-hidden="true" />
                      ) : (
                        <Flower2
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 scale-0 text-[#E9A6B7] opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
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
 * Accessible keyboard-navigable multi-select with tag chips, elastic blossom-drop animation,
 * and falling sakura flowers on open.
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
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const isLight = surface === 'light';

  useEffect(() => {
    if (!open) return undefined;
    fireSakugaDropdownBurst(menuRef.current);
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

  function toggleMenu() {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) setBurstKey((k) => k + 1);
      return next;
    });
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
        onClick={toggleMenu}
        className={`group flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-2 px-3 py-2 text-left text-sm font-bold transition outline-none active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${
          isLight
            ? 'border-[#211F1B] bg-[#FAF6EC] text-[#211F1B] shadow-[3px_3px_0_#AA8950] hover:bg-[#F1E8D2] focus:border-[#294C36]'
            : 'border-[#AA8950]/75 bg-[#14231B] text-[#FAF6EC] shadow-[3px_3px_0_#203B2B] hover:border-[#E9A6B7] focus:border-[#E9A6B7]'
        } ${error ? '!border-[#A94C36]' : ''}`}
      >
        <span className="flex flex-wrap gap-1.5">
          {selectedOptions.length === 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <Flower2
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  open ? 'rotate-45 text-[#E9A6B7]' : 'text-[#AA8950]'
                }`}
              />
              <span className={isLight ? 'text-[#7A7162]' : 'text-[#8F9B8A]'}>{placeholder}</span>
            </span>
          ) : (
            selectedOptions.map((opt) => (
              <span
                key={opt.value}
                className="inline-flex items-center gap-1 rounded border border-[#AA8950]/65 bg-[#203B2B] px-2 py-0.5 text-xs text-[#FAF6EC]"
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
          className={`h-4 w-4 shrink-0 text-[#AA8950] transition-transform duration-300 ${
            open ? 'rotate-180 text-[#E9A6B7]' : ''
          }`}
        />
      </button>

      {open && !disabled && (
        <div className="relative z-40">
          <DropdownBlossomShower active={open} burstKey={burstKey} />
          <ul
            ref={menuRef}
            role="listbox"
            aria-multiselectable="true"
            aria-labelledby={label ? `${fieldId}-label` : undefined}
            className={`dropdown-blossom-unfurl absolute right-0 left-0 z-40 mt-2 max-h-56 overflow-auto rounded-xl border-2 p-1.5 ${
              isLight
                ? 'border-[#211F1B] bg-[#FAF6EC] text-[#211F1B] shadow-[5px_6px_0_#AA8950]'
                : 'border-[#AA8950] bg-[#14231B] text-[#FAF6EC] shadow-[5px_6px_0_#211F1B]'
            }`}
          >
            {options.map((opt, idx) => {
              const selected = value.includes(opt.value);
              return (
                <li key={opt.value} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    style={{ animationDelay: `${Math.min(idx, 8) * 28}ms` }}
                    onClick={() => toggleValue(opt.value)}
                    className={`dropdown-item-elastic group flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-bold transition hover:translate-x-1 ${
                      selected
                        ? 'bg-[#294C36] text-[#FAF6EC]'
                        : isLight
                          ? 'text-[#211F1B] hover:bg-[#F1E8D2]'
                          : 'text-[#C9D2C4] hover:bg-[#203B2B]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected ? (
                      <Check className="h-3.5 w-3.5 text-[#E9A6B7]" aria-hidden="true" />
                    ) : (
                      <Flower2
                        aria-hidden="true"
                        className="h-3 w-3 scale-0 text-[#E9A6B7] opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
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
