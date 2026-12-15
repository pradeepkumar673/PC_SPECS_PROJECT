import { useId } from 'react';

/**
 * Manga & comic-book graphic accents tailored exclusively to the Gaming Intelligence Platform palette:
 * Dark Forest (#14231B), Deep Forest (#203B2B), Forest Green (#294C36), Moss (#718A5D),
 * Parchment (#F1E8D2), Aged Paper (#E5D7B9), Warm Ivory (#FAF6EC), Ink Black (#211F1B),
 * Antique Gold (#AA8950), Vermilion (#A94C36), and Blossom Pink (#E9A6B7).
 */

/**
 * Classic comic-book puffy thinking cloud SVG bubble with trailing descending orbs.
 */
export function ComicThoughtCloud({ kicker, thought, tailDirection = 'left', className = '' }) {
  const orbAlign = tailDirection === 'right' ? 'items-end pr-6' : 'items-start pl-6';
  const offsetDir = tailDirection === 'right' ? '-translate-x-2' : 'translate-x-2';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-flex flex-col select-none ${className}`}
    >
      <div className="relative rounded-[28px] border-2 border-[#211F1B] bg-[#FAF6EC] px-4 py-2.5 text-[#211F1B] shadow-[4px_5px_0_#211F1B]">
        {/* Decorative puffy cloud top/side scallops anchored cleanly without clipping text */}
        <span className="absolute -top-2.5 left-5 h-5 w-8 rounded-full border-t-2 border-r-2 border-l-2 border-[#211F1B] bg-[#FAF6EC]" />
        <span className="absolute -top-3 right-7 h-6 w-9 rounded-full border-t-2 border-r-2 border-l-2 border-[#211F1B] bg-[#FAF6EC]" />
        <span className="absolute top-3 -left-2 h-6 w-4 rounded-l-full border-y-2 border-l-2 border-[#211F1B] bg-[#FAF6EC]" />
        <span className="absolute top-3 -right-2 h-6 w-4 rounded-r-full border-y-2 border-r-2 border-[#211F1B] bg-[#FAF6EC]" />

        <div className="relative z-10">
          {kicker && (
            <span className="font-anime block text-[9px] tracking-wider text-[#A94C36] uppercase">
              {kicker}
            </span>
          )}
          <span className="block text-xs leading-snug font-bold text-[#14231B] sm:text-[13px]">
            {thought}
          </span>
        </div>
      </div>

      {/* Descending comic thought orbs */}
      <div className={`mt-1 flex flex-col gap-1 ${orbAlign}`}>
        <span className="h-3 w-3 rounded-full border-2 border-[#211F1B] bg-[#FAF6EC] shadow-[2px_2px_0_#211F1B]" />
        <span
          className={`h-2 w-2 rounded-full border-2 border-[#211F1B] bg-[#F1E8D2] shadow-[1.5px_1.5px_0_#211F1B] ${offsetDir}`}
        />
      </div>
    </div>
  );
}

const BURST_TONES = {
  vermilion: { fill: '#A94C36', stroke: '#211F1B', text: '#FAF6EC', outer: '#AA8950' },
  gold: { fill: '#AA8950', stroke: '#211F1B', text: '#14231B', outer: '#FAF6EC' },
  blossom: { fill: '#E9A6B7', stroke: '#211F1B', text: '#14231B', outer: '#FAF6EC' },
  forest: { fill: '#203B2B', stroke: '#211F1B', text: '#FAF6EC', outer: '#AA8950' },
};

/**
 * Spiked comic-book action starburst ("BOOM!!", "60+ FPS!", "LIVE!") with crisp ink outline.
 */
