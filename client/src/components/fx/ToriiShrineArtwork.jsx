/**
 * Refined anime key-art vector layers matching e:\Downloads\intro.mp4.
 * Features the mirrored soundwave/mountain horizon, glowing crimson Torii eaves & rails,
 * and continuous sakura-kimono flute maiden without harsh boxy cutouts.
 */

/**
 * Symmetrical mirrored misty temple-courtyard horizon & distant Western Ghats / Mandapam contour.
 * Uses soft atmospheric gradient & blurred silhouette edge so it melts naturally into sky and water
 * instead of reading like a harsh flat cutout.
 */
export function MirroredHorizonCurves({ svgRef, actNumber = 1 }) {
  const centerDomeY = actNumber === 3 ? 198 : actNumber === 4 ? 174 : 158;
  const centerDomeMirror = 420 - centerDomeY;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1440 420"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 z-[2] h-[28vh] w-full will-change-transform"
      style={{
        transform: 'translate3d(0, -50%, 0)',
      }}
    >
      <defs>
        <linearGradient id="mistyCourtyardHorizon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14231B" stopOpacity="0.18" />
          <stop offset="28%" stopColor="#16261D" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#0E1A14" stopOpacity="0.92" />
          <stop offset="72%" stopColor="#16261D" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#14231B" stopOpacity="0.14" />
        </linearGradient>
        <filter id="horizonAtmosphere" x="-5%" y="-12%" width="110%" height="124%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>
      <path
        d={[
          'M0,136',
          'C88,144 152,188 228,186',
          'C304,184 366,104 446,104',
          'C516,104 562,182 618,192',
          `C660,198 690,${centerDomeY} 720,${centerDomeY}`,
          `C750,${centerDomeY} 780,198 822,192`,
          'C878,182 924,104 994,104',
          'C1074,104 1136,184 1212,186',
          'C1288,188 1352,144 1440,136',
          'L1440,284',
          'C1352,276 1288,232 1212,234',
          'C1136,236 1074,316 994,316',
          'C924,316 878,238 822,228',
          `C780,222 750,${centerDomeMirror} 720,${centerDomeMirror}`,
          `C690,${centerDomeMirror} 660,222 618,228`,
          'C562,238 516,316 446,316',
          'C366,316 304,236 228,234',
          'C152,232 88,276 0,284',
          'Z',
        ].join(' ')}
        fill="url(#mistyCourtyardHorizon)"
        filter="url(#horizonAtmosphere)"
      />
    </svg>
  );
}

const GOPURAM_TIERS = [
  { y: 294, h: 46, w: 380, niches: 9 },
  { y: 248, h: 42, w: 334, niches: 7 },
  { y: 205, h: 39, w: 288, niches: 7 },
  { y: 165, h: 36, w: 244, niches: 5 },
  { y: 128, h: 33, w: 200, niches: 5 },
  { y: 95, h: 29, w: 158, niches: 3 },
];

