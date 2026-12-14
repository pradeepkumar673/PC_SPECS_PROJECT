import heroBranchLeftUrl from '../../assets/botanical/hero-branch-left.svg';
import heroBranchRightUrl from '../../assets/botanical/hero-branch-right.svg';
import canopyClusterUrl from '../../assets/botanical/canopy-cluster.svg';

/**
 * Deep woodland canopy branches framing the footer cleanly with textured bark and pink blossoms.
 */
export function BotanicalFooterBranches({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      data-testid="botanical-footer-branches"
      className={`pointer-events-none absolute inset-x-0 top-0 z-0 h-44 overflow-hidden select-none sm:h-52 ${className}`}
    >
      <img
        src={canopyClusterUrl}
        alt=""
        decoding="async"
        className="w-full min-w-[720px] object-cover object-top opacity-45"
      />
      <img
        src={heroBranchLeftUrl}
        alt=""
        decoding="async"
        className="absolute -top-3 -left-8 w-52 max-w-none opacity-80 sm:w-72 lg:w-96"
      />
      <img
        src={heroBranchRightUrl}
        alt=""
        decoding="async"
        className="absolute -top-3 -right-8 w-52 max-w-none opacity-80 sm:w-72 lg:w-96"
      />
    </div>
  );
}