export function ComicActionBurst({
  label = 'BOOM!!',
  tone = 'vermilion',
  tilt = -6,
  className = '',
}) {
  const palette = BURST_TONES[tone] || BURST_TONES.vermilion;

  return (
    <div
      aria-hidden="true"
      style={{ transform: `rotate(${tilt}deg)` }}
      className={`pointer-events-none relative inline-flex h-16 w-28 items-center justify-center select-none sm:h-20 sm:w-32 ${className}`}
    >
      <svg viewBox="0 0 160 100" className="h-full w-full overflow-visible">
        {/* Hard comic offset shadow polygon */}
        <polygon
          points="80,4 95,24 122,8 124,33 154,28 136,50 156,70 128,72 135,96 105,82 86,98 72,81 44,96 47,72 12,80 28,56 4,40 31,32 18,10 52,24 66,4"
          transform="translate(4, 4)"
          fill="#211F1B"
        />
        {/* Secondary theme rim spike */}
        <polygon
          points="80,4 95,24 122,8 124,33 154,28 136,50 156,70 128,72 135,96 105,82 86,98 72,81 44,96 47,72 12,80 28,56 4,40 31,32 18,10 52,24 66,4"
          transform="translate(2, 2)"
          fill={palette.outer}
        />
        {/* Main jagged comic starburst */}
        <polygon
          points="80,4 95,24 122,8 124,33 154,28 136,50 156,70 128,72 135,96 105,82 86,98 72,81 44,96 47,72 12,80 28,56 4,40 31,32 18,10 52,24 66,4"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <span
        style={{ color: palette.text, textShadow: '1.5px 1.5px 0 #211F1B' }}
        className="font-anime absolute text-center text-sm leading-none font-bold tracking-wider uppercase sm:text-base"
      >
        {label}
      </span>
    </div>
  );
}

/**
 * Crisp 5-point anime manga star emblem with bold ink outline, comic shadow, and highlight glint.
 */
export function MangaSparkleGlint({ color = '#FAF6EC', stroke = '#211F1B', className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Hard comic offset shadow */}
      <polygon
        points="32,4 39.8,21.4 58.6,23.6 44.6,36.6 48.5,55.2 32,45.8 15.5,55.2 19.4,36.6 5.4,23.6 24.2,21.4"
        transform="translate(3, 3)"
        fill="#211F1B"
      />
      {/* Main 5-point comic star body */}
      <polygon
        points="32,4 39.8,21.4 58.6,23.6 44.6,36.6 48.5,55.2 32,45.8 15.5,55.2 19.4,36.6 5.4,23.6 24.2,21.4"
        fill={color}
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Crisp top-left specular highlight facet */}
      <polygon
        points="32,10 35.8,22.2 26.2,28.5 14.5,24.8 25.5,22"
        fill="#FFFFFF"
        fillOpacity="0.48"
      />
    </svg>
  );
}

export const MangaStarLogo = MangaSparkleGlint;

/**
 * Miniature anime character-sheet COLOR swatch strip inspired by key-art character banners.
 */
export function MangaColorSwatchTag({ label = 'COLOR', className = '' }) {
  const swatches = ['#14231B', '#294C36', '#AA8950', '#E9A6B7', '#FAF6EC'];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-center gap-2 rounded-sm border-2 border-[#211F1B] bg-[#FAF6EC] px-2.5 py-1 shadow-[3px_3px_0_#211F1B] select-none ${className}`}
    >
      <span className="font-anime text-[9px] font-bold tracking-[0.18em] text-[#211F1B] uppercase">
        {label}
      </span>
      <span className="flex items-center gap-0.5">
        {swatches.map((hex) => (
          <span
            key={hex}
            style={{ backgroundColor: hex }}
            className="h-2.5 w-2.5 border border-[#211F1B]"
          />
        ))}
      </span>
    </div>
  );
}

/**
 * Framed dark anime spec-tag pill inspired by "MODIFIER ■" / "TRAILBLAZER ■" callouts.
 */
