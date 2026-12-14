import heroBranchLeftUrl from '../../assets/botanical/hero-branch-left.svg';
import heroBranchRightUrl from '../../assets/botanical/hero-branch-right.svg';
import { BotanicalBranch } from './BotanicalBranch.jsx';

/**
 * Multi-layered hero botanical branch framing combining distant silhouette limbs
 * with high-detail transparent timber & pink cherry-blossom SVG assets that bleed
 * cleanly past viewport boundaries without causing horizontal scroll.
 */
export function BotanicalHeroBranches({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      data-testid="botanical-hero-branches"
      className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none ${className}`}
    >
      {/* Distant woodland canopy background layer */}
      <BotanicalBranch
        placement="top-left"
        depth="background"
        className="absolute -top-4 -left-10 h-44 w-72 sm:h-60 sm:w-96 lg:h-72 lg:w-[32rem]"
      />
      <BotanicalBranch
        placement="top-right"
        depth="background"
        className="absolute -top-4 -right-10 h-44 w-72 sm:h-60 sm:w-96 lg:h-72 lg:w-[32rem]"
      />

      {/* Foreground gnarled timber branches with pink cherry blossoms */}
      <img
        src={heroBranchLeftUrl}
        alt=""
        decoding="async"
        className="absolute -top-2 -left-8 w-56 max-w-none opacity-95 sm:-left-6 sm:w-80 md:w-[26rem] lg:w-[34rem]"
      />
      <img
        src={heroBranchRightUrl}
        alt=""
        decoding="async"
        className="absolute -top-2 -right-8 w-52 max-w-none opacity-90 sm:-right-6 sm:w-76 md:w-[25rem] lg:w-[32rem]"
      />
    </div>
  );
}