/**
 * Traditional Tamil Nadu Dravidian Rajagopuram Temple Architecture
 * integrated seamlessly into atmospheric forest stone gradients, golden Kalasam spires,
 * carved sanctum gateway, prakara courtyard walls, and watery reflection.
 * Preserves the exported `MonumentalToriiTemple` symbol & Act 3 framing rails.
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
            {[96, 124, 152, 180].map((y, idx) => (
              <rect
                key={y}
                x={120 + idx * 42}
                y={y}
                width={960 - idx * 84}
                height="2"
                fill="url(#barFadeH)"
              />
            ))}
            {[362, 378, 394].map((x) => (
              <rect key={`l-${x}`} x={x} y="150" width="2" height="710" fill="url(#railFadeV)" />
            ))}
            {[806, 822, 838].map((x) => (
              <rect key={`r-${x}`} x={x} y="150" width="2" height="710" fill="url(#railFadeV)" />
            ))}
          </g>
        </svg>
      </div>

      {/* Atmospheric Tamil Nadu Dravidian Rajagopuram Temple Tower & Courtyard */}
      <svg
        viewBox="0 0 800 900"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-auto max-w-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Deep stone granite body gradient so temple feels sculpted in mist, never flat black */}
          <linearGradient id="gopuramGraniteBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2E24" stopOpacity="0.92" />
            <stop offset="38%" stopColor="#14231B" stopOpacity="0.95" />
            <stop offset="72%" stopColor="#0E1913" stopOpacity="0.84" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0" />
          </linearGradient>

          {/* Subtle golden sandstone & forest-mist edge sheen along stepped eaves */}
          <linearGradient id="gopuramTierSheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#AA8950" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#E5D7B9" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#AA8950" stopOpacity="0.1" />
          </linearGradient>

          {/* Warm brass/gold gleam on rooftop Sala & Kalasams */}
          <linearGradient id="kalasamGoldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF6EC" />
            <stop offset="45%" stopColor="#AA8950" />
            <stop offset="100%" stopColor="#A94C36" />
          </linearGradient>

          {/* Sanctum inner lamp warmth (Vermilion -> Gold -> Soft Mist) */}
          <radialGradient id="sanctumInnerLight" cx="50%" cy="60%" r="54%">
            <stop offset="0%" stopColor="#FAF6EC" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#AA8950" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#A94C36" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0" />
          </radialGradient>

          {/* Reflection fade downward into Temple Tank (Kulam) */}
          <linearGradient id="tankReflectionFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E1913" stopOpacity="0.52" />
            <stop offset="55%" stopColor="#14231B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0" />
          </linearGradient>

          {/* Courtyard base mist blending the temple cleanly into the environment */}
          <linearGradient id="templeBaseMistFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14231B" stopOpacity="0" />
            <stop offset="50%" stopColor="#203B2B" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#14231B" stopOpacity="0" />
          </linearGradient>

          <filter id="kalasamSoftGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="3.5"
              floodColor="#AA8950"
              floodOpacity="0.82"
            />
          </filter>
        </defs>

        {/* Soft Distant Atmospheric Courtyard Wall / Mandapam Silhouette (left & right wings fading out) */}
        <g opacity={actNumber >= 3 ? 0.56 : 0.68}>
          <path
            d="M40,455 L40,398 L72,398 L72,384 L124,384 L124,398 L174,398 L174,455 Z"
            fill="url(#gopuramGraniteBody)"
            opacity="0.45"
          />
          <path
            d="M626,455 L626,398 L676,398 L676,384 L728,384 L728,398 L760,398 L760,455 Z"
            fill="url(#gopuramGraniteBody)"
            opacity="0.45"
          />
          {/* Subtle Prakara stepped compound wall top molding */}
          <line
            x1="20"
            y1="408"
            x2="205"
            y2="408"
            stroke="#AA8950"
            strokeWidth="1"
            opacity="0.24"
          />
          <line
            x1="595"
            y1="408"
            x2="780"
            y2="408"
            stroke="#AA8950"
            strokeWidth="1"
            opacity="0.24"
          />
        </g>

        {/* Soft Reflected Gopuram Pillars in Lower Temple Tank (Kulam) */}
        <g opacity={actNumber >= 3 ? 0.42 : 0.34}>
          <path
            d="M210,458 L590,458 L556,740 L480,740 L480,478 C460,468 340,468 320,478 L320,740 L244,740 Z"
            fill="url(#tankReflectionFade)"
          />
          <path
            d="M262,580 L538,580 L504,760 L296,760 Z"
            fill="url(#tankReflectionFade)"
            opacity="0.45"
          />
        </g>

        {/* Subtle Inner Sanctum Lamp Radiance Behind Opening */}
        <ellipse cx="400" cy="400" rx="145" ry="175" fill="url(#sanctumInnerLight)" />

        {/* Massive Carved Stone Adhisthana Base Plinth Flanking the Open Central Sanctum Gateway */}
        <g>
          {/* Left Stone Adhisthana Wing & Mouldings */}
          <path
            d="M188,458 L196,422 L196,356 L208,342 L318,342 L318,458 Z"
            fill="url(#gopuramGraniteBody)"
          />
          {/* Right Stone Adhisthana Wing & Mouldings */}
          <path
            d="M482,458 L482,342 L592,342 L604,356 L604,422 L612,458 Z"
            fill="url(#gopuramGraniteBody)"
          />
          {/* Carved Upper Architrave / Gateway Lintel & Ornamental Corbels */}
          <path
            d="M204,342 L596,342 L590,362 L492,362 C472,382 448,392 400,392 C352,392 328,382 308,362 L210,362 Z"
            fill="url(#gopuramGraniteBody)"
          />
          {/* Inner Sanctum Carved Pilasters Framing Maiden */}
          <rect
            x="304"
            y="358"
            width="18"
            height="102"
            fill="#111C16"
            stroke="#AA8950"
            strokeWidth="0.9"
            strokeOpacity="0.35"
          />
          <rect
            x="478"
            y="358"
            width="18"
            height="102"
            fill="#111C16"
            stroke="#AA8950"
            strokeWidth="0.9"
            strokeOpacity="0.35"
          />
          {/* Subtle horizontal plinth stone bands & edge light */}
          {[344, 362, 418].map((bandY) => (
            <line
              key={bandY}
              x1="202"
              y1={bandY}
              x2="598"
              y2={bandY}
              stroke="url(#gopuramTierSheen)"
              strokeWidth="1.2"
            />
          ))}
        </g>

        {/* 6 Ascending Dravidian Talas (Pyramidal Tiered Stories with Corner Kutas, Central Sala & Kudu Niches) */}
        <g>
          {GOPURAM_TIERS.map((tier, idx) => {
            const left = 400 - tier.w / 2;
            const right = 400 + tier.w / 2;
            const inset = 10 + idx * 0.5;
            const bayCount = tier.niches;
            const baySpan = tier.w / (bayCount + 1);

            return (
              <g key={tier.y}>
                {/* Stepped Trapezoidal Tier Mass */}
                <path
                  d={`M${left - 6},${tier.y + tier.h} L${left + inset},${tier.y} L${right - inset},${tier.y} L${right + 6},${tier.y + tier.h} Z`}
                  fill="url(#gopuramGraniteBody)"
                />

                {/* Corner Kuta Dome Silhouette (Left & Right) */}
                <path
                  d={`M${left + inset - 4},${tier.y + 4} Q${left + inset + 6},${tier.y - 11} ${left + inset + 16},${tier.y + 4} Z`}
                  fill="#17281F"
                  stroke="#AA8950"
                  strokeWidth="0.7"
                  strokeOpacity="0.38"
                />
                <path
                  d={`M${right - inset - 16},${tier.y + 4} Q${right - inset - 6},${tier.y - 11} ${right - inset + 4},${tier.y + 4} Z`}
                  fill="#17281F"
                  stroke="#AA8950"
                  strokeWidth="0.7"
                  strokeOpacity="0.38"
                />

                {/* Central Sculpted Sala Shrine Projection Along Vertical Spine */}
                <path
                  d={`M${400 - 24 + idx * 1.8},${tier.y + tier.h} L${400 - 20 + idx * 1.5},${tier.y - 5} L${400 + 20 - idx * 1.5},${tier.y - 5} L${400 + 24 - idx * 1.8},${tier.y + tier.h} Z`}
                  fill="#121F18"
                  stroke="#AA8950"
                  strokeWidth="0.85"
                  strokeOpacity="0.42"
                />
                {/* Ornate Central Kudu Horseshoe Arch Niche */}
                <path
                  d={`M${400 - 9},${tier.y + tier.h - 4} L${400 - 9},${tier.y + 12} A9,10 0 0 1 ${400 + 9},${tier.y + 12} L${400 + 9},${tier.y + tier.h - 4} Z`}
                  fill="#0B130F"
                  stroke="#A94C36"
                  strokeWidth="0.8"
                  strokeOpacity="0.5"
                />

                {/* Flanking Sculpted Pavilion Pilasters & Mini Arches Across Tier */}
                {Array.from({ length: bayCount }).map((_, bIdx) => {
                  const nx = left + baySpan * (bIdx + 1);
                  if (Math.abs(nx - 400) < 28) return null;
                  return (
                    <g key={bIdx} opacity="0.65">
                      <rect
                        x={nx - 5}
                        y={tier.y + 8}
                        width="10"
                        height={tier.h - 12}
                        rx="4"
                        fill="#0C1510"
                        stroke="#AA8950"
                        strokeWidth="0.55"
                        strokeOpacity="0.32"
                      />
                    </g>
                  );
                })}

                {/* Overhanging Kapotam Stone Eave Rim Catching Warm Moonlight/Gold */}
                <line
                  x1={left - 8}
                  y1={tier.y + tier.h}
                  x2={right + 8}
                  y2={tier.y + tier.h}
                  stroke="url(#gopuramTierSheen)"
                  strokeWidth="1.5"
                />
                <line
                  x1={left + inset}
                  y1={tier.y}
                  x2={right - inset}
                  y2={tier.y}
                  stroke="#AA8950"
                  strokeWidth="0.7"
                  strokeOpacity="0.28"
                />
              </g>
            );
          })}
        </g>

        {/* Crowning Barrel-Vaulted Sala-Shikhara Roof & Sculpted Gables */}
        <g>
          {/* Roof Neck (Griva) */}
          <rect
            x="336"
            y="82"
            width="128"
            height="14"
            fill="#14231B"
            stroke="#AA8950"
            strokeWidth="0.9"
            strokeOpacity="0.45"
          />
          {/* Iconic Dravidian Swept Sala-Shikhara Dome Crest */}
          <path
            d="M322,84 C320,56 346,42 400,42 C454,42 480,56 478,84 C456,88 344,88 322,84 Z"
            fill="#172A20"
            stroke="#AA8950"
            strokeWidth="1.4"
            strokeOpacity="0.68"
          />
          {/* Sculpted Side Gables (Mahanasika Flared Finials at Ends of Roof Ridge) */}
          <path
            d="M312,86 C318,68 326,56 332,48 C332,62 336,74 334,86 Z"
            fill="#1A2E23"
            stroke="#AA8950"
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          <path
            d="M488,86 C482,68 474,56 468,48 C468,62 464,74 466,86 Z"
            fill="#1A2E23"
            stroke="#AA8950"
            strokeWidth="1"
            strokeOpacity="0.6"
          />

          {/* 7 Golden Kalasam Sacred Spire Finials Crowing the Roof Ridge */}
          <g filter="url(#kalasamSoftGlow)">
            {[344, 362, 381, 400, 419, 438, 456].map((kx, i) => {
              const isCenter = i === 3;
              const topY = isCenter ? 16 : 23;
              const baseR = isCenter ? 4.2 : 3.2;
              return (
                <g key={kx}>
                  <ellipse cx={kx} cy={39} rx={baseR * 1.15} ry="3" fill="url(#kalasamGoldGrad)" />
                  <path
                    d={`M${kx - baseR * 0.72},38 Q${kx},${(38 + topY) / 2} ${kx},${topY} Q${kx},${(38 + topY) / 2} ${kx + baseR * 0.72},38 Z`}
                    fill="url(#kalasamGoldGrad)"
                  />
                  <circle cx={kx} cy={topY} r={isCenter ? 1.8 : 1.3} fill="#FAF6EC" />
                </g>
              );
            })}
          </g>
        </g>

        {/* Soft Volumetric Fog Wash Across Temple Courtyard & Waterline so Base Never Looks Pasted */}
        <ellipse cx="400" cy="456" rx="340" ry="38" fill="url(#templeBaseMistFade)" />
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