export function AnimeCharacterTag({
  label = 'SYSTEM CODEX',
  accentColor = '#E9A6B7',
  className = '',
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-center gap-2 border-2 border-[#211F1B] bg-[#14231B] px-2.5 py-1 shadow-[3px_3px_0_#AA8950] select-none ${className}`}
    >
      <span className="font-anime text-[10px] font-bold tracking-[0.16em] text-[#FAF6EC] uppercase italic">
        {label}
      </span>
      <span
        style={{ backgroundColor: accentColor }}
        className="h-2.5 w-2.5 border border-[#FAF6EC]/70"
      />
    </div>
  );
}

/**
 * Vertical telemetry readout card matching the "16:53 FRIDAY / DATE" anime UI block.
 */
export function AnimeTelemetryBadge({
  primary = '60+',
  secondary = 'FPS BENCH',
  caption = 'DETERMINISTIC',
  className = '',
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-stretch overflow-hidden rounded border-2 border-[#211F1B] bg-[#203B2B] shadow-[3px_3px_0_#AA8950] select-none ${className}`}
    >
      <div className="flex flex-col justify-center bg-[#14231B] px-2.5 py-1 text-center">
        <span className="font-numeric text-sm leading-none font-bold text-[#FAF6EC]">
          {primary}
        </span>
        <span className="font-anime mt-0.5 text-[8px] font-bold tracking-widest text-[#E9A6B7] uppercase">
          {caption}
        </span>
      </div>
      <div className="flex items-center border-l border-[#AA8950]/50 bg-[#F1E8D2] px-2 py-1">
        <span className="font-anime text-[9px] font-bold tracking-[0.16em] text-[#211F1B] uppercase [writing-mode:vertical-rl]">
          {secondary}
        </span>
      </div>
    </div>
  );
}

/**
 * Oversized slanted hollow-outlined anime poster typography sliced by sleek speed stripes & star glints.
 */
export function MangaBackdropTitle({ text, tone = 'dark', className = '' }) {
  const isLight = tone === 'light';
  const fillColor = isLight ? 'rgba(20, 35, 27, 0.06)' : 'rgba(250, 246, 236, 0.045)';
  const strokeColor = isLight ? 'rgba(33, 31, 27, 0.24)' : 'rgba(170, 137, 80, 0.34)';
  const stripeMain = isLight ? 'rgba(170, 137, 80, 0.42)' : 'rgba(233, 166, 183, 0.35)';
  const stripeSub = isLight ? 'rgba(33, 31, 27, 0.28)' : 'rgba(250, 246, 236, 0.22)';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 overflow-hidden select-none ${className}`}
    >
      <div className="relative mx-auto flex max-w-7xl items-center justify-center">
        <div
          style={{
            color: fillColor,
            WebkitTextStroke: `2px ${strokeColor}`,
          }}
          className="font-manga-outline -skew-x-12 text-center text-[72px] leading-none font-extrabold tracking-[0.04em] whitespace-nowrap uppercase italic sm:text-[124px] lg:text-[168px]"
        >
          {text}
        </div>
        {/* Signature horizontal slicing speed bars across the poster lettering */}
        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between px-4 sm:px-10">
          <div className="flex items-center gap-2">
            <span
              style={{ backgroundColor: stripeMain }}
              className="h-1.5 w-20 rounded-full border border-[#211F1B]/35 sm:h-2 sm:w-44"
            />
            <span
              style={{ backgroundColor: stripeSub }}
              className="h-1.5 w-5 rounded-full sm:h-2 sm:w-8"
            />
          </div>
          <div className="flex items-center gap-2">
            <span
              style={{ backgroundColor: stripeSub }}
              className="h-1.5 w-6 rounded-full sm:h-2 sm:w-10"
            />
            <span
              style={{ backgroundColor: stripeMain }}
              className="h-1.5 w-24 rounded-full border border-[#211F1B]/35 sm:h-2 sm:w-52"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Stylized vector manga cloud & floating wind-pill rim inspired by comic/anime header collages.
 */
export function MangaCloudBand({ position = 'bottom', surface = 'forest', className = '' }) {
  const isAgedPaper = surface === 'aged-paper';
  const isParchment = surface === 'parchment';
  const fill = isAgedPaper ? '#E5D7B9' : isParchment ? '#F1E8D2' : '#14231B';
  const subFill = isAgedPaper ? '#F1E8D2' : isParchment ? '#E5D7B9' : '#203B2B';
  const stroke = '#211F1B';
  const pillFill = '#AA8950';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 overflow-hidden select-none ${
        position === 'top' ? 'top-0' : 'bottom-0'
      } ${className}`}
    >
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        className={`block h-10 w-full sm:h-14 ${position === 'top' ? 'scale-y-[-1]' : ''}`}
      >
        {/* Soft depth cloud shelf */}
        <path
          d="M0 84 L0 56 C48 34 115 34 162 56 C206 24 292 22 344 50 C406 20 492 24 544 52 C606 28 696 30 748 56 C810 24 892 24 948 52 C1006 20 1096 22 1150 50 C1214 26 1300 28 1358 54 C1392 42 1420 44 1440 54 L1440 84 Z"
          fill={subFill}
          fillOpacity="0.65"
        />
        {/* Crisp inked foreground puffy manga clouds */}
        <path
          d="M-4 84 L-4 64 C38 42 96 42 138 64 C182 38 248 40 288 64 C340 40 416 42 464 66 C524 44 592 46 644 66 C704 40 778 40 832 64 C884 36 958 38 1008 62 C1064 38 1138 40 1190 62 C1248 40 1324 42 1378 62 C1404 52 1426 52 1444 60 L1444 84 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Horizontal elongated manga speed clouds / gold bars */}
        <rect
          x="84"
          y="22"
          width="112"
          height="9"
          rx="4.5"
          fill={pillFill}
          fillOpacity="0.55"
          stroke={stroke}
          strokeWidth="1.6"
        />
        <rect
          x="1220"
          y="18"
          width="136"
          height="10"
          rx="5"
          fill={pillFill}
          fillOpacity="0.55"
          stroke={stroke}
          strokeWidth="1.6"
        />
        <rect
          x="1090"
          y="34"
          width="72"
          height="7"
          rx="3.5"
          fill={fill}
          fillOpacity="0.85"
          stroke={stroke}
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}

/**
 * Realistic hand-torn aged-parchment section transition using the same fractal-noise paper
 * fiber displacement and exposed inner deckle pulp lip as the global Navbar TornPaperEdge.
 */
export function TornPaperDivider({
  fromColor = '#F1E8D2',
  toColor = '#E5D7B9',
  pulpColor = '#D2BA8A',
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const underFilterId = `sectionTornUnder-${uid}`;
  const frontFilterId = `sectionTornFront-${uid}`;

  return (
    <div
      aria-hidden="true"
      data-testid="torn-paper-divider"
      style={{ backgroundColor: toColor }}
      className={`pointer-events-none relative w-full overflow-hidden select-none ${className}`}
    >
      <svg viewBox="0 0 1440 34" preserveAspectRatio="none" className="block h-7 w-full sm:h-9">
        <defs>
          <filter id={underFilterId} x="-2%" y="-15%" width="104%" height="190%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.05 0.21"
              numOctaves="3"
              seed="7"
              result="underNoise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="underNoise"
              scale="5.5"
              xChannelSelector="R"
              yChannelSelector="G"
              result="underTear"
            />
            <feDropShadow
              in="underTear"
              dx="0"
              dy="2.5"
              stdDeviation="2"
              floodColor="#211F1B"
              floodOpacity="0.22"
            />
          </filter>

          <filter id={frontFilterId} x="-2%" y="-15%" width="104%" height="190%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.068 0.27"
              numOctaves="4"
              seed="15"
              result="frontNoise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="frontNoise"
              scale="5.6"
              xChannelSelector="R"
              yChannelSelector="G"
              result="frontTear"
            />
            <feDropShadow
              in="frontTear"
              dx="0"
              dy="1.8"
              stdDeviation="1.4"
              floodColor="#211F1B"
              floodOpacity="0.2"
            />
          </filter>
        </defs>

        {/* Secondary torn paper pulp deckle peeking beneath the top tear */}
        <path
          d="M-8,-2 L1448,-2 L1448,18 C1375,23 1300,14 1225,20 C1150,26 1070,15 995,21 C920,26 845,14 770,19 C695,24 620,14 545,20 C470,25 390,14 315,20 C240,25 165,14 90,21 C42,24 12,17 -8,19 Z"
          fill={pulpColor}
          filter={`url(#${underFilterId})`}
        />

        {/* Primary upper parchment surface tearing across the seam */}
        <path
          d="M-8,-2 L1448,-2 L1448,13 C1382,17 1312,9 1242,14 C1172,19 1100,10 1030,15 C960,20 890,10 820,15 C750,19 680,9 610,14 C540,19 470,10 400,15 C330,19 260,9 190,15 C120,19 52,11 -8,14 Z"
          fill={fromColor}
          filter={`url(#${frontFilterId})`}
        />

        {/* Delicate Warm Ivory torn fiber lip highlight */}
        <path
          d="M-8,14 C52,11 120,19 190,15 C260,9 330,19 400,15 C470,10 540,19 610,14 C680,9 750,19 820,15 C890,10 960,20 1030,15 C1100,10 1172,19 1242,14 C1312,9 1382,17 1448,13"
          fill="none"
          stroke="#FAF6EC"
          strokeWidth="1.0"
          strokeOpacity="0.72"
          filter={`url(#${frontFilterId})`}
        />
      </svg>
    </div>
  );
}
