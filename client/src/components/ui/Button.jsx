import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'border-[#AA8950] bg-[#AA8950] text-[#14231B] shadow-[0_6px_18px_-6px_rgba(170,137,80,0.45)] hover:bg-[#cfa968] hover:border-[#cfa968] active:translate-y-px',
  secondary:
    'border-[#AA8950]/55 bg-[#203B2B] text-[#FAF6EC] hover:border-[#E9A6B7]/70 hover:bg-[#294C36] active:translate-y-px',
  forest:
    'border-[#14231B] bg-[#14231B] text-[#FAF6EC] hover:bg-[#203B2B] hover:border-[#AA8950]/65 active:translate-y-px',
  parchment:
    'border-[#AA8950]/70 bg-[#F1E8D2] text-[#211F1B] hover:bg-[#FAF6EC] hover:border-[#AA8950] active:translate-y-px',
  ghost:
    'border-transparent bg-transparent text-[#FAF6EC] hover:border-[#AA8950]/35 hover:bg-[#203B2B]/65 active:translate-y-px',
  danger:
    'border-[#A94C36] bg-[#A94C36] text-[#FAF6EC] hover:bg-[#bf5a42] hover:border-[#bf5a42] active:translate-y-px',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-6 text-sm gap-2.5',
};

const ICON_SIZE_CLASSES = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  leftIcon: LeftIcon = null,
  rightIcon: RightIcon = null,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading;
  const vClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex cursor-pointer items-center justify-center rounded-lg border font-semibold tracking-wide transition duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${vClass} ${sClass} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{children}</span>
      {!loading && RightIcon && <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </button>
  );
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'secondary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading;
  const vClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary;
  const sClass = ICON_SIZE_CLASSES[size] || ICON_SIZE_CLASSES.md;

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={isDisabled}
      className={`inline-flex cursor-pointer items-center justify-center rounded-lg border transition duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${vClass} ${sClass} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
