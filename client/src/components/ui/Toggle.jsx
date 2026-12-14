export function Toggle({ checked = false, onChange, label, description, disabled = false, id }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-[#f2e8d2]">
            {label}
          </label>
        )}
        {description && <p className="text-xs text-[#8f8574]">{description}</p>}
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
          checked ? 'border-[#e0bc72] bg-[#b83a2d]' : 'border-[#8f8574]/60 bg-[#171411]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 rounded-full bg-[#f2e8d2] shadow transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}
