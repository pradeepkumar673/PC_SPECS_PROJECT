import { FallingPetals } from './FallingPetals.jsx';

/**
 * Moonlit forest mist with drifting pink cherry-blossom petals.
 * OriginKit CLI fallback notice: `npx originkit add moonlit-petals` hit the
 * OriginKit daily fetch limit (3 copies/day); this local MIT canvas module provides
 * equivalent reduced-motion and non-blocking hero petal behaviour.
 */
export function MoonlitPetals({ className = '', petalCount = 24 }) {
  return (
    <FallingPetals className={className} petalCount={petalCount} showHalo testId="moonlit-petals" />
  );
}
