/**
 * Vector artwork components for the Torii Shrine Intro.
 */

/**
 * Exact symmetrical mountain-and-lake horizon silhouette matching intro.mp4 (mirrored along 50% Y).
 */
export function MirroredHorizonCurves({ scaleY = 1, opacity = 1 }) {
  return (
    <svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 z-[2] h-[44vh] w-full"
      style={{
        opacity,
        transform: `translateY(-50%) scaleY(${scaleY.toFixed(3)})`,
      }}
    >
      <path
        d={[
          'M0,210',
          'C36,204 78,162 128,136',
          'C178,110 232,110 288,140',
          'C350,174 410,196 472,198',
          'C542,200 606,158 720,152',
          'C834,158 898,200 968,198',
          'C1030,196 1090,174 1152,140',
          'C1208,110 1262,110 1312,136',
          'C1362,162 1404,204 1440,210',
          // Exact mirror image across midline (y = 210)
          'C1404,216 1362,258 1312,284',
          'C1262,310 1208,310 1152,280',
          'C1090,246 1030,224 968,222',
          'C898,220 834,262 720,268',
          'C606,262 542,220 472,222',
          'C410,224 350,246 288,280',
          'C232,310 178,310 128,284',
          'C78,258 36,216 0,210',
          'Z',
        ].join(' ')}
        fill="#050406"
      />
    </svg>
  );
}

/**
 * Full-height glowing crimson Torii gate with pointed upper kasagi wing tips,
 * dark lacquered core, water-mirror reflection, and Act 3 neon framing bars.
 */
