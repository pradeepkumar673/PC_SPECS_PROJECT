export function Toggle({
  checked = false,
  onChange,
  label,
  description,
  disabled = false,
  surface = 'dark',
  id,
}) {
  const isLight = surface === 'light';

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        {label && (
          <label
            htmlFor={id}
            className={`block text-sm font-medium ${isLight ? 'text-[#211F1B]' : 'text-[#FAF6EC]'}`}
          >
            {label}
          </label>
        )}
        {description && (
          <p className={`text-xs ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}>
            {description}
          </p>
        )}
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label || 'Toggle'}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border-2 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${
          checked ? 'border-[#E9A6B7] bg-[#294C36]' : 'border-[#AA8950]/55 bg-[#14231B]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 rounded-full shadow transition-transform duration-200 ${
            checked ? 'translate-x-6 bg-[#F4C8D2]' : 'translate-x-0.5 bg-[#F1E8D2]'
          }`}
        />
      </button>
    </div>
  );
}
