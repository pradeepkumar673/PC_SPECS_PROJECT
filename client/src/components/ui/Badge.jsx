const VARIANT_CLASSES = {
  gold: 'border-[#AA8950]/60 bg-[#AA8950]/15 text-[#e5c98f]',
  forest: 'border-[#294C36] bg-[#203B2B] text-[#FAF6EC]',
  moss: 'border-[#718A5D]/60 bg-[#718A5D]/20 text-[#cfe0c0]',
  jade: 'border-[#718A5D]/60 bg-[#718A5D]/20 text-[#cfe0c0]',
  blossom: 'border-[#E9A6B7]/60 bg-[#E9A6B7]/18 text-[#F4C8D2]',
  vermilion: 'border-[#A94C36]/65 bg-[#A94C36]/20 text-[#f0a899]',
  parchment: 'border-[#AA8950]/55 bg-[#F1E8D2] text-[#211F1B]',
  stone: 'border-[#8F9B8A]/45 bg-[#192D21] text-[#C9D2C4]',
  outline: 'border-[#AA8950]/45 bg-transparent text-[#FAF6EC]',
};

export function Badge({ children, variant = 'gold', className = '' }) {
  const style = VARIANT_CLASSES[variant] || VARIANT_CLASSES.gold;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border-[1.5px] px-2.5 py-0.5 text-xs font-bold tracking-wide shadow-[2px_2px_0_rgba(33,31,27,0.55)] ${style} ${className}`}
    >
      {children}
    </span>
  );
}
