import {
  CherryBlossomBud,
  CherryBlossomCluster,
  CherryBlossomFlower,
} from './CherryBlossomCluster.jsx';

/**
 * Large organic gnarled tree branches with textured dark bark, background
 * forest foliage silhouettes, and anchored pink cherry-blossom clusters.
 * Strictly non-interactive background/foreground framing layers.
 */
export function BotanicalBranch({ placement = 'top-left', depth = 'foreground', className = '' }) {
  const isRight = placement.includes('right');
  const isBottom = placement.includes('bottom');
  const depthStyle =
    depth === 'background'
      ? 'opacity-45 blur-[0.6px]'
      : depth === 'midground'
        ? 'opacity-75'
        : 'opacity-95';

  const transformParts = [];
  if (isRight) transformParts.push('scaleX(-1)');
  if (isBottom) transformParts.push('scaleY(-1)');
  const flipTransform = transformParts.length ? transformParts.join(' ') : undefined;

  return (
    <div
      aria-hidden="true"
      data-testid={`botanical-branch-${placement}-${depth}`}
      className={`pointer-events-none overflow-hidden select-none ${depthStyle} ${className}`}
    >
      <svg
        viewBox="0 0 640 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        style={flipTransform ? { transform: flipTransform } : undefined}
        preserveAspectRatio="xMinYMin slice"
      >
        <defs>
          <linearGradient id={`bark-${placement}-${depth}`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#14231B" />
            <stop offset="48%" stopColor="#211F1B" />
            <stop offset="100%" stopColor="#2B241E" />
          </linearGradient>
        </defs>

        {/* Organic dark foliage canopy silhouettes behind branch */}
        <path
          d="M-20,-10 C45,12 95,46 155,34 C205,24 245,62 308,42 C355,27 380,68 438,52 C400,12 315,-12 220,-18 Z"
          fill="#14231B"
          opacity="0.58"
        />
        <path
          d="M25,18 C75,58 135,74 195,52 C240,36 270,84 335,72 C295,98 228,105 168,88 C108,112 52,92 10,64 Z"
          fill="#203B2B"
          opacity="0.42"
        />

        {/* Primary gnarled timber limb */}
        <path
          d="M-24,38 C46,42 108,58 168,82 C228,106 294,102 356,126 C408,146 462,138 524,162 C558,175 588,166 616,154 L608,148 C568,158 532,158 486,140 C432,118 378,128 326,100 C258,64 192,68 128,40 C76,18 22,12 -24,10 Z"
          fill={`url(#bark-${placement}-${depth})`}
        />

        {/* Secondary sweeping fork & slender sakura twigs */}
        <path
          d="M148,74 C178,108 192,150 242,178 C278,198 318,196 352,216 L346,220 C306,204 268,205 232,184 C178,152 162,110 132,78 Z"
          fill="#211F1B"
        />
        <path
          d="M286,98 C326,76 372,72 414,48 C432,38 456,34 476,42 L470,46 C446,40 426,48 402,62 C364,84 328,88 294,108 Z"
          fill="#211F1B"
        />
        <path
          d="M412,132 C432,156 446,186 482,202 M205,94 C226,64 252,44 282,36 M84,50 C102,94 98,136 124,164"
          stroke="#211F1B"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Textured bark furrows & subtle antique-gold rim highlight */}
        <path
          d="M12,24 C68,28 118,46 172,69 M188,78 C242,96 296,96 348,116 M372,126 C424,138 468,136 512,151"
          stroke="#AA8950"
          strokeWidth="1.2"
          strokeOpacity="0.28"
          strokeLinecap="round"
        />
        <path
          d="M36,36 C82,45 124,62 162,76 M236,92 C264,100 288,102 316,112 M168,106 C188,132 206,154 236,172"
          stroke="#14231B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Attached dark foliage leaf tufts along bark forks */}
        <path d="M126,68 C108,58 98,74 114,82 Z" fill="#294C36" />
        <path d="M312,92 C328,74 344,82 332,98 Z" fill="#294C36" />
        <path d="M474,148 C492,132 508,140 496,154 Z" fill="#203B2B" />

        {/* Pink cherry-blossom clusters anchored along twigs */}
        <CherryBlossomCluster x={122} y={154} scale={0.92} rotate={-14} variant="spray" />
        <CherryBlossomCluster x={274} y={40} scale={0.86} rotate={10} variant="full" />
        <CherryBlossomCluster x={344} y={208} scale={0.98} rotate={18} variant="full" />
        <CherryBlossomCluster x={464} y={46} scale={0.9} rotate={-12} variant="spray" />
        <CherryBlossomCluster x={486} y={196} scale={0.84} rotate={24} variant="full" />
        <CherryBlossomCluster x={586} y={150} scale={1.06} rotate={8} variant="full" />

        {/* Sparse stray flowers & buds on small outer twigs */}
        <CherryBlossomFlower x={208} y={66} scale={0.72} rotate={-25} tone="soft" />
        <CherryBlossomFlower x={392} y={118} scale={0.8} rotate={15} tone="blossom" />
        <CherryBlossomBud x={534} y={128} scale={0.95} rotate={22} />
      </svg>
    </div>
  );
}
