import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

/**
 * Sitewide atmospheric woodland clouds & drifting mist ribbons spanning every route.
 * Positioned fixed with pointer-events-none so dreamy translucent mist glides gracefully
 * across forest skies, parchment cards, and tree canopies without obstructing readability or clicks.
 */
export function AmbientCloudLayer() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      data-testid="ambient-cloud-layer"
      data-reduced-motion={String(reducedMotion)}
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden select-none"
    >
      {/* Soft top sky atmospheric haze */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 22% 8%, rgba(250, 246, 236, 0.14), transparent 72%), radial-gradient(ellipse 75% 60% at 82% 16%, rgba(244, 200, 210, 0.1), transparent 70%)',
        }}
      />

      {/* Cloud Bank 1 — Upper Sky Drifting Cloud Cluster (Left -> Right) */}
      <div
        className={`pointer-events-none absolute top-[7%] -left-[22%] w-[640px] opacity-65 sm:w-[860px] ${
          reducedMotion ? '' : 'ambient-cloud-drift-right'
        }`}
      >
        <svg viewBox="0 0 800 220" fill="none" className="h-auto w-full overflow-visible">
          <defs>
            <filter id="cloudSoftBlurA" x="-15%" y="-25%" width="130%" height="150%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <g filter="url(#cloudSoftBlurA)">
            <ellipse cx="220" cy="126" rx="160" ry="44" fill="#FAF6EC" fillOpacity="0.16" />
            <ellipse cx="330" cy="106" rx="130" ry="52" fill="#FAF6EC" fillOpacity="0.2" />
            <ellipse cx="450" cy="118" rx="145" ry="42" fill="#F4C8D2" fillOpacity="0.12" />
            <ellipse cx="560" cy="134" rx="115" ry="34" fill="#FAF6EC" fillOpacity="0.14" />
          </g>
          {/* Sleek anime wind-wisp ribbon accents */}
          <rect x="110" y="138" width="160" height="8" rx="4" fill="#FAF6EC" fillOpacity="0.12" />
          <rect x="460" y="92" width="110" height="6" rx="3" fill="#F4C8D2" fillOpacity="0.14" />
        </svg>
      </div>

      {/* Cloud Bank 2 — Mid-Horizon Counter-Drifting Mist Veil (Right -> Left) */}
      <div
        className={`pointer-events-none absolute top-[34%] -right-[20%] w-[680px] opacity-60 sm:w-[920px] ${
          reducedMotion ? '' : 'ambient-cloud-drift-left'
        }`}
      >
        <svg viewBox="0 0 860 240" fill="none" className="h-auto w-full overflow-visible">
          <defs>
            <filter id="cloudSoftBlurB" x="-15%" y="-25%" width="130%" height="150%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </defs>
          <g filter="url(#cloudSoftBlurB)">
            <ellipse cx="240" cy="130" rx="175" ry="40" fill="#E5D7B9" fillOpacity="0.14" />
            <ellipse cx="410" cy="108" rx="165" ry="54" fill="#FAF6EC" fillOpacity="0.16" />
            <ellipse cx="585" cy="126" rx="180" ry="44" fill="#F4C8D2" fillOpacity="0.11" />
            <ellipse cx="705" cy="142" rx="110" ry="32" fill="#FAF6EC" fillOpacity="0.12" />
          </g>
          <rect x="175" y="148" width="190" height="7" rx="3.5" fill="#FAF6EC" fillOpacity="0.1" />
          <rect x="520" y="88" width="135" height="6" rx="3" fill="#AA8950" fillOpacity="0.12" />
        </svg>
      </div>

      {/* Cloud Bank 3 — Gentle Center-Left Puffy Cloud Drift */}
      <div
        className={`pointer-events-none absolute top-[58%] -left-[18%] hidden w-[620px] opacity-55 md:block ${
          reducedMotion ? '' : 'ambient-cloud-drift-right-slow'
        }`}
      >
        <svg viewBox="0 0 760 200" fill="none" className="h-auto w-full overflow-visible">
          <defs>
            <filter id="cloudSoftBlurC" x="-15%" y="-25%" width="130%" height="150%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          <g filter="url(#cloudSoftBlurC)">
            <ellipse cx="210" cy="112" rx="145" ry="38" fill="#FAF6EC" fillOpacity="0.15" />
            <ellipse cx="360" cy="96" rx="150" ry="46" fill="#F4C8D2" fillOpacity="0.1" />
            <ellipse cx="515" cy="116" rx="130" ry="34" fill="#FAF6EC" fillOpacity="0.13" />
          </g>
          <rect x="290" y="132" width="145" height="6" rx="3" fill="#FAF6EC" fillOpacity="0.11" />
        </svg>
      </div>

      {/* Cloud Bank 4 — Lower Canopy Woodland Mist Shelf */}
      <div
        className={`pointer-events-none absolute -right-[16%] bottom-[6%] w-[720px] opacity-60 sm:w-[980px] ${
          reducedMotion ? '' : 'ambient-cloud-drift-left-slow'
        }`}
      >
        <svg viewBox="0 0 920 220" fill="none" className="h-auto w-full overflow-visible">
          <defs>
            <filter id="cloudSoftBlurD" x="-15%" y="-25%" width="130%" height="150%">
              <feGaussianBlur stdDeviation="20" />
            </filter>
          </defs>
          <g filter="url(#cloudSoftBlurD)">
            <ellipse cx="235" cy="134" rx="185" ry="44" fill="#FAF6EC" fillOpacity="0.14" />
            <ellipse cx="445" cy="118" rx="195" ry="52" fill="#E5D7B9" fillOpacity="0.12" />
            <ellipse cx="660" cy="136" rx="170" ry="42" fill="#F4C8D2" fillOpacity="0.11" />
          </g>
          <rect x="330" y="148" width="210" height="7" rx="3.5" fill="#FAF6EC" fillOpacity="0.1" />
        </svg>
      </div>
    </div>
  );
}
