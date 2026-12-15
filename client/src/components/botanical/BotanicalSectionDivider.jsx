import { CherryBlossomCluster } from './CherryBlossomCluster.jsx';
import { FallingPetals } from '../fx/FallingPetals.jsx';

const SURFACE_HEX = {
  forest: '#14231B',
  'deep-forest': '#203B2B',
  matrix: '#030805',
  parchment: '#F1E8D2',
  'aged-paper': '#E5D7B9',
  ivory: '#FAF6EC',
  transparent: 'transparent',
};

/**
 * Irregular organic botanical transition linking adjacent Forest and Parchment bands
 * with overhanging dark bark boughs, organic foliage silhouettes, pink sakura blossoms,
 * and optional falling petals.
 */
export function BotanicalSectionDivider({
  from = 'forest',
  to = 'parchment',
  flip = false,
  withPetals = false,
  className = '',
}) {
  const topFill = SURFACE_HEX[from] || SURFACE_HEX.forest;
  const bottomFill = SURFACE_HEX[to] || SURFACE_HEX.parchment;
  const isTopTransparent = topFill === 'transparent';
  const isBottomTransparent = bottomFill === 'transparent';
  const isMatrixEdge =
    from === 'matrix' || to === 'matrix' || isTopTransparent || isBottomTransparent;

  return (
    <div
      aria-hidden="true"
      data-testid="botanical-divider"
      className={`pointer-events-none relative w-full overflow-hidden select-none ${className}`}
      style={isTopTransparent || isBottomTransparent ? undefined : { backgroundColor: topFill }}
    >
      {withPetals && <FallingPetals density="subtle" showHalo={false} />}
      <svg
        viewBox="0 0 1440 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-[1] block h-20 w-full sm:h-28 lg:h-36"
        style={flip ? { transform: 'scaleX(-1)' } : undefined}
        preserveAspectRatio="none"
      >
        {/* Distant woodland contour shadow */}
        <path
          d={
            isBottomTransparent
              ? 'M0,92 C180,114 310,48 480,76 C630,100 760,36 930,66 C1090,94 1255,34 1440,76 L1440,86 C1240,42 1070,100 900,72 C725,44 610,108 460,84 C290,56 160,124 0,104 Z'
              : 'M0,92 C180,114 310,48 480,76 C630,100 760,36 930,66 C1090,94 1255,34 1440,76 L1440,160 L0,160 Z'
          }
          fill={isMatrixEdge ? '#0C1710' : '#203B2B'}
          opacity="0.34"
        />

        {/* Irregular organic silhouette transition (fills upper side when overlapping transparent section) */}
        <path
          d={
            isBottomTransparent
              ? 'M0,0 L1440,0 L1440,86 C1240,42 1070,100 900,72 C725,44 610,108 460,84 C290,56 160,124 0,104 Z'
              : 'M0,104 C160,124 290,56 460,84 C610,108 725,44 900,72 C1070,100 1240,42 1440,86 L1440,160 L0,160 Z'
          }
          fill={isBottomTransparent ? topFill : bottomFill}
        />

        {/* Subtle antique-gold edge highlight */}
        <path
          d="M0,104 C160,124 290,56 460,84 C610,108 725,44 900,72 C1070,100 1240,42 1440,86"
          stroke="#AA8950"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />

        {/* Overhanging timber boughs visually connecting adjacent bands */}
        <path
          d="M-12,56 C105,64 195,90 292,76 C336,70 375,88 418,80 L414,88 C362,98 320,86 270,94 C178,108 88,82 -12,74 Z"
          fill="#211F1B"
        />
        <path
          d="M1452,48 C1340,62 1245,86 1152,70 C1106,62 1068,84 1022,78 L1026,86 C1078,94 1120,80 1168,88 C1265,104 1358,78 1452,66 Z"
          fill="#211F1B"
        />

        {/* Pink cherry-blossom clusters anchored to edge boughs */}
        <CherryBlossomCluster x={150} y={84} scale={0.78} rotate={-10} variant="spray" />
        <CherryBlossomCluster x={335} y={76} scale={0.86} rotate={12} variant="full" />
        <CherryBlossomCluster x={1105} y={74} scale={0.82} rotate={-15} variant="full" />
        <CherryBlossomCluster x={1295} y={66} scale={0.76} rotate={14} variant="spray" />
      </svg>
    </div>
  );
}
