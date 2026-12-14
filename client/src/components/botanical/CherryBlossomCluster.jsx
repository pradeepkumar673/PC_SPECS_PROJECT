/**
 * Reusable 5-petal sakura blossom & bud clusters rendered strictly with
 * multi-layered SVG paths (no circles/emoji/generic icons).
 * Colors stay strictly botanical pink (#E9A6B7 / #F4C8D2) with antique-gold
 * stamens (#AA8950) and vermilion/forest calyces (#A94C36 / #203B2B).
 */
export function CherryBlossomFlower({ x = 0, y = 0, scale = 1, rotate = 0, tone = 'blossom' }) {
  const outerFill = tone === 'soft' ? '#F4C8D2' : '#E9A6B7';
  const innerShade = tone === 'soft' ? '#E9A6B7' : '#D5879C';

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Five notched sakura petals */}
      {[0, 72, 144, 216, 288].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path
            d="M0,0 C-5.5,-5 -8.5,-15 -3.5,-21 C-1.5,-23 -0.4,-20.5 0,-18.5 C0.4,-20.5 1.5,-23 3.5,-21 C8.5,-15 5.5,-5 0,0 Z"
            fill={outerFill}
            stroke="#C97B90"
            strokeWidth="0.45"
          />
          <path
            d="M0,-2 C-2.2,-6 -2.6,-11 -0.6,-14 C0.4,-11.2 1.8,-6.2 0,-2 Z"
            fill={innerShade}
            opacity="0.65"
          />
        </g>
      ))}
      {/* Floral core & delicate stamens */}
      <path
        d="M-2.2,-1.5 Q0,-3.2 2.2,-1.5 Q3,1.5 0,2.8 Q-3,1.5 -2.2,-1.5 Z"
        fill="#A94C36"
        opacity="0.88"
      />
      {[18, 65, 118, 172, 224, 278, 326].map((stamenAngle) => (
        <g key={stamenAngle} transform={`rotate(${stamenAngle})`}>
          <path d="M0,-1.8 L0,-7.4" stroke="#F4C8D2" strokeWidth="0.65" strokeLinecap="round" />
          <path d="M-0.9,-8.2 L0.9,-8.2 L0.5,-7 L-0.5,-7 Z" fill="#AA8950" />
        </g>
      ))}
    </g>
  );
}

export function CherryBlossomBud({ x = 0, y = 0, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Forest-green calyx */}
      <path d="M-3,3 C-3.2,-1 -1.5,-3 0,-4 C1.5,-3 3.2,-1 3,3 L0,5 Z" fill="#294C36" />
      {/* Plump folded pink bud */}
      <path
        d="M0,1 C-4.2,-1 -4.6,-8.5 0,-13.5 C4.6,-8.5 4.2,-1 0,1 Z"
        fill="#E9A6B7"
        stroke="#C97B90"
        strokeWidth="0.5"
      />
      <path d="M0,-1 C-1.8,-4 -1.6,-8.5 0,-12 C1.4,-8 1.2,-4 0,-1 Z" fill="#F4C8D2" opacity="0.7" />
    </g>
  );
}

export function CherryBlossomCluster({
  x = 0,
  y = 0,
  scale = 1,
  rotate = 0,
  variant = 'full',
  className = '',
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`} className={className}>
      {/* Fine dark woodland twiglets & small forest sprout leaves behind flowers */}
      <path
        d="M-22,12 C-10,5 4,2 20,-4 M-4,4 C-8,-6 -10,-14 -6,-22 M6,1 C12,8 19,12 27,10"
        fill="none"
        stroke="#211F1B"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M-12,7 C-20,0 -25,4 -21,12 C-16,13 -12,10 -12,7 Z" fill="#294C36" opacity="0.92" />
      <path d="M14,2 C22,-4 29,0 24,8 C19,9 15,6 14,2 Z" fill="#203B2B" opacity="0.92" />

      {/* Clustered cherry blossoms attached directly to twigs */}
      <CherryBlossomFlower x={-14} y={6} scale={0.78} rotate={-18} tone="soft" />
      <CherryBlossomFlower x={4} y={-2} scale={1.04} rotate={12} tone="blossom" />
      <CherryBlossomFlower x={20} y={5} scale={0.72} rotate={34} tone="soft" />
      {variant === 'full' && (
        <>
          <CherryBlossomFlower x={-5} y={-16} scale={0.84} rotate={-32} tone="blossom" />
          <CherryBlossomBud x={25} y={-6} scale={0.9} rotate={24} />
          <CherryBlossomBud x={-23} y={-5} scale={0.85} rotate={-40} />
        </>
      )}
      {variant === 'spray' && (
        <>
          <CherryBlossomBud x={13} y={-14} scale={0.95} rotate={18} />
          <CherryBlossomBud x={-20} y={14} scale={0.8} rotate={-55} />
        </>
      )}
    </g>
  );
}
