import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

const DROPPED_BLOSSOMS = [
  {
    id: 0,
    left: '12%',
    fx: '-18px',
    fy: '76px',
    fr1: '-45deg',
    fr2: '-125deg',
    delay: '0ms',
    size: 15,
    kind: 'flower',
    tone: '#E9A6B7',
  },
  {
    id: 1,
    left: '28%',
    fx: '12px',
    fy: '92px',
    fr1: '35deg',
    fr2: '115deg',
    delay: '55ms',
    size: 12,
    kind: 'petal',
    tone: '#DC343C',
  },
  {
    id: 2,
    left: '46%',
    fx: '-10px',
    fy: '104px',
    fr1: '-30deg',
    fr2: '-95deg',
    delay: '30ms',
    size: 16,
    kind: 'flower',
    tone: '#F4C8D2',
  },
  {
    id: 3,
    left: '63%',
    fx: '16px',
    fy: '84px',
    fr1: '50deg',
    fr2: '145deg',
    delay: '85ms',
    size: 11,
    kind: 'petal',
    tone: '#B9242E',
  },
  {
    id: 4,
    left: '78%',
    fx: '-14px',
    fy: '96px',
    fr1: '-40deg',
    fr2: '-110deg',
    delay: '45ms',
    size: 15,
    kind: 'flower',
    tone: '#E9A6B7',
  },
  {
    id: 5,
    left: '90%',
    fx: '20px',
    fy: '72px',
    fr1: '65deg',
    fr2: '160deg',
    delay: '105ms',
    size: 12,
    kind: 'petal',
    tone: '#A94C36',
  },
  {
    id: 6,
    left: '36%',
    fx: '22px',
    fy: '66px',
    fr1: '28deg',
    fr2: '98deg',
    delay: '130ms',
    size: 13,
    kind: 'flower',
    tone: '#FAF6EC',
  },
];

function TinySakuraFlower({ size, tone }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className="overflow-visible">
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="12"
          cy="6.2"
          rx="3.1"
          ry="4.8"
          fill={tone}
          stroke="#211F1B"
          strokeWidth="0.9"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
      <circle cx="12" cy="12" r="2.1" fill="#AA8950" stroke="#211F1B" strokeWidth="0.7" />
    </svg>
  );
}

function TinySakuraPetal({ size, tone }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} className="overflow-visible">
      <path
        d="M8 1.5 C12 4 12.5 10.5 8 14.5 C3.5 10.5 4 4 8 1.5 Z"
        fill={tone}
        stroke="#211F1B"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Drops animated pink cherry-blossom flowers & petals whenever a dropdown menu opens.
 * Non-blocking (pointer-events-none) and honors prefers-reduced-motion cleanly.
 */
export function DropdownBlossomShower({ active, burstKey = 0 }) {
  const reducedMotion = usePrefersReducedMotion();

  if (!active || reducedMotion) return null;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      data-testid="dropdown-blossom-shower"
      className="pointer-events-none absolute inset-x-0 top-2 z-50 h-28 overflow-visible select-none"
    >
      {DROPPED_BLOSSOMS.map((item) => (
        <span
          key={item.id}
          style={{
            left: item.left,
            '--fx': item.fx,
            '--fy': item.fy,
            '--fr1': item.fr1,
            '--fr2': item.fr2,
            animationDelay: item.delay,
          }}
          className="dropdown-flower-drop absolute top-0 inline-block"
        >
          {item.kind === 'flower' ? (
            <TinySakuraFlower size={item.size} tone={item.tone} />
          ) : (
            <TinySakuraPetal size={item.size} tone={item.tone} />
          )}
        </span>
      ))}
    </div>
  );
}
