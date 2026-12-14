import { CherryBlossomCluster } from './CherryBlossomCluster.jsx';

/**
 * Irregular organic botanical section transition linking Dark Forest (#14231B/#203B2B)
 * and Parchment (#F1E8D2) bands cleanly—combining foliage silhouettes, sweeping bark limbs,
 * and pink cherry-blossom clusters inspired by The Ancient Magus' Bride editorial transitions.
 */
export function BotanicalDivider({
  from = 'forest',
  to = 'parchment',
  flip = false,
  className = '',
}) {
  const topFill = from === 'parchment' ? '#F1E8D2' : from === 'deep-forest' ? '#203B2B' : '#14231B';
  const bottomFill = to === 'parchment' ? '#F1E8D2' : to === 'deep-forest' ? '#203B2B' : '#14231B';

  return (
    <div
      aria-hidden="true"
      data-testid="botanical-divider"
      className={`pointer-events-none relative w-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: topFill }}
    >
      <svg
        viewBox="0 0 1440 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-20 w-full sm:h-28 lg:h-36"
        style={flip ? { transform: 'scaleX(-1)' } : undefined}
        preserveAspectRatio="none"
      >
        {/* Irregular organic silhouette transition */}
        <path
          d="M0,104 C160,124 290,56 460,84 C610,108 725,44 900,72 C1070,100 1240,42 1440,86 L1440,160 L0,160 Z"
          fill={bottomFill}
        />

        {/* Subtle moss-green / antique-gold ridge accent */}
        <path
          d="M0,104 C160,124 290,56 460,84 C610,108 725,44 900,72 C1070,100 1240,42 1440,86"
          stroke="#AA8950"
          strokeOpacity="0.42"
          strokeWidth="1.5"
        />

        {/* Deep woodland foreground silhouette branches entering from both edges */}
        <path
          d="M-10,56 C105,64 195,90 292,76 C336,70 375,88 418,80 L414,88 C362,98 320,86 270,94 C178,108 88,82 -10,74 Z"
          fill="#211F1B"
        />
        <path
          d="M1450,48 C1340,62 1245,86 1152,70 C1106,62 1068,84 1022,78 L1026,86 C1078,94 1120,80 1168,88 C1265,104 1358,78 1450,66 Z"
          fill="#211F1B"
        />

        {/* Blossom clusters anchored to the left & right overhanging boughs */}
        <CherryBlossomCluster x={150} y={84} scale={0.78} rotate={-10} variant="spray" />
        <CherryBlossomCluster x={335} y={76} scale={0.86} rotate={12} variant="full" />
        <CherryBlossomCluster x={1105} y={74} scale={0.82} rotate={-15} variant="full" />
        <CherryBlossomCluster x={1295} y={66} scale={0.76} rotate={14} variant="spray" />
      </svg>
    </div>
  );
}