export function MonumentalToriiTemple({ gridOpacity = 0 }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Act 3 Sacred Geometric Neon Framing Lines */}
      {gridOpacity > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ opacity: gridOpacity }}
        >
          <div className="relative h-full w-[min(94vw,860px)]">
            {/* 4 Upper Stacked Horizontal Light Bars Behind/Across Kasagi */}
            {[12.5, 15.8, 19.2, 22.8].map((topPct, idx) => (
              <div
                key={topPct}
                className="absolute h-[1.5px] bg-gradient-to-r from-transparent via-[#FFEBF3] to-transparent shadow-[0_0_12px_rgba(249,168,212,0.92)]"
                style={{
                  top: `${topPct}%`,
                  left: `${8 + idx * 3.5}%`,
                  right: `${8 + idx * 3.5}%`,
                }}
              />
            ))}

            {/* Left & Right Triple Vertical Light Pillars Flanking Both Torii Columns */}
            {[17, 20.5, 24].map((offsetPct) => (
              <div key={`rail-${offsetPct}`}>
                <div
                  className="absolute top-[11%] bottom-[26%] w-[1.5px] bg-gradient-to-b from-transparent via-[#FFEBF3] to-transparent shadow-[0_0_10px_rgba(249,168,212,0.85)]"
                  style={{ left: `${offsetPct}%` }}
                />
                <div
                  className="absolute top-[11%] bottom-[26%] w-[1.5px] bg-gradient-to-b from-transparent via-[#FFEBF3] to-transparent shadow-[0_0_10px_rgba(249,168,212,0.85)]"
                  style={{ right: `${offsetPct}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full-Height Neon Crimson Torii Gate */}
      <svg
        viewBox="0 0 800 900"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-auto max-w-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <filter id="toriiCrimsonBloom" x="-45%" y="-45%" width="190%" height="190%">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#FF2820" floodOpacity="0.96" />
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="18"
              floodColor="#DC2626"
              floodOpacity="0.68"
            />
          </filter>
          <linearGradient id="toriiColumnFill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#140506" />
            <stop offset="30%" stopColor="#050203" />
            <stop offset="70%" stopColor="#050203" />
            <stop offset="100%" stopColor="#140506" />
          </linearGradient>
        </defs>

        {/* Mirrored Dark Water Reflection of Pillars Beneath Horizon */}
        <g opacity="0.32">
          <rect x="234" y="470" width="24" height="420" fill="#0B0304" />
          <rect x="542" y="470" width="24" height="420" fill="#0B0304" />
        </g>

        {/* Towering Lacquered Black & Razor Neon-Red Torii Structure */}
        <g filter="url(#toriiCrimsonBloom)">
          {/* Twin Tall Hashira Columns Extending Cleanly to Bottom Edge */}
          <rect
            x="232"
            y="144"
            width="28"
            height="760"
            fill="url(#toriiColumnFill)"
            stroke="#FF2B22"
            strokeWidth="2.8"
          />
          <rect
            x="540"
            y="144"
            width="28"
            height="760"
            fill="url(#toriiColumnFill)"
            stroke="#FF2B22"
            strokeWidth="2.8"
          />

          {/* Secondary Horizontal Nuki Crossbar */}
          <rect
            x="170"
            y="196"
            width="460"
            height="22"
            rx="2"
            fill="#070304"
            stroke="#FF2B22"
            strokeWidth="2.4"
          />

          {/* Central Gakuzuka Strut Tablet */}
          <rect
            x="384"
            y="134"
            width="32"
            height="64"
            fill="#070304"
            stroke="#FF2B22"
            strokeWidth="2.4"
          />

          {/* Iconic Flared Upward Kasagi Wing Horns (matches frame 00:00 corner triangles!) */}
          <polygon
            points="92,42 152,66 130,96 76,56"
            fill="#090304"
            stroke="#FF3128"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="708,42 648,66 670,96 724,56"
            fill="#090304"
            stroke="#FF3128"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* Massive Swept Upper Kasagi Lintel Beam */}
          <path
            d="M110,72 Q400,96 690,72 L674,118 Q400,138 126,118 Z"
            fill="#070304"
            stroke="#FF2B22"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M148,120 L652,120 L646,144 Q400,154 154,144 Z"
            fill="#060203"
            stroke="#FF2B22"
            strokeWidth="2.2"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * High-detail vector anime Shrine Maiden hovering in center Torii frame,
 * wearing glowing white kimono painted with crimson-pink cherry blossoms,
 * bent knee & trailing dark hakama, and holding a luminous cyan-jade flute.
 */
export function ShrineMaidenHero() {
  return (
    <svg
      viewBox="0 0 360 440"
      className="h-full w-full overflow-visible drop-shadow-[0_14px_34px_rgba(0,0,0,0.9)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="maidenAura" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#FFF5F8" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#FF96B8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FF2A22" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kimonoWhiteSakura" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#FFF0F5" />
          <stop offset="100%" stopColor="#FAD2DF" />
        </linearGradient>
        <linearGradient id="kimonoFoldShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8C8D8" />
          <stop offset="100%" stopColor="#D68CA6" />
        </linearGradient>
        <linearGradient id="hakamaDrape" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E181E" />
          <stop offset="70%" stopColor="#090709" />
          <stop offset="100%" stopColor="#020202" />
        </linearGradient>
        <linearGradient id="fluteCyanGlow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="35%" stopColor="#E0FFFF" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
        <filter id="cyanFluteBloom" x="-40%" y="-80%" width="180%" height="260%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#22D3EE" floodOpacity="0.95" />
          <feDropShadow dx="0" dy="0" stdDeviation="14" floodColor="#5EEAD4" floodOpacity="0.7" />
        </filter>
      </defs>

      {/* Subtle Luminous Halo Around Maiden Silhouette */}
      <ellipse cx="182" cy="195" rx="145" ry="160" fill="url(#maidenAura)" />

      {/* Trailing Dark Indigo Hair Flowing to Lower Left Behind Waist */}
      <path
        d="M172,72 C142,82 126,118 118,162 C110,192 94,218 70,236 C96,232 120,214 134,188 C132,208 118,230 98,244 C126,238 148,214 158,184 L196,174 C210,138 206,86 184,70 Z"
        fill="#140F17"
      />

      {/* Lower Pleated Black Hakama & Poised Suspended Legs (matching 00:01–00:10 silhouette) */}
      <path
        d="M142,230 C134,270 132,320 144,370 C156,374 166,386 168,396 C174,380 180,350 182,318 C186,352 178,390 172,418 C188,410 202,386 212,350 C226,306 226,256 208,224 Z"
        fill="url(#hakamaDrape)"
      />

      {/* Bent Left Knee & Calf Silhouetted Gracefully in Front of Flowing Robes */}
      <path
        d="M150,226 C128,250 118,274 134,300 L152,324 C156,310 162,292 156,274 C166,254 182,240 198,232 Z"
        fill="#FFF7FA"
        stroke="#DCA0B5"
        strokeWidth="1.2"
      />
      <path d="M145,314 C144,326 146,336 152,340 C158,334 160,322 156,314 Z" fill="#FFFDF9" />

      {/* Massive Billowing White Sakura-Patterned Furisode Cape / Sleeve Flowing Right */}
      <path
        d="M168,128 C140,142 116,174 102,216 C120,238 144,248 164,254 C178,274 202,294 236,312 C264,282 288,244 308,210 C282,190 258,170 236,144 C216,128 192,120 168,128 Z"
        fill="url(#kimonoWhiteSakura)"
        stroke="#E6ADC1"
        strokeWidth="1.4"
      />

      {/* Inner Layered Silk Shadow Folds on Sweeping Sleeve */}
      <path
        d="M190,152 C214,176 238,210 258,256 C236,274 214,282 192,268 C178,242 174,198 190,152 Z"
        fill="url(#kimonoFoldShade)"
        opacity="0.48"
      />
      <path
        d="M142,202 C164,228 196,246 238,256"
        stroke="#CE88A2"
        strokeWidth="1.4"
        fill="none"
        opacity="0.55"
      />

      {/* Flowing Upper-Left Sleeve Draped Toward Held Flute */}
      <path
        d="M156,126 C130,132 106,142 94,160 C114,178 140,188 164,174 Z"
        fill="url(#kimonoWhiteSakura)"
        stroke="#E6ADC1"
        strokeWidth="1.2"
      />

      {/* Deep Crimson & Ink Obi Waist Sash */}
      <path
        d="M154,196 C174,206 196,204 214,194 L210,224 C190,234 166,232 148,220 Z"
        fill="#181216"
      />
      <path d="M156,198 C174,206 196,205 212,197" stroke="#DC2626" strokeWidth="2.8" fill="none" />

      {/* Painted Vermilion-Pink Sakura Blossom Branches & Petals Across White Furisode */}
      <g opacity="0.88">
        <path
          d="M210,168 C228,186 248,204 274,220 M240,196 C252,216 254,238 242,264 M154,180 C168,200 182,222 196,248"
          stroke="#7F1D1D"
          strokeWidth="1.5"
          fill="none"
          opacity="0.65"
        />
        {[
          [222, 174, 11],
          [246, 198, 12.5],
          [268, 214, 9.5],
          [238, 240, 11.5],
          [206, 232, 10],
          [176, 194, 8.5],
          [134, 186, 9],
          [184, 260, 9.5],
          [258, 246, 8],
        ].map(([cx, cy, r], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy}) rotate(${idx * 24})`}>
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
              opacity="0.65"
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
            <circle cx="0" cy="0" r={r * 0.2} fill="#FFFBEB" />
          </g>
        ))}
      </g>

      {/* Poised Neck, Tilted Pale Anime Profile & Wind-Tossed Locks */}
      <path d="M172,102 L188,102 L190,126 L170,126 Z" fill="#FFF2E8" />
      <ellipse cx="177" cy="87" rx="15" ry="18" fill="#FFF5EE" />
      {/* Crown Hair, Wispy Bangs & Back Bun */}
      <path
        d="M161,84 C160,60 182,54 198,66 C206,76 202,96 190,104 C192,86 182,74 166,82 Z"
        fill="#130E16"
      />
      <path d="M164,82 C158,90 158,98 164,104" stroke="#130E16" strokeWidth="2.4" fill="none" />
      <circle cx="191" cy="60" r="10" fill="#130E16" />

      {/* Bright Glowing Pink Cherry Blossom Hair Pin Crown */}
      <g transform="translate(182, 56)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7.5"
            rx="5.2"
            ry="7.5"
            transform={`rotate(${deg})`}
            fill="#F472B6"
          />
        ))}
        <circle cx="0" cy="0" r="3.4" fill="#FFFBEB" />
      </g>

      {/* Delicate Arms Raised Gently Holding the Horizontal Glowing Jade-Cyan Flute */}
      <path
        d="M164,132 C148,130 134,118 124,104"
        stroke="#FFE8DC"
        strokeWidth="7.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M190,134 C178,124 168,112 162,102"
        stroke="#FFE8DC"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />

      {/* Luminous Cyan Spirit Flute Across Lip Line */}
      <g filter="url(#cyanFluteBloom)" transform="rotate(-3 148 102)">
        <rect x="86" y="99" width="114" height="6" rx="3" fill="url(#fluteCyanGlow)" />
        <circle cx="92" cy="102" r="7.5" fill="#22D3EE" opacity="0.62" />
        <circle cx="92" cy="102" r="3.6" fill="#ECFEFF" />
      </g>
    </svg>
  );
}
