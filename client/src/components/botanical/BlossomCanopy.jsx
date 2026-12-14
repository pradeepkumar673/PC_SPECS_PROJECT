import canopyClusterUrl from '../../assets/botanical/canopy-cluster.svg';

/**
 * Overhead cherry-blossom canopy using transparent SVG artwork cleanly anchored
 * to the top edge of forest or parchment feature bands.
 */
export function BlossomCanopy({ intensity = 'standard', className = '' }) {
  const opacityClass = intensity === 'subtle' ? 'opacity-60' : 'opacity-90';

  return (
    <div
      aria-hidden="true"
      data-testid="blossom-canopy"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[1] overflow-hidden select-none ${opacityClass} ${className}`}
    >
      <img
        src={canopyClusterUrl}
        alt=""
        decoding="async"
        className="mx-auto h-20 w-full min-w-[640px] object-cover object-top sm:h-28 lg:h-36"
      />
    </div>
  );
}
