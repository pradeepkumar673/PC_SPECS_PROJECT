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
 * Radiant floating anime Shrine Maiden matching e:\Downloads\intro.mp4 (00:01–00:10):
 * continuous glowing white-and-sakura furisode silk cascading cleanly to the right,
 * sleek crossed legs, luminous cyan flute held gracefully at lip level, and cascading dark hair.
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
          <stop offset="0%" stopColor="#FAF6EC" stopOpacity="0.52" />
          <stop offset="48%" stopColor="#E9A6B7" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#A94C36" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kimonoBrightSilk" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#FAF6EC" />
          <stop offset="56%" stopColor="#F4C8D2" />
          <stop offset="100%" stopColor="#E9A6B7" />
        </linearGradient>
        <linearGradient id="kimonoRoseFold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E9A6B7" />
          <stop offset="100%" stopColor="#A94C36" />
        </linearGradient>
        <linearGradient id="fluteJadeBeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#AA8950" />
          <stop offset="48%" stopColor="#FAF6EC" />
          <stop offset="100%" stopColor="#718A5D" />
        </linearGradient>
        <filter id="fluteCyanBloom" x="-45%" y="-90%" width="190%" height="280%">
          <feDropShadow dx="0" dy="0" stdDeviation="6.5" floodColor="#E5D7B9" floodOpacity="0.96" />
          <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor="#AA8950" floodOpacity="0.78" />
        </filter>
      </defs>

      <ellipse cx="182" cy="196" rx="130" ry="148" fill="url(#maidenHalo)" />

      {/* Cascading Glossy Dark Indigo Hair Trailing Gracefully Left Behind Waist */}
      <path
        d="M174,56 C148,68 134,104 124,148 C114,182 98,210 78,228 C104,222 126,204 138,176 C136,202 120,224 102,240 C128,234 148,208 158,178 L194,166 C206,128 202,72 182,56 Z"
        fill="#110D14"
      />

      {/* Dark Shadow Pleats Behind Skirt Hem */}
      <path
        d="M150,234 C142,276 144,328 158,376 C168,362 178,334 186,304 C192,340 190,378 186,406 C200,392 212,362 218,324 C226,282 222,242 204,218 Z"
        fill="#0D0A0F"
      />

      {/* Slender Crossed Porcelain Legs Dipping Lightly Below White Kimono Hem (matches 00:04!) */}
      <path
        d="M168,236 C164,264 166,294 176,322 C180,334 185,342 188,338 C191,326 189,302 184,274 Z"
        fill="#FCE9F0"
      />
      <path
        d="M160,220 C148,242 146,262 154,284 C162,302 170,320 174,334 C178,326 178,308 174,290 C178,268 186,248 196,232 Z"
        fill="#FFF9FB"
      />

      {/* Continuous Luminous White-Sakura Kimono & Sweeping Triangular Wing Sleeve */}
      <path
        d="M162,114 C142,124 128,150 122,184 C138,206 160,226 184,242 C204,272 228,298 260,308 C278,274 290,234 298,194 C272,176 248,152 226,124 C208,110 186,106 162,114 Z"
        fill="url(#kimonoBrightSilk)"
      />

      {/* Fluid Inner Silk Folds & Soft Rose Shading (zero ugly black waist rectangle!) */}
      <path
        d="M196,136 C222,170 246,208 264,256 C246,276 224,282 202,266 C188,236 184,184 196,136 Z"
        fill="url(#kimonoRoseFold)"
        opacity="0.38"
      />
      <path
        d="M150,180 C174,208 206,234 246,252"
        stroke="#D28EA7"
        strokeWidth="1.2"
        fill="none"
        opacity="0.52"
      />
      {/* Delicate thin pink-red obi trim cord instead of solid block */}
      <path
        d="M156,184 C174,193 194,191 212,182"
        stroke="#E11D48"
        strokeWidth="2.2"
        fill="none"
        opacity="0.72"
      />

      {/* Left Silk Sleeve Lifting Smoothly Around Upper Forearm */}
      <path
        d="M162,114 C146,118 138,132 136,152 C148,164 164,164 176,150 Z"
        fill="url(#kimonoBrightSilk)"
      />

      {/* Delicate Scattered Crimson-Pink Sakura Twigs Painted Across Glowing Kimono */}
      <g opacity="0.86">
        <path
          d="M204,152 C224,170 246,190 272,208 M236,182 C248,204 252,228 244,254 M160,174 C174,192 188,214 202,238"
          stroke="#A94C36"
          strokeWidth="0.95"
          fill="none"
          opacity="0.62"
        />
        {[
          [214, 156, 4.4],
          [232, 172, 4.8],
          [250, 190, 4.5],
          [268, 204, 4.0],
          [246, 218, 4.6],
          [228, 224, 4.2],
          [244, 242, 4.3],
          [208, 214, 4.2],
          [188, 196, 3.8],
          [170, 182, 4.0],
          [148, 190, 3.8],
          [184, 246, 4.0],
          [218, 258, 3.8],
          [262, 226, 3.6],
        ].map(([cx, cy, r], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${idx * 31})`}>
            <ellipse
              cx="0"
              cy={-r * 0.45}
              rx={r * 0.34}
              ry={r * 0.48}
              fill="#A94C36"
              opacity="0.58"
            />
            <ellipse
              cx={r * 0.42}
              cy={-r * 0.14}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(72)"
              fill="#E9A6B7"
              opacity="0.68"
            />
            <ellipse
              cx={r * 0.26}
              cy={r * 0.38}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(144)"
              fill="#AA8950"
              opacity="0.54"
            />
            <ellipse
              cx={-r * 0.26}
              cy={r * 0.38}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(-144)"
              fill="#F4C8D2"
              opacity="0.7"
            />
            <ellipse
              cx={-r * 0.42}
              cy={-r * 0.14}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(-72)"
              fill="#E9A6B7"
              opacity="0.65"
            />
            <circle cx="0" cy="0" r={r * 0.18} fill="#FAF6EC" />
          </g>
        ))}
      </g>

      {/* Graceful Anime Neck & Tilted Profile Jaw Looking Along Flute */}
      <path d="M174,94 L186,96 L186,116 L173,116 Z" fill="#FFEFE6" />
      <path
        d="M163,72 C161,83 163,92 170,98 C175,101 182,99 188,92 C192,84 191,68 182,63 C173,59 165,64 163,72 Z"
        fill="#FFF3EC"
      />
      <path d="M166,79 Q170,81 174,78.5" stroke="#2B1A24" strokeWidth="1.2" fill="none" />

      {/* Glossy Dark Anime Hair Framing Forehead & Crown Bun */}
      <path
        d="M161,76 C161,52 182,46 198,58 C206,68 202,88 190,96 C191,78 182,66 167,72 Z"
        fill="#110D14"
      />
      <path d="M164,72 C158,82 159,90 164,96" stroke="#110D14" strokeWidth="2" fill="none" />
      <circle cx="191" cy="52" r="9" fill="#110D14" />

      {/* Crisp Luminous Pink 5-Petal Sakura Hair Blossom */}
      <g transform="translate(182, 47)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-6.5"
            rx="4.4"
            ry="6.5"
            transform={`rotate(${deg})`}
            fill="#E9A6B7"
          />
        ))}
        <circle cx="0" cy="0" r="2.8" fill="#AA8950" />
      </g>

      {/* Slender Delicate Arms Holding Glowing Horizontal Flute */}
      <path
        d="M162,120 C148,118 139,108 132,96"
        stroke="#FAF0E4"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M185,122 C175,114 168,104 162,95"
        stroke="#FAF0E4"
        strokeWidth="3.8"
        strokeLinecap="round"
        fill="none"
      />

      <g filter="url(#fluteCyanBloom)" transform="rotate(-4 148 94)">
        <rect x="90" y="92" width="110" height="4.4" rx="2.2" fill="url(#fluteJadeBeam)" />
        <circle cx="96" cy="94" r="6" fill="#AA8950" opacity="0.65" />
        <circle cx="96" cy="94" r="2.6" fill="#FAF6EC" />
      </g>
    </svg>
  );
}
