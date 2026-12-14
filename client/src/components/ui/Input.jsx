import { useId } from 'react';
import { Search, X } from 'lucide-react';

function surfaceClasses(surface) {
  if (surface === 'light') {
    return {
      label: 'text-[#5A5244]',
      field:
        'border-[#AA8950]/55 bg-[#FAF6EC] text-[#211F1B] placeholder:text-[#7A7162] hover:border-[#AA8950] focus:border-[#294C36]',
      hint: 'text-[#5A5244]',
      icon: 'text-[#AA8950]',
    };
  }
  return {
    label: 'text-[#C9D2C4]',
    field:
      'border-[#AA8950]/40 bg-[#14231B] text-[#FAF6EC] placeholder:text-[#8F9B8A] hover:border-[#AA8950]/75 focus:border-[#E9A6B7]',
    hint: 'text-[#8F9B8A]',
    icon: 'text-[#AA8950]',
  };
}

export function Input({
  label,
  id,
  type = 'text',
  surface = 'dark',
  error,
  hint,
  leftIcon: LeftIcon = null,
  className = '',
  inputClassName = '',
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const styles = surfaceClasses(surface);

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className={`mb-1.5 block text-xs font-semibold tracking-wider uppercase ${styles.label}`}
        >
          {label}
        </label>
      )}
      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 ${styles.icon}`}
          />
        )}
        <input
          id={inputId}
          type={type}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border py-2.5 pr-3.5 text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            LeftIcon ? 'pl-9' : 'pl-3.5'
          } ${styles.field} ${error ? 'border-[#A94C36]' : ''} ${inputClassName}`}
          {...rest}
        />
      </div>
      {hint && !error && <p className={`mt-1 text-xs ${styles.hint}`}>{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs text-[#e89888]">
          {error}
        </p>
      )}
    </div>
  );
}

export function SearchInput({
  label,
  id,
  value = '',
  onChange,
  onClear,
  surface = 'dark',
  placeholder = 'Search…',
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const styles = surfaceClasses(surface);

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className={`mb-1.5 block text-xs font-semibold tracking-wider uppercase ${styles.label}`}
        >
          {label}
        </label>
      )}
      <div className="relative">
        <Search
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 ${styles.icon}`}
        />
        <input
          id={inputId}
          type="search"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-lg border py-2.5 pr-9 pl-9 text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-50 ${styles.field}`}
          {...rest}
        />
        {Boolean(value) && onClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search query"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8F9B8A] transition hover:text-[#E9A6B7]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function Textarea({
  label,
  id,
  surface = 'dark',
  rows = 3,
  error,
  hint,
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const areaId = id || generatedId;
  const styles = surfaceClasses(surface);

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={areaId}
          className={`mb-1.5 block text-xs font-semibold tracking-wider uppercase ${styles.label}`}
        >
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm transition outline-none disabled:cursor-not-allowed disabled:opacity-50 ${styles.field} ${
          error ? 'border-[#A94C36]' : ''
        }`}
        {...rest}
      />
      {hint && !error && <p className={`mt-1 text-xs ${styles.hint}`}>{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs text-[#e89888]">
          {error}
        </p>
      )}
    </div>
  );
}
