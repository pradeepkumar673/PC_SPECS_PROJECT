import heroBranchLeftUrl from '../../assets/botanical/hero-branch-left.svg';
import heroBranchRightUrl from '../../assets/botanical/hero-branch-right.svg';
import canopyClusterUrl from '../../assets/botanical/canopy-cluster.svg';
import {
  CherryBlossomBud,
  CherryBlossomCluster,
  CherryBlossomFlower,
} from './CherryBlossomCluster.jsx';

/**
 * Deep woodland canopy branches, hanging pink cherry blossoms, and atmospheric
 * forest lighting framing the footer without blocking pointer interaction.
 */
export function BotanicalFooterBranches({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      data-testid="botanical-footer-branches"
      className={`pointer-events-none absolute inset-x-0 top-0 z-0 h-56 overflow-hidden select-none sm:h-64 ${className}`}
    >
      {/* Atmospheric twilight forest & warm sakura rim lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(41, 76, 54, 0.34), transparent 75%), radial-gradient(circle at 12% 18%, rgba(233, 166, 183, 0.14), transparent 44%), radial-gradient(circle at 88% 18%, rgba(170, 137, 80, 0.12), transparent 42%)',
        }}
      />

      {/* Overhead cherry-blossom & woodland foliage canopy */}
      <img
        src={canopyClusterUrl}
        alt=""
        decoding="async"
        className="w-full min-w-[720px] object-cover object-top opacity-60"
      />

      {/* Left & right curved bark branches */}
      <img
        src={heroBranchLeftUrl}
        alt=""
        decoding="async"
        className="absolute -top-4 -left-10 w-56 max-w-none opacity-85 sm:w-80 lg:w-[26rem]"
      />
      <img
        src={heroBranchRightUrl}
        alt=""
        decoding="async"
        className="absolute -top-4 -right-10 w-56 max-w-none opacity-85 sm:w-80 lg:w-[26rem]"
      />

      {/* Hanging pink cherry-blossom tendrils along the upper woodland arch */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 h-52 w-full opacity-95 sm:h-60"
      >
        <path
          d="M115,0 C118,46 106,88 122,138 M265,0 C258,36 274,68 262,102 M1185,0 C1192,40 1176,78 1188,116 M1332,0 C1324,52 1340,94 1326,144"
          fill="none"
          stroke="#2E261F"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <CherryBlossomCluster x={122} y={132} scale={0.95} rotate={18} variant="spray" />
        <CherryBlossomFlower x={115} y={64} scale={0.72} rotate={-14} tone="soft" />
        <CherryBlossomCluster x={262} y={96} scale={0.82} rotate={-12} variant="full" />
        <CherryBlossomBud x={268} y={54} scale={0.85} rotate={16} />

        <CherryBlossomCluster x={1188} y={110} scale={0.85} rotate={14} variant="spray" />
        <CherryBlossomFlower x={1184} y={56} scale={0.7} rotate={24} tone="blossom" />
        <CherryBlossomCluster x={1326} y={138} scale={0.98} rotate={-16} variant="full" />
        <CherryBlossomBud x={1332} y={76} scale={0.88} rotate={-20} />
      </svg>
    </div>
  );
}
