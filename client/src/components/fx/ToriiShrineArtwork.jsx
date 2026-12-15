/**
 * Refined anime key-art vector layers matching e:\Downloads\intro.mp4.
 * Features the mirrored soundwave/mountain horizon, glowing crimson Torii eaves & rails,
 * and continuous sakura-kimono flute maiden without harsh boxy cutouts.
 */

/**
 * Preserved export kept for structural harmony; primary dynamic mirrored hills are painted
 * at 60fps on the ambient canvas layer behind the moon & temple courtyard.
 */
export function MirroredHorizonCurves({ svgRef }) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1440 240"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 z-[1] h-[18vh] w-full opacity-0 will-change-transform"
      style={{ transform: 'translate3d(0, -50%, 0)' }}
    />
  );
}

const GOPURAM_TIERS = [
  { y: 274, h: 48, w: 468, niches: 11 },
  { y: 226, h: 46, w: 410, niches: 9 },
  { y: 180, h: 44, w: 354, niches: 9 },
  { y: 138, h: 40, w: 300, niches: 7 },
  { y: 100, h: 36, w: 248, niches: 5 },
  { y: 66, h: 32, w: 198, niches: 5 },
];

/**
 * Monumental Traditional Tamil Nadu Dravidian Rajagopuram Temple Architecture
 * rising majestically behind the central maiden with 6 carved pyramid talas,
 * crowning Sala-Shikhara roof, 7 Antique Gold Kalasams, prakara mandapams,
 * and delicate shimmering temple-tank reflection.
 */
