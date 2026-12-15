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
 * Miniature anime character-sheet COLOR swatch badge inspired by the manga banner reference.
 */
export function MangaColorSwatchTag({ label = 'COLOR', className = '' }) {
  const swatches = ['#14231B', '#294C36', '#AA8950', '#E9A6B7', '#FAF6EC'];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-flex items-center gap-1.5 rounded border-2 border-[#211F1B] bg-[#F1E8D2] px-2 py-1 shadow-[3px_3px_0_#211F1B] select-none ${className}`}
    >
      <span className="font-anime text-[9px] font-bold tracking-widest text-[#211F1B]">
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
 * Oversized hollow outlined manga background typography + sleek horizontal speed bars.
 */
export function MangaBackdropTitle({ text, tone = 'dark', className = '' }) {
  const fillColor = tone === 'light' ? 'rgba(33, 31, 27, 0.14)' : 'rgba(170, 137, 80, 0.24)';
  const barColor = tone === 'light' ? 'rgba(170, 137, 80, 0.22)' : 'rgba(250, 246, 236, 0.14)';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 overflow-hidden select-none ${className}`}
    >
      <div
        style={{
          color: fillColor,
        }}
        className="font-manga-outline text-center text-[72px] leading-none font-bold tracking-[0.06em] whitespace-nowrap uppercase sm:text-[122px] lg:text-[168px]"
      >
        {text}
      </div>
      <div
        style={{ backgroundColor: barColor }}
        className="mx-auto mt-[-22px] h-2 w-2/3 rounded-full sm:mt-[-34px] sm:h-3"
      />
    </div>
  );
}

/**
 * Stylized vector manga cloud & floating wind-pill rim inspired by comic/anime header collages.
 */
export function MangaCloudBand({ position = 'bottom', surface = 'forest', className = '' }) {
  const isParchment = surface === 'parchment';
  const fill = isParchment ? '#FAF6EC' : '#203B2B';
  const subFill = isParchment ? '#E5D7B9' : '#294C36';
  const stroke = '#211F1B';
  const pillFill = isParchment ? '#AA8950' : '#AA8950';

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
