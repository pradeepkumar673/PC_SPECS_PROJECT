const STATUS_CONFIG = {
  online: {
    dot: 'bg-[#718A5D]',
    ring: 'ring-[#718A5D]/35',
    text: 'text-[#b7cfa3]',
    defaultLabel: 'Operational',
  },
  verified: {
    dot: 'bg-[#718A5D]',
    ring: 'ring-[#718A5D]/35',
    text: 'text-[#b7cfa3]',
    defaultLabel: 'Verified',
  },
  warning: {
    dot: 'bg-[#AA8950]',
    ring: 'ring-[#AA8950]/35',
    text: 'text-[#e5c98f]',
    defaultLabel: 'Needs Review',
  },
  danger: {
    dot: 'bg-[#A94C36]',
    ring: 'ring-[#A94C36]/35',
    text: 'text-[#e89888]',
    defaultLabel: 'Unavailable',
  },
  blossom: {
    dot: 'bg-[#E9A6B7]',
    ring: 'ring-[#E9A6B7]/35',
    text: 'text-[#F4C8D2]',
    defaultLabel: 'Featured',
  },
  neutral: {
    dot: 'bg-[#8F9B8A]',
    ring: 'ring-[#8F9B8A]/30',
    text: 'text-[#C9D2C4]',
    defaultLabel: 'Neutral',
  },
};

export function StatusIndicator({ status = 'neutral', label, className = '' }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.neutral;
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-medium ${cfg.text} ${className}`}>
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ring-4 ${cfg.dot} ${cfg.ring}`} />
      <span>{label || cfg.defaultLabel}</span>
    </span>
  );
}