export function MonumentalToriiTemple({ gridRef, actNumber = 1 }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Act 3 Sacred Geometric Warm-Ivory Framing Cage */}
      <div
        ref={gridRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-[opacity]"
        style={{ opacity: 0 }}
      >
        <svg
          viewBox="0 0 1200 900"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id="railFadeV" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF6EC" stopOpacity="0" />
              <stop offset="16%" stopColor="#FAF6EC" stopOpacity="0.92" />
              <stop offset="84%" stopColor="#FAF6EC" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#FAF6EC" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="barFadeH" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FAF6EC" stopOpacity="0" />
              <stop offset="12%" stopColor="#FAF6EC" stopOpacity="0.92" />
              <stop offset="88%" stopColor="#FAF6EC" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#FAF6EC" stopOpacity="0" />
            </linearGradient>
            <filter id="neonLineGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4"
                floodColor="#E9A6B7"
                floodOpacity="0.88"
              />
            </filter>
          </defs>

          <g filter="url(#neonLineGlow)">
            {[86, 114, 142, 170].map((y, idx) => (
              <rect
                key={y}
                x={120 + idx * 42}
                y={y}
                width={960 - idx * 84}
                height="2"
                fill="url(#barFadeH)"
              />
            ))}
            {[312, 328, 344].map((x) => (
              <rect key={`l-${x}`} x={x} y="140" width="2" height="720" fill="url(#railFadeV)" />
            ))}
            {[856, 872, 888].map((x) => (
              <rect key={`r-${x}`} x={x} y="140" width="2" height="720" fill="url(#railFadeV)" />
            ))}
          </g>
        </svg>
      </div>

      {/* Monumental Tamil Nadu Rajagopuram Temple Silhouette (large scale integrated cleanly into scene) */}
      <svg
        viewBox="0 0 900 900"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-auto max-w-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gopuramGraniteBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3026" stopOpacity="1" />
            <stop offset="52%" stopColor="#14231B" stopOpacity="1" />
            <stop offset="100%" stopColor="#0D1712" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="gopuramWingFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2A22" stopOpacity="0.92" />
            <stop offset="75%" stopColor="#14231B" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0.15" />
          </linearGradient>

          <linearGradient id="gopuramTierSheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#AA8950" stopOpacity="0.14" />
            <stop offset="50%" stopColor="#E5D7B9" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#AA8950" stopOpacity="0.14" />
          </linearGradient>

          <linearGradient id="kalasamGoldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF6EC" />
            <stop offset="45%" stopColor="#AA8950" />
            <stop offset="100%" stopColor="#A94C36" />
          </linearGradient>

          <radialGradient id="sanctumInnerLight" cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#FAF6EC" stopOpacity="0.4" />
            <stop offset="45%" stopColor="#AA8950" stopOpacity="0.25" />
            <stop offset="78%" stopColor="#A94C36" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0" />
          </radialGradient>

          {/* Natural tapering mirror silhouette reflecting into the temple tank (Kulam) */}
          <linearGradient id="tankReflectionFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#121E18" stopOpacity="0.42" />
            <stop offset="45%" stopColor="#14231B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="templeBaseMistFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14231B" stopOpacity="0" />
            <stop offset="50%" stopColor="#1C3125" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0" />
          </linearGradient>

          <filter id="kalasamSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#AA8950" floodOpacity="0.88" />
          </filter>
        </defs>

        {/* Wide Prakara Compound Walls & Outer Flanking Mandapams */}
        <g opacity={actNumber >= 3 ? 0.62 : 0.76}>
          <path
            d="M16,456 L16,386 L62,386 L62,366 L132,366 L132,386 L192,386 L192,456 Z"
            fill="url(#gopuramWingFade)"
          />
          <path
            d="M708,456 L708,386 L768,386 L768,366 L838,366 L838,386 L884,386 L884,456 Z"
            fill="url(#gopuramWingFade)"
          />
          <line
            x1="12"
            y1="398"
            x2="215"
            y2="398"
            stroke="#AA8950"
            strokeWidth="1"
            opacity="0.28"
          />
          <line
            x1="685"
            y1="398"
            x2="888"
            y2="398"
            stroke="#AA8950"
            strokeWidth="1"
            opacity="0.28"
          />
        </g>

        {/* Soft Inverted Pyramid Reflection in Lower Lake Water */}
        <g opacity={actNumber >= 3 ? 0.34 : 0.36}>
          <path
            d="M196,458 L704,458 L640,564 L548,735 L495,735 L495,468 L405,468 L405,735 L352,735 L260,564 Z"
            fill="url(#tankReflectionFade)"
          />
        </g>

        {/* Sanctum Inner Lamp Radiance Behind Open Archway */}
        <ellipse cx="450" cy="396" rx="175" ry="190" fill="url(#sanctumInnerLight)" />

        {/* Massive Carved Granite Adhisthana Base Flanking Wide Sanctum Doorway */}
        <g>
          <path
            d="M192,458 L206,416 L206,330 L220,316 L372,316 L372,458 Z"
            fill="url(#gopuramGraniteBody)"
          />
          <path
            d="M528,458 L528,316 L680,316 L694,330 L694,416 L708,458 Z"
            fill="url(#gopuramGraniteBody)"
          />
          {/* Carved Architrave & Gateway Corbel Lintels Framing Open Sanctum */}
          <path
            d="M214,316 L686,316 L678,342 L542,342 C522,366 496,376 450,376 C404,376 378,366 358,342 L222,342 Z"
            fill="url(#gopuramGraniteBody)"
          />
          {/* Sanctum Doorway Carved Pillars */}
          <rect
            x="354"
            y="338"
            width="22"
            height="122"
            fill="#101B15"
            stroke="#AA8950"
            strokeWidth="1"
            strokeOpacity="0.4"
          />
          <rect
            x="524"
            y="338"
            width="22"
            height="122"
            fill="#101B15"
            stroke="#AA8950"
            strokeWidth="1"
            strokeOpacity="0.4"
          />
          {[318, 342, 408].map((bandY) => (
            <line
              key={bandY}
              x1="212"
              y1={bandY}
              x2="688"
              y2={bandY}
              stroke="url(#gopuramTierSheen)"
              strokeWidth="1.4"
            />
          ))}
        </g>

        {/* 6 Grand Tapering Dravidian Talas With Corner Kutas, Central Sala & Kudu Arches */}
        <g>
          {GOPURAM_TIERS.map((tier, idx) => {
            const cx = 450;
            const left = cx - tier.w / 2;
            const right = cx + tier.w / 2;
            const inset = 12 + idx * 0.5;
            const bayCount = tier.niches;
            const baySpan = tier.w / (bayCount + 1);

            return (
              <g key={tier.y}>
                <path
                  d={`M${left - 8},${tier.y + tier.h} L${left + inset},${tier.y} L${right - inset},${tier.y} L${right + 8},${tier.y + tier.h} Z`}
                  fill="url(#gopuramGraniteBody)"
                />

                {/* Corner Kuta Dome Finials */}
                <path
                  d={`M${left + inset - 4},${tier.y + 4} Q${left + inset + 8},${tier.y - 13} ${left + inset + 20},${tier.y + 4} Z`}
                  fill="#17281F"
                  stroke="#AA8950"
                  strokeWidth="0.8"
                  strokeOpacity="0.42"
                />
                <path
                  d={`M${right - inset - 20},${tier.y + 4} Q${right - inset - 8},${tier.y - 13} ${right - inset + 4},${tier.y + 4} Z`}
                  fill="#17281F"
                  stroke="#AA8950"
                  strokeWidth="0.8"
                  strokeOpacity="0.42"
                />

                {/* Central Vertical Sala Projection */}
                <path
                  d={`M${cx - 28 + idx * 2},${tier.y + tier.h} L${cx - 23 + idx * 1.6},${tier.y - 6} L${cx + 23 - idx * 1.6},${tier.y - 6} L${cx + 28 - idx * 2},${tier.y + tier.h} Z`}
                  fill="#111E17"
                  stroke="#AA8950"
                  strokeWidth="0.9"
                  strokeOpacity="0.46"
                />
                <path
                  d={`M${cx - 10},${tier.y + tier.h - 4} L${cx - 10},${tier.y + 12} A10,11 0 0 1 ${cx + 10},${tier.y + 12} L${cx + 10},${tier.y + tier.h - 4} Z`}
                  fill="#0B130F"
                  stroke="#A94C36"
                  strokeWidth="0.85"
                  strokeOpacity="0.54"
                />

                {/* Rhythmic Sculpted Pavilion Pilaster Arches */}
                {Array.from({ length: bayCount }).map((_, bIdx) => {
                  const nx = left + baySpan * (bIdx + 1);
                  if (Math.abs(nx - cx) < 34) return null;
                  return (
                    <g key={bIdx} opacity="0.68">
                      <rect
                        x={nx - 6}
                        y={tier.y + 8}
                        width="12"
                        height={tier.h - 12}
                        rx="4.5"
                        fill="#0C1510"
                        stroke="#AA8950"
                        strokeWidth="0.65"
                        strokeOpacity="0.34"
                      />
                    </g>
                  );
                })}

                <line
                  x1={left - 10}
                  y1={tier.y + tier.h}
                  x2={right + 10}
                  y2={tier.y + tier.h}
                  stroke="url(#gopuramTierSheen)"
                  strokeWidth="1.6"
                />
                <line
                  x1={left + inset}
                  y1={tier.y}
                  x2={right - inset}
                  y2={tier.y}
                  stroke="#AA8950"
                  strokeWidth="0.75"
                  strokeOpacity="0.3"
                />
              </g>
            );
          })}
        </g>

        {/* Crowning Barrel-Vaulted Sala-Shikhara Roof & 7 Golden Kalasams */}
        <g>
          <rect
            x="372"
            y="54"
            width="156"
            height="15"
            fill="#14231B"
            stroke="#AA8950"
            strokeWidth="1"
            strokeOpacity="0.5"
          />
          <path
            d="M354,56 C352,26 382,12 450,12 C518,12 548,26 546,56 C520,61 380,61 354,56 Z"
            fill="#172A20"
            stroke="#AA8950"
            strokeWidth="1.5"
            strokeOpacity="0.74"
          />
          <path
            d="M342,58 C349,38 358,25 366,17 C366,32 370,45 368,58 Z"
            fill="#1A2E23"
            stroke="#AA8950"
            strokeWidth="1.1"
            strokeOpacity="0.65"
          />
          <path
            d="M558,58 C551,38 542,25 534,17 C534,32 530,45 532,58 Z"
            fill="#1A2E23"
            stroke="#AA8950"
            strokeWidth="1.1"
            strokeOpacity="0.65"
          />

          <g filter="url(#kalasamSoftGlow)">
            {[382, 404, 427, 450, 473, 496, 518].map((kx, i) => {
              const isCenter = i === 3;
              const topY = isCenter ? -10 : -2;
              const baseR = isCenter ? 4.8 : 3.6;
              return (
                <g key={kx}>
                  <ellipse
                    cx={kx}
                    cy={10}
                    rx={baseR * 1.15}
                    ry="3.2"
                    fill="url(#kalasamGoldGrad)"
                  />
                  <path
                    d={`M${kx - baseR * 0.72},9 Q${kx},${(9 + topY) / 2} ${kx},${topY} Q${kx},${(9 + topY) / 2} ${kx + baseR * 0.72},9 Z`}
                    fill="url(#kalasamGoldGrad)"
                  />
                  <circle cx={kx} cy={topY} r={isCenter ? 2 : 1.5} fill="#FAF6EC" />
                </g>
              );
            })}
          </g>
        </g>

        <ellipse cx="450" cy="456" rx="390" ry="40" fill="url(#templeBaseMistFade)" />
      </svg>
    </div>
  );
}

