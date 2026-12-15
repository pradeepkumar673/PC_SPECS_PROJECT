import {
  CherryBlossomBud,
  CherryBlossomCluster,
  CherryBlossomFlower,
} from './CherryBlossomCluster.jsx';
import { FallingPetals } from '../fx/FallingPetals.jsx';

const SURFACE_HEX = {
  forest: '#14231B',
  'deep-forest': '#203B2B',
  matrix: '#030805',
  parchment: '#F1E8D2',
  'aged-paper': '#E5D7B9',
  ivory: '#FAF6EC',
};

/**
 * Irregular organic botanical transition linking adjacent Forest, Parchment, and Matrix bands
 * with continuous left-to-right interwoven bark boughs, full-span pink sakura blossom garlands,
 * delicate drifted petals, and optional falling petals.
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
  const isMatrixEdge = from === 'matrix' || to === 'matrix';

  return (
    <div
      aria-hidden="true"
      data-testid="botanical-divider"
      className={`pointer-events-none relative w-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: topFill }}
    >
      {withPetals && <FallingPetals density={isMatrixEdge ? 'lush' : 'subtle'} showHalo={false} />}
      <svg
        viewBox="0 0 1440 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-[1] block h-24 w-full sm:h-32 lg:h-40"
        style={flip ? { transform: 'scaleX(-1)' } : undefined}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="flowerGarlandMist" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E9A6B7" stopOpacity="0.24" />
            <stop offset="28%" stopColor="#F4C8D2" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#E9A6B7" stopOpacity="0.4" />
            <stop offset="72%" stopColor="#F4C8D2" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#E9A6B7" stopOpacity="0.24" />
          </linearGradient>
        </defs>

        {/* Distant woodland contour shadow */}
        <path
          d="M0,92 C180,114 310,48 480,76 C630,100 760,36 930,66 C1090,94 1255,34 1440,76 L1440,160 L0,160 Z"
          fill={isMatrixEdge ? '#08120C' : '#203B2B'}
          opacity="0.38"
        />

        {/* Irregular organic silhouette transition */}
        <path
          d="M0,104 C160,124 290,56 460,84 C610,108 725,44 900,72 C1070,100 1240,42 1440,86 L1440,160 L0,160 Z"
          fill={bottomFill}
        />

        {/* Soft glowing left-to-right blossom seam mist bridging adjacent bands */}
        <path
          d="M0,104 C160,124 290,56 460,84 C610,108 725,44 900,72 C1070,100 1240,42 1440,86"
          stroke="url(#flowerGarlandMist)"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Subtle antique-gold edge highlight */}
        <path
          d="M0,104 C160,124 290,56 460,84 C610,108 725,44 900,72 C1070,100 1240,42 1440,86"
          stroke="#AA8950"
          strokeOpacity="0.42"
          strokeWidth="1.5"
        />

        {/* Continuous interwoven dark-bark bough arching cleanly from left to right */}
        <path
          d="M-16,66 C130,86 270,58 430,82 C570,102 680,58 845,76 C1015,94 1185,52 1456,76 L1456,88 C1190,64 1020,106 848,88 C682,70 572,114 428,94 C268,70 128,98 -16,78 Z"
          fill="#211F1B"
        />
        {/* Secondary delicate branchlets weaving through center & shoulders */}
        <path
          d="M220,76 C290,48 355,54 415,82 M530,86 C605,52 675,46 742,74 M875,78 C950,50 1025,52 1098,76 M1210,70 C1275,46 1340,48 1400,72"
          fill="none"
          stroke="#211F1B"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Foliage accent leaves anchored along the full branch span */}
        <path d="M108,74 C96,62 114,54 126,68 C120,76 112,77 108,74 Z" fill="#294C36" />
        <path d="M475,86 C468,72 486,66 496,80 C489,88 481,89 475,86 Z" fill="#203B2B" />
        <path d="M726,72 C718,58 738,54 748,68 C740,75 732,76 726,72 Z" fill="#294C36" />
        <path d="M982,76 C974,62 994,58 1004,72 C996,79 988,80 982,76 Z" fill="#203B2B" />
        <path d="M1325,68 C1316,54 1336,50 1346,64 C1338,71 1330,72 1325,68 Z" fill="#294C36" />

        {/* Continuous Left-to-Right Pink Cherry-Blossom Garland */}
        <CherryBlossomCluster x={72} y={76} scale={0.78} rotate={-12} variant="spray" />
        <CherryBlossomCluster x={205} y={78} scale={0.86} rotate={8} variant="full" />
        <CherryBlossomCluster x={352} y={72} scale={0.8} rotate={-10} variant="spray" />
        <CherryBlossomCluster x={498} y={88} scale={0.92} rotate={14} variant="full" />
        <CherryBlossomCluster x={638} y={74} scale={0.84} rotate={-8} variant="full" />
        <CherryBlossomCluster x={774} y={72} scale={0.9} rotate={12} variant="full" />
        <CherryBlossomCluster x={918} y={82} scale={0.82} rotate={-14} variant="spray" />
        <CherryBlossomCluster x={1062} y={74} scale={0.88} rotate={10} variant="full" />
        <CherryBlossomCluster x={1210} y={72} scale={0.82} rotate={-10} variant="spray" />
        <CherryBlossomCluster x={1358} y={72} scale={0.86} rotate={14} variant="full" />

        {/* Extra single blossoms & drifting pink petals weaving the gaps edge-to-edge */}
        <CherryBlossomFlower x={140} y={88} scale={0.62} rotate={24} tone="soft" />
        <CherryBlossomBud x={280} y={64} scale={0.85} rotate={-25} />
        <CherryBlossomFlower x={428} y={96} scale={0.58} rotate={-18} tone="blossom" />
        <CherryBlossomBud x={570} y={68} scale={0.82} rotate={22} />
        <CherryBlossomFlower x={706} y={92} scale={0.65} rotate={18} tone="soft" />
        <CherryBlossomFlower x={848} y={86} scale={0.6} rotate={-24} tone="blossom" />
        <CherryBlossomBud x={990} y={66} scale={0.85} rotate={26} />
        <CherryBlossomFlower x={1136} y={84} scale={0.64} rotate={-15} tone="soft" />
        <CherryBlossomBud x={1282} y={62} scale={0.82} rotate={-20} />

        {/* Subtle drifting petals floating smoothly across left-to-right */}
        <path
          d="M312,118 C318,113 326,115 322,122 C317,125 310,122 312,118 Z"
          fill="#F4C8D2"
          opacity="0.82"
        />
        <path
          d="M548,124 C554,119 562,121 558,128 C553,131 546,128 548,124 Z"
          fill="#E9A6B7"
          opacity="0.78"
        />
        <path
          d="M684,46 C690,41 698,43 694,50 C689,53 682,50 684,46 Z"
          fill="#F4C8D2"
          opacity="0.8"
        />
        <path
          d="M892,116 C898,111 906,113 902,120 C897,123 890,120 892,116 Z"
          fill="#E9A6B7"
          opacity="0.78"
        />
        <path
          d="M1176,114 C1182,109 1190,111 1186,118 C1181,121 1174,118 1176,114 Z"
          fill="#F4C8D2"
          opacity="0.82"
        />
      </svg>
    </div>
  );
}
