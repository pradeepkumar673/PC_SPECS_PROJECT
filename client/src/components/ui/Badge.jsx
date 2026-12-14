const VARIANT_CLASSES = {
  gold: 'border-[#c8a25a]/50 bg-[#c8a25a]/15 text-[#e0bc72]',
  vermilion: 'border-[#b83a2d]/60 bg-[#b83a2d]/15 text-[#ee8b7e]',
  parchment: 'border-[#8a6b32]/40 bg-[#f2e8d2] text-[#171411]',
  jade: 'border-[#4f8f69]/55 bg-[#4f8f69]/15 text-[#92d6ad]',
  stone: 'border-[#8f8574]/40 bg-[#231f1a] text-[#cbbda2]',
  outline: 'border-[#c8a25a]/35 bg-transparent text-[#f2e8d2]',
};

export function Badge({ children, variant = 'gold', className = '' }) {
  const style = VARIANT_CLASSES[variant] || VARIANT_CLASSES.gold;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium tracking-wide ${style} ${className}`}
    >
      {children}
    </span>
  );
}
