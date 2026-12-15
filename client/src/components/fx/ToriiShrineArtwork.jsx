/**
 * Refined anime key-art vector layers matching e:\Downloads\intro.mp4.
 * Features the mirrored soundwave/mountain horizon, glowing crimson Torii eaves & rails,
 * and continuous sakura-kimono flute maiden without harsh boxy cutouts.
 */

/**
 * Symmetrical mirrored horizon & mountain contour dividing upper sky from mirrored water.
 */
export function MirroredHorizonCurves({ svgRef, actNumber = 1 }) {
  const centerDomeY = actNumber === 3 ? 198 : actNumber === 4 ? 174 : 152;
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
        fill="#050406"
      />
    </svg>
  );
}

/**
 * Towering Neon Crimson Torii Gate with authentic upturned flared eaves matching 00:00,
 * intense vertical crimson pillar illumination, and Act 3 white neon framing rails.
 */
export function MonumentalToriiTemple({ gridRef, actNumber = 1 }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Act 3 Sacred Geometric White Neon Framing Cage */}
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
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="16%" stopColor="#FFF5FA" stopOpacity="0.96" />
              <stop offset="84%" stopColor="#FFF5FA" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="barFadeH" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="12%" stopColor="#FFF5FA" stopOpacity="0.96" />
              <stop offset="88%" stopColor="#FFF5FA" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="neonLineGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4"
                floodColor="#F9A8D4"
                floodOpacity="0.95"
              />
            </filter>
          </defs>

          <g filter="url(#neonLineGlow)">
            {[100, 128, 156, 184].map((y, idx) => (
              <rect
                key={y}
                x={120 + idx * 42}
                y={y}
                width={960 - idx * 84}
                height="2"
                fill="url(#barFadeH)"
              />
            ))}
            {[384, 400, 416].map((x) => (
              <rect key={`l-${x}`} x={x} y="150" width="2" height="710" fill="url(#railFadeV)" />
            ))}
            {[784, 800, 816].map((x) => (
              <rect key={`r-${x}`} x={x} y="150" width="2" height="710" fill="url(#railFadeV)" />
            ))}
          </g>
        </svg>
      </div>

      {/* Towering Neon Crimson Torii Structure */}
      <svg
        viewBox="0 0 800 900"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-auto max-w-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <filter id="toriiCrimsonBloom" x="-45%" y="-45%" width="190%" height="190%">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#FF2E22" floodOpacity="0.98" />
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="20"
              floodColor="#DC2626"
              floodOpacity="0.82"
            />
          </filter>
          <linearGradient id="pillarRimFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF3B30" stopOpacity="0.98" />
            <stop offset="68%" stopColor="#FF2820" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#DC2626" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="pillarBodyFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050203" stopOpacity="1" />
            <stop offset="72%" stopColor="#050203" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#050203" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g opacity={actNumber >= 3 ? 0.34 : 0.22}>
          <rect x="250" y="454" width="32" height="446" fill="url(#pillarBodyFade)" />
          <rect x="518" y="454" width="32" height="446" fill="url(#pillarBodyFade)" />
        </g>

        <g filter="url(#toriiCrimsonBloom)">
          <rect x="248" y="108" width="34" height="796" fill="url(#pillarBodyFade)" />
          <line
            x1="248"
            y1="108"
            x2="248"
            y2="904"
            stroke="url(#pillarRimFade)"
            strokeWidth="3.2"
          />
          <line
            x1="282"
            y1="108"
            x2="282"
            y2="904"
            stroke="url(#pillarRimFade)"
            strokeWidth="2.4"
          />

          <rect x="518" y="108" width="34" height="796" fill="url(#pillarBodyFade)" />
          <line
            x1="518"
            y1="108"
            x2="518"
            y2="904"
            stroke="url(#pillarRimFade)"
            strokeWidth="2.4"
          />
          <line
            x1="552"
            y1="108"
            x2="552"
            y2="904"
            stroke="url(#pillarRimFade)"
            strokeWidth="3.2"
          />

          {/* Secondary Nuki Crossbeam */}
          <rect
            x="202"
            y="156"
            width="396"
            height="22"
            fill="#050203"
            stroke="#FF2B22"
            strokeWidth="2.2"
          />

          {/* Center Gakuzuka Strut */}
          <rect
            x="386"
            y="112"
            width="28"
            height="46"
            fill="#050203"
            stroke="#FF2B22"
            strokeWidth="2"
          />

          {/* Swept Upper Kasagi Cap with Integrated Geometric Wing Flares (matching 00:00 corners) */}
          <path
            d="M116,46 L176,66 L624,66 L684,46 L650,112 C535,126 265,126 150,112 Z"
            fill="#050203"
            stroke="#FF3328"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M126,52 L176,72 L624,72 L674,52"
            fill="none"
            stroke="#FF6358"
            strokeWidth="1.6"
            opacity="0.88"
          />
        </g>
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
          <stop offset="0%" stopColor="#FFF8FB" stopOpacity="0.52" />
          <stop offset="48%" stopColor="#FF9EC0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FF2820" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kimonoBrightSilk" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="56%" stopColor="#FFF3F7" />
          <stop offset="100%" stopColor="#F9C9DA" />
        </linearGradient>
        <linearGradient id="kimonoRoseFold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4B6CB" />
          <stop offset="100%" stopColor="#CA7B97" />
        </linearGradient>
        <linearGradient id="fluteJadeBeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="45%" stopColor="#ECFEFF" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
        <filter id="fluteCyanBloom" x="-45%" y="-90%" width="190%" height="280%">
          <feDropShadow dx="0" dy="0" stdDeviation="6.5" floodColor="#22D3EE" floodOpacity="0.98" />
          <feDropShadow dx="0" dy="0" stdDeviation="16" floodColor="#5EEAD4" floodOpacity="0.72" />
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
          stroke="#9F1239"
          strokeWidth="0.95"
          fill="none"
          opacity="0.58"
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
              fill="#E11D48"
              opacity="0.58"
            />
            <ellipse
              cx={r * 0.42}
              cy={-r * 0.14}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(72)"
              fill="#FB7185"
              opacity="0.62"
            />
            <ellipse
              cx={r * 0.26}
              cy={r * 0.38}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(144)"
              fill="#F43F5E"
              opacity="0.56"
            />
            <ellipse
              cx={-r * 0.26}
              cy={r * 0.38}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(-144)"
              fill="#FDA4AF"
              opacity="0.64"
            />
            <ellipse
              cx={-r * 0.42}
              cy={-r * 0.14}
              rx={r * 0.34}
              ry={r * 0.48}
              transform="rotate(-72)"
              fill="#FB7185"
              opacity="0.6"
            />
            <circle cx="0" cy="0" r={r * 0.18} fill="#FFFBEB" />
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
            fill="#F472B6"
          />
        ))}
        <circle cx="0" cy="0" r="2.8" fill="#FFFBEB" />
      </g>

      {/* Slender Delicate Arms Holding Glowing Horizontal Flute */}
      <path
        d="M162,120 C148,118 139,108 132,96"
        stroke="#FFE8DC"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M185,122 C175,114 168,104 162,95"
        stroke="#FFE8DC"
        strokeWidth="3.8"
        strokeLinecap="round"
        fill="none"
      />

      <g filter="url(#fluteCyanBloom)" transform="rotate(-4 148 94)">
        <rect x="90" y="92" width="110" height="4.4" rx="2.2" fill="url(#fluteJadeBeam)" />
        <circle cx="96" cy="94" r="6" fill="#22D3EE" opacity="0.65" />
        <circle cx="96" cy="94" r="2.6" fill="#ECFEFF" />
      </g>
    </svg>
  );
}
