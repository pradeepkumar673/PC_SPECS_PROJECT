import { useMemo } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import NightSceneBacklit from '../originkit/ui/moonlit-petals-base.tsx';
import { FallingPetals } from './FallingPetals.jsx';

function supportsOriginKitScene() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof window.ResizeObserver !== 'function') return false;
  try {
    const probe = document.createElement('canvas');
    const ctx = typeof probe.getContext === 'function' ? probe.getContext('2d') : null;
    return Boolean(
      ctx && typeof ctx.createImageData === 'function' && typeof ctx.createPattern === 'function'
    );
  } catch {
    return false;
  }
}

/**
 * Official OriginKit MoonlitPetals (@originkit moonlit-petals --base) wrapped for full responsive fit,
 * Forest/Sakura theme harmony (#14231B background + #E9A6B7 blossoms + crimson red drifting petals),
 * pointer-events isolation, and JSDOM fallback safety.
 */
export function MoonlitPetals({
  className = '',
  petalCount = 150,
  direction = 'right',
  blossomColor = '#E9A6B7',
  background = 'rgba(20, 35, 27, 0.08)',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const canRenderOriginKit = useMemo(() => supportsOriginKitScene(), []);

  if (!canRenderOriginKit) {
    return (
      <FallingPetals
        className={className}
        petalCount={Math.min(petalCount, 48)}
        showHalo
        testId="moonlit-petals"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      data-testid="moonlit-petals"
      data-reduced-motion={String(reducedMotion)}
      data-originkit="moonlit-petals-base"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none ${className}`}
    >
      <NightSceneBacklit
        blossomColor={blossomColor}
        background={background}
        direction={direction}
        petals={petalCount}
        wind={34}
        glow={16}
        speed={reducedMotion ? 0 : 95}
        scale={100}
        advanced={{
          branchColor: '#2E261F',
          petalColor: '#DC343C',
          highlight: 72,
          crownReach: 100,
          hazeColor: '#203B2B',
          hazeOpacity: 28,
          grain: 3,
          vignette: 22,
          haloSize: 48,
          bokehOpacity: 72,
          bokehSize: 8,
          hover: 55,
        }}
        style={{
          minWidth: 0,
          minHeight: '100%',
          width: '100%',
          height: '100%',
          background: 'transparent',
        }}
      />
    </div>
  );
}