/**
 * Graceful Traditional Tamil Woman inside the Dravidian Rajagopuram Sanctum:
 * Dressed in a rich Maroon Kanchipuram Pattu Saree with woven Antique-Gold Zari borders,
 * glossy dark hair braided and adorned with a lush white Mallipoo (jasmine) garland,
 * delicate gold Jimikki earrings, bangles, red pottu, and glowing Pullanguzhal flute.
 */
export function ShrineMaidenHero() {
  return (
    <svg
      viewBox="0 0 360 440"
      className="h-full w-full overflow-visible drop-shadow-[0_14px_34px_rgba(0,0,0,0.94)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="maidenHalo" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#FAF6EC" stopOpacity="0.46" />
          <stop offset="48%" stopColor="#AA8950" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#7C1D24" stopOpacity="0" />
        </radialGradient>

        {/* Rich Maroon Kanchipuram Pattu Silk Gradients */}
        <linearGradient id="pattuMaroonBody" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#94222E" />
          <stop offset="52%" stopColor="#731620" />
          <stop offset="100%" stopColor="#4A0B12" />
        </linearGradient>
        <linearGradient id="pattuPalluSilk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A62A38" />
          <stop offset="55%" stopColor="#7C1A25" />
          <stop offset="100%" stopColor="#560E16" />
        </linearGradient>

        {/* Woven Pure Gold Kanchipuram Zari */}
        <linearGradient id="zariGoldWeave" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="#B88E46" />
          <stop offset="45%" stopColor="#F5DCA0" />
          <stop offset="75%" stopColor="#D6AE60" />
          <stop offset="100%" stopColor="#987032" />
        </linearGradient>

        {/* Warm South-Indian Wheatish Skin */}
        <linearGradient id="tamilSkinTone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EDC3A6" />
          <stop offset="100%" stopColor="#D6A182" />
        </linearGradient>

        {/* Glowing Bamboo/Gold Pullanguzhal Flute */}
        <linearGradient id="fluteJadeBeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#AA8950" />
          <stop offset="48%" stopColor="#FAF6EC" />
          <stop offset="100%" stopColor="#E5C37A" />
        </linearGradient>
        <filter id="fluteCyanBloom" x="-45%" y="-90%" width="190%" height="280%">
          <feDropShadow dx="0" dy="0" stdDeviation="6.5" floodColor="#E5D7B9" floodOpacity="0.96" />
          <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor="#AA8950" floodOpacity="0.82" />
        </filter>
      </defs>

      <ellipse cx="182" cy="196" rx="130" ry="148" fill="url(#maidenHalo)" />

      {/* Long Glossy Black Traditional Jadai Braid & Soft Loose Locks Trailing Left Behind Waist */}
      <path
        d="M174,56 C148,68 134,104 124,148 C114,182 96,214 78,236 C104,228 124,208 136,180 C130,214 114,244 96,266 C122,256 142,226 154,190 L194,166 C206,128 202,72 182,56 Z"
        fill="#120E14"
      />

      {/* Graceful Bare Ankles & Feet Peeking Lightly Beneath Pattu Saree Hem */}
      <path
        d="M168,342 C165,358 164,370 162,378 C168,380 174,376 176,364 L178,342 Z"
        fill="url(#tamilSkinTone)"
      />
      <path
        d="M188,344 C189,360 190,372 194,380 C188,382 182,378 181,366 L180,344 Z"
        fill="url(#tamilSkinTone)"
      />
      {/* Delicate Silver Kolusu (Anklet) Hints */}
      <path
        d="M163,368 Q170,371 176,368 M182,370 Q188,373 193,370"
        stroke="#FAF6EC"
        strokeWidth="1.2"
        fill="none"
        opacity="0.75"
      />

      {/* Flowing Full-Length Maroon Kanchipuram Pattu Saree Skirt & Vertical Kosuvam Pleats */}
      <path
        d="M158,176 C142,222 138,284 140,350 C166,360 202,360 226,348 C228,284 220,224 202,174 Z"
        fill="url(#pattuMaroonBody)"
      />
      {/* Crisp Vertical Saree Pleat Shadows */}
      {[156, 168, 180, 192, 204].map((px) => (
        <path
          key={px}
          d={`M${px},186 Q${px - 2},270 ${px - 3},352`}
          stroke="#3E080E"
          strokeWidth="1.4"
          fill="none"
          opacity="0.72"
        />
      ))}

      {/* Broad Authentic Woven Antique-Gold Zari Saree Border Along Lower Hem */}
      <path
        d="M140,322 C166,332 202,332 226,320 L226,348 C202,360 166,360 140,350 Z"
        fill="url(#zariGoldWeave)"
      />
      {/* Delicate Crimson-Maroon Woven Temple Stripe Inside Zari Skirt Hem */}
      <path d="M140,334 C166,344 202,344 226,332" stroke="#731620" strokeWidth="2.2" fill="none" />
      <path d="M140,342 C166,352 202,352 226,340" stroke="#4A0B12" strokeWidth="1.2" fill="none" />

      {/* Fitted Deep Maroon Pattu Silk Blouse & Gold Zari Sleeve Trim */}
      <path
        d="M160,114 C146,120 138,136 138,158 L154,166 L204,166 C206,144 202,122 188,114 C178,111 168,111 160,114 Z"
        fill="#66111B"
      />
      <path
        d="M138,148 Q148,154 156,149"
        stroke="url(#zariGoldWeave)"
        strokeWidth="3.2"
        fill="none"
      />

      {/* Sweeping Maroon Pattu Pallu (Mundhanai) Billowing Gracefully Right in Breeze */}
      <path
        d="M160,115 C146,136 144,164 158,194 C182,232 218,274 260,308 C280,276 294,234 300,192 C272,172 246,148 220,120 C202,110 180,108 160,115 Z"
        fill="url(#pattuPalluSilk)"
      />
      {/* Soft Silk Drape Shadow & Diagonal Fold Lines */}
      <path
        d="M164,132 C192,164 226,204 268,248 M158,160 C186,198 220,238 258,278"
        stroke="#420910"
        strokeWidth="1.3"
        fill="none"
        opacity="0.65"
      />

      {/* Rich Gold Zari Borders Framing Pallu (Upper Diagonal Edge & Lower Billowing Border) */}
      <path
        d="M162,116 C188,128 242,158 298,194 L294,208 C242,174 190,144 156,128 Z"
        fill="url(#zariGoldWeave)"
      />
      <path
        d="M156,184 C186,226 222,268 260,308 L270,294 C230,254 196,214 164,174 Z"
        fill="url(#zariGoldWeave)"
      />
      {/* End-of-Pallu Grand Woven Gold Zari Panel With Temple Motifs */}
      <path
        d="M258,306 C276,276 290,236 298,194 L283,190 C275,230 262,268 244,296 Z"
        fill="url(#zariGoldWeave)"
      />
      <path d="M250,298 C268,268 282,232 289,194" stroke="#731620" strokeWidth="2.4" fill="none" />

      {/* Slender Oddiyanam Gold Waist Belt Accent */}
      <path
        d="M152,180 C172,190 194,188 212,178"
        stroke="url(#zariGoldWeave)"
        strokeWidth="3.2"
        fill="none"
      />

      {/* Delicate Golden Butta Motifs Woven Across Maroon Silk Saree */}
      <g fill="#F5DCA0" opacity="0.82">
        {[
          [194, 158],
          [214, 174],
          [232, 194],
          [252, 214],
          [234, 224],
          [212, 206],
          [246, 248],
          [174, 232],
          [192, 248],
          [168, 274],
          [196, 286],
          [180, 304],
        ].map(([bx, by], idx) => (
          <g key={idx} transform={`translate(${bx}, ${by}) rotate(22)`}>
            <ellipse cx="0" cy="0" rx="2.3" ry="1.4" />
            <circle cx="0" cy="-2.2" r="0.9" />
          </g>
        ))}
      </g>

      {/* Graceful Neck & Profile Face Looking Gently Along Flute */}
      <path d="M174,94 L186,96 L186,116 L173,116 Z" fill="url(#tamilSkinTone)" />
      <path
        d="M163,72 C161,83 163,92 170,98 C175,101 182,99 188,92 C192,84 191,68 182,63 C173,59 165,64 163,72 Z"
        fill="url(#tamilSkinTone)"
      />
      {/* Traditional Expressive Eye & Graceful Maroon Pottu (Bindi) */}
      <path d="M166,79 Q170,81 174,78.5" stroke="#231218" strokeWidth="1.25" fill="none" />
      <circle cx="164.5" cy="72" r="1.4" fill="#9E1C28" />

      {/* Antique Gold Jimikki Bell Earring & Drop Pearl */}
      <g>
        <circle cx="183" cy="83" r="1.8" fill="#F5DCA0" />
        <path d="M180,86 L186,86 L188,92 L178,92 Z" fill="url(#zariGoldWeave)" />
        <circle cx="183" cy="93.2" r="1.3" fill="#FAF6EC" />
      </g>

      {/* Glossy Raven Hair Framing Forehead & Traditional Low-Crown Kondai Chignon */}
      <path
        d="M161,76 C161,52 182,46 198,58 C206,68 202,88 190,96 C191,78 182,66 167,72 Z"
        fill="#120E14"
      />
      <path d="M164,72 C158,82 159,90 164,96" stroke="#120E14" strokeWidth="2" fill="none" />
      <ellipse cx="195" cy="64" rx="11" ry="11.5" fill="#120E14" />

      {/* Lush White Mallipoo (Fresh Jasmine Garland) Wrapping the Hair Kondai with Tender Green Buds */}
      <g>
        {/* Subtle green jasmine stems & calyx ribbon underneath flowers */}
        <path
          d="M174,51 C190,46 205,53 207,69 C207,80 198,90 187,94"
          stroke="#718A5D"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.88"
        />
        {/* Crisp White Multi-Bud Mallipoo Flowers Forming a Full Draped Strand */}
        {[
          [175, 51, 3.6],
          [181, 49, 4.1],
          [188, 48.5, 4.4],
          [194.5, 50.5, 4.3],
          [200, 54.5, 4.4],
          [204.5, 60.5, 4.3],
          [206.5, 67, 4.2],
          [205.5, 73.5, 4.0],
          [202.5, 79.5, 3.8],
          [198, 85, 3.6],
          [192.5, 89.5, 3.4],
          [187, 93.5, 3.1],
        ].map(([mx, my, r], idx) => (
          <g key={idx} transform={`translate(${mx}, ${my}) rotate(${idx * 18})`}>
            <circle cx={-r * 0.45} cy={-r * 0.25} r={r * 0.56} fill="#FAF6EC" />
            <circle cx={r * 0.45} cy={-r * 0.2} r={r * 0.56} fill="#FFFFFF" />
            <circle cx="0" cy={r * 0.44} r={r * 0.58} fill="#F3EFE4" />
            <circle cx="0" cy="0" r={r * 0.62} fill="#FFFFFF" />
            <circle cx="0" cy="0" r={r * 0.22} fill="#718A5D" opacity="0.55" />
          </g>
        ))}
      </g>

      {/* Graceful Arms With Maroon Blouse Edge & Antique-Gold Bangles Holding Flute */}
      <path
        d="M160,121 C147,118 138,108 132,96"
        stroke="url(#tamilSkinTone)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M182,123 C173,115 167,104 162,95"
        stroke="url(#tamilSkinTone)"
        strokeWidth="3.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Gold Bangles (Valayal) on Both Wrists */}
      <circle cx="137" cy="103" r="2.6" fill="none" stroke="#F5DCA0" strokeWidth="1.8" />
      <circle cx="166" cy="102" r="2.5" fill="none" stroke="#F5DCA0" strokeWidth="1.8" />

      {/* Luminous Pullanguzhal (Golden Temple Flute) */}
      <g filter="url(#fluteCyanBloom)" transform="rotate(-4 148 94)">
        <rect x="90" y="92" width="110" height="4.4" rx="2.2" fill="url(#fluteJadeBeam)" />
        <circle cx="96" cy="94" r="6" fill="#AA8950" opacity="0.65" />
        <circle cx="96" cy="94" r="2.6" fill="#FAF6EC" />
      </g>
    </svg>
  );
}
