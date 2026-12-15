import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, ShieldCheck, User, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { fireSakugaEffect, fireSakugaTooltipPop } from '../ui/sakugaFXBridge.js';
import { useToriiIntro } from '../fx/toriiIntroContext.js';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Home',
    sublabel: 'Overview',
    hint: 'Woodland overview, featured worlds & live telemetry.',
    end: true,
  },
  {
    to: '/games',
    label: 'Games',
    sublabel: 'Collection',
    hint: 'Browse curated PC titles & confidential spec folders.',
    end: false,
  },
  {
    to: '/hardware',
    label: 'Laptop Compatibility',
    sublabel: 'Hardware',
    hint: 'Match exact CPU, GPU TGP watts, VRAM & RAM configs.',
    end: false,
  },
  {
    to: '/contribute',
    label: 'Performance',
    sublabel: 'Benchmarks',
    hint: 'Inspect FPS evidence & submit measured runs.',
    end: false,
  },
  {
    to: '/overview',
    label: 'Compare',
    sublabel: 'Variants',
    hint: 'Compare laptop SKUs and playable catalog ratios.',
    end: false,
  },
  {
    to: '/design-system',
    label: 'About',
    sublabel: 'Codex',
    hint: 'Explore design tokens, UI kit & Sakuga VFX showcase.',
    end: false,
  },
];

/**
 * Wraps any header trigger with the same SakugaTooltip manga speech-bubble & spring/puff FX
 * seen on the "?" policy tooltip, anchored cleanly below the header item.
 */
function HeaderSakugaItem({ hint, align = 'center', disabled = false, children }) {
  const [open, setOpen] = useState(false);
  const triggerWrapRef = useRef(null);
  const bubbleRef = useRef(null);
  const cleanupFxRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!open || reducedMotion) return undefined;
    cleanupFxRef.current = fireSakugaTooltipPop(bubbleRef.current);
    return () => {
      cleanupFxRef.current?.();
      cleanupFxRef.current = null;
    };
  }, [open, reducedMotion]);

  const posClass =
    align === 'left' ? 'left-0' : align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2';

  const arrowPosClass =
    align === 'left' ? 'left-6' : align === 'right' ? 'right-6' : 'left-1/2 -translate-x-1/2';

  return (
    <div
      ref={triggerWrapRef}
      className="relative flex items-center"
      onMouseEnter={() => {
        if (!disabled) setOpen(true);
      }}
      onMouseLeave={() => setOpen(false)}
      onFocusCapture={() => {
        if (!disabled) setOpen(true);
      }}
      onBlurCapture={(event) => {
        if (!triggerWrapRef.current?.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDownCapture={(event) => {
        if (event.key === 'Escape') {
          setOpen(false);
        }
      }}
    >
      {children}

      {open && !disabled && hint && (
        <div
          ref={bubbleRef}
          role="tooltip"
          className={`sakuga-header-tip pointer-events-none absolute top-[calc(100%+12px)] z-50 w-max max-w-[220px] min-w-[140px] rounded-[13px] border-2 border-[#211F1B] bg-[#FAF6EC] px-3.5 py-2.5 text-center text-xs leading-snug font-extrabold text-[#211F1B] ${posClass}`}
        >
          {/* Upward ink speech-bubble tail pointing back to header item */}
          <span
            aria-hidden="true"
            className={`absolute -top-[18px] border-[9px] border-transparent border-b-[#211F1B] ${arrowPosClass}`}
          />
          <span
            aria-hidden="true"
            className={`absolute -top-[13px] z-10 border-[7px] border-transparent border-b-[#FAF6EC] ${arrowPosClass}`}
          />
          {hint}
        </div>
      )}
    </div>
  );
}

/**
 * Natural organic torn-parchment edge generated via fractal noise fiber displacement
 * so the lip reads like authentic hand-torn aged paper rather than sharp cartoon zigzags.
 * Colors blend seamlessly from #E6D8BA (header base) over #D2B888 (deeper pulp edge)
 * casting a soft forest shadow onto Dark Forest (#14231B) sections below.
 */
function TornPaperEdge({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 24"
      preserveAspectRatio="none"
      className={`pointer-events-none block w-full select-none ${className}`}
    >
      <defs>
        <filter id="tornUnderFiber" x="-2%" y="-15%" width="104%" height="185%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.055 0.2"
            numOctaves="3"
            seed="4"
            result="underNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="underNoise"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
            result="underTear"
          />
          <feDropShadow
            in="underTear"
            dx="0"
            dy="2.5"
            stdDeviation="2.2"
            floodColor="#09110C"
            floodOpacity="0.48"
          />
        </filter>

        <filter id="tornFrontFiber" x="-2%" y="-15%" width="104%" height="185%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.07 0.26"
            numOctaves="4"
            seed="11"
            result="frontNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="frontNoise"
            scale="5.2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="frontTear"
          />
          <feDropShadow
            in="frontTear"
            dx="0"
            dy="2"
            stdDeviation="1.6"
            floodColor="#14231B"
            floodOpacity="0.34"
          />
        </filter>
      </defs>

      {/* Secondary Aged Paper inner pulp layer exposed slightly beneath the main rip */}
      <path
        d="M-8,-2 L1448,-2 L1448,11 C1385,14 1320,8 1255,12 C1190,16 1110,9 1040,13 C970,17 895,9 820,12 C745,15 675,8 600,13 C525,17 445,9 370,12 C295,15 220,8 145,13 C80,17 30,10 -8,12 Z"
        fill="#CEB382"
        filter="url(#tornUnderFiber)"
      />

      {/* Primary Aged Parchment tear seamlessly continuing the navbar surface */}
      <path
        d="M-8,-2 L1448,-2 L1448,7 C1390,10 1332,5 1270,8 C1205,12 1140,6 1075,9 C1010,12 945,5 880,9 C815,12 750,5 685,8 C620,12 555,6 490,9 C425,12 360,5 295,9 C230,12 165,6 100,8 C50,10 15,6 -8,8 Z"
        fill="#E6D8BA"
        filter="url(#tornFrontFiber)"
      />

      {/* Delicate Warm Ivory torn pulp edge highlight */}
      <path
        d="M-8,8 C15,6 50,10 100,8 C165,6 230,12 295,9 C360,5 425,12 490,9 C555,6 620,12 685,8 C750,5 815,12 880,9 C945,5 1010,12 1075,9 C1140,6 1205,12 1270,8 C1332,5 1390,10 1448,7"
        fill="none"
        stroke="#FAF6EC"
        strokeWidth="0.9"
        strokeOpacity="0.68"
        filter="url(#tornFrontFiber)"
      />
    </svg>
  );
}

export function Navbar({ extraLinks = [], transparentOverHero = false }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { replayIntro } = useToriiIntro();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef(null);
  const items = [...NAV_ITEMS, ...extraLinks];

  useEffect(() => {
    if (!transparentOverHero) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [transparentOverHero]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerHeaderPress = (event) => {
    fireSakugaEffect(event.currentTarget, 'press');
  };

  const triggerHeaderBurst = (event) => {
    fireSakugaEffect(event.currentTarget, 'header');
  };

  function handleNavSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    setSearchOpen(false);
    navigate(trimmed ? `/games?search=${encodeURIComponent(trimmed)}` : '/games');
  }

  const headerPositionClass = transparentOverHero ? 'fixed inset-x-0 top-0' : 'sticky top-0';

  return (
    <header
      className={`${headerPositionClass} z-40 nav-torn-paper transition-shadow duration-300 ${
        scrolled ? 'shadow-[0_12px_28px_-12px_rgba(10,18,13,0.45)]' : ''
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-[#14231B] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#FAF6EC]"
      >
        Skip to main content
      </a>

      {/* Subtle parchment fiber grain overlay so the header reads like real textured paper */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045] mix-blend-multiply select-none"
      >
        <filter id="headerPaperGrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#headerPaperGrain)" />
      </svg>

      {/* Delicate Antique Gold top ledger hairline matching card & divider rules */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#AA8950]/70"
      />

      <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Left: Forest crest & brand */}
        <HeaderSakugaItem align="left" hint="Return to Gaming Intelligence Platform woodland home.">
          <Link
            to="/"
            data-sakuga-variant="header"
            data-sakuga-handled="true"
            onPointerDown={triggerHeaderPress}
            onClick={triggerHeaderBurst}
            className="group flex shrink-0 items-center gap-2.5 rounded py-0.5 pr-1 text-left transition sm:gap-3"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#AA8950] bg-[#14231B] text-[#F4C8D2] shadow-sm transition group-hover:border-[#A94C36] group-hover:bg-[#203B2B]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="font-display block truncate text-base font-bold tracking-wide text-[#14231B] sm:text-lg">
                Gaming Intelligence
              </span>
              <span className="block truncate text-[9px] font-bold tracking-widest text-[#7A592D] uppercase sm:text-[10px]">
                {TAMIL_LABELS.brandTitle}
              </span>
            </span>
          </Link>
        </HeaderSakugaItem>

        {/* Center: Clean editorial navigation links with SakugaTooltip speech bubbles */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1.5"
        >
          {items.map((item) => (
            <HeaderSakugaItem
              key={item.to}
              align="center"
              hint={item.hint || `${item.label} — ${item.sublabel || 'Explore section'}`}
            >
              <NavLink
                to={item.to}
                end={item.end}
                data-sakuga-variant="header"
                data-sakuga-handled="true"
                onPointerDown={triggerHeaderPress}
                onClick={triggerHeaderBurst}
                className={({ isActive }) =>
                  `nav-editorial-link rounded-md px-2.5 py-1.5 text-xs font-bold tracking-wide whitespace-nowrap transition xl:text-sm ${
                    isActive
                      ? 'border border-[#AA8950] bg-[#203B2B] text-[#FAF6EC] shadow-sm'
                      : 'text-[#211F1B] hover:bg-[#DFCFAF]/75 hover:text-[#294C36]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            </HeaderSakugaItem>
          ))}
        </nav>

        {/* Right: Quick search, Account / Sign In & mobile toggle */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden items-center gap-2 md:flex">
            {searchOpen ? (
              <form onSubmit={handleNavSearchSubmit} className="flex items-center gap-1.5">
                <label htmlFor="global-nav-search" className="sr-only">
                  Search games catalog
                </label>
                <input
                  id="global-nav-search"
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search games…"
                  className="w-40 rounded-md border border-[#AA8950]/80 bg-[#FAF6EC] px-2.5 py-1 text-xs font-medium text-[#211F1B] placeholder:text-[#7A6A52] focus:border-[#203B2B] focus:outline-none xl:w-44"
                />
                <button
                  type="button"
                  data-sakuga-variant="header"
                  data-sakuga-handled="true"
                  onPointerDown={triggerHeaderPress}
                  onClick={(e) => {
                    triggerHeaderBurst(e);
                    setSearchOpen(false);
                  }}
                  aria-label="Close global search"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#AA8950]/70 bg-[#DFCFAF] text-[#211F1B] transition hover:bg-[#203B2B] hover:text-[#FAF6EC]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <HeaderSakugaItem
                align="right"
                hint="Quick search verified PC titles and publishers."
              >
                <button
                  type="button"
                  data-sakuga-variant="header"
                  data-sakuga-handled="true"
                  onPointerDown={triggerHeaderPress}
                  onClick={(e) => {
                    triggerHeaderBurst(e);
                    setSearchOpen(true);
                  }}
                  aria-label="Open catalog search"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#AA8950] bg-[#203B2B] text-[#FAF6EC] shadow-sm transition hover:border-[#E9A6B7] hover:bg-[#14231B] hover:text-[#F4C8D2]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
              </HeaderSakugaItem>
            )}

            <HeaderSakugaItem
              align="right"
              hint="Awaken the Crimson Torii Shrine loading cinematic with flute sound."
            >
              <button
                type="button"
                data-sakuga-variant="header"
                data-sakuga-handled="true"
                onPointerDown={triggerHeaderPress}
                onClick={(e) => {
                  triggerHeaderBurst(e);
                  replayIntro();
                }}
                aria-label="Replay Torii shrine intro"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#AA8950] bg-[#14231B] text-[#F4C8D2] shadow-sm transition hover:border-[#FF4D4D] hover:bg-[#203B2B] hover:text-[#FFE4E6]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6c5 1.8 13 1.8 18 0" />
                  <path d="M5 10h14" />
                  <path d="M7.5 7.5v12.5" />
                  <path d="M16.5 7.5v12.5" />
                  <path d="M12 6.5V10" />
                </svg>
              </button>
            </HeaderSakugaItem>

            <HeaderSakugaItem
              align="right"
              hint={
                user ? 'Manage your saved laptops & account.' : 'Sign in to save laptop profiles.'
              }
            >
              <Link
                to="/account"
                data-sakuga-variant="header"
                data-sakuga-handled="true"
                onPointerDown={triggerHeaderPress}
                onClick={triggerHeaderBurst}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#AA8950] bg-[#14231B] px-3 py-1.5 text-xs font-bold tracking-wide text-[#FAF6EC] shadow-sm transition hover:border-[#E9A6B7] hover:bg-[#203B2B]"
              >
                <User className="h-3.5 w-3.5 text-[#E9A6B7]" aria-hidden="true" />
                <span>{user ? user.displayName : 'Sign In'}</span>
              </Link>
            </HeaderSakugaItem>
          </div>

          <button
            type="button"
            data-sakuga-variant="header"
            data-sakuga-handled="true"
            onPointerDown={triggerHeaderPress}
            onClick={(e) => {
              triggerHeaderBurst(e);
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#AA8950] bg-[#14231B] text-[#FAF6EC] shadow-sm transition hover:bg-[#203B2B] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive tablet/mobile parchment drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="relative z-10 border-t border-[#AA8950]/45 bg-[#E6D8BA] px-4 py-4 text-[#211F1B] lg:hidden"
        >
          <form onSubmit={handleNavSearchSubmit} className="mb-3 flex gap-2">
            <label htmlFor="mobile-nav-search" className="sr-only">
              Search games catalog
            </label>
            <input
              id="mobile-nav-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games…"
              className="flex-1 rounded-md border border-[#AA8950]/80 bg-[#FAF6EC] px-3 py-2 text-sm font-medium text-[#211F1B] placeholder:text-[#7A6A52]"
            />
            <button
              type="submit"
              data-sakuga-variant="header"
              data-sakuga-handled="true"
              onPointerDown={triggerHeaderPress}
              onClick={triggerHeaderBurst}
              className="rounded-md border border-[#AA8950] bg-[#14231B] px-3.5 py-2 text-xs font-bold tracking-wider text-[#FAF6EC] uppercase"
            >
              Go
            </button>
          </form>

          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  data-sakuga-variant="header"
                  data-sakuga-handled="true"
                  onPointerDown={triggerHeaderPress}
                  onClick={(e) => {
                    triggerHeaderBurst(e);
                    setMobileOpen(false);
                  }}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-md border px-3 py-2 text-sm transition ${
                      isActive
                        ? 'border-[#AA8950] bg-[#203B2B] text-[#FAF6EC]'
                        : 'border-transparent text-[#211F1B] hover:border-[#AA8950]/50 hover:bg-[#DFCFAF]'
                    }`
                  }
                >
                  <span className="font-bold">{item.label}</span>
                  <span className="text-xs font-semibold text-[#7A592D]">{item.sublabel}</span>
                </NavLink>
              </li>
            ))}
            <li className="flex flex-col gap-2 border-t border-[#AA8950]/40 pt-2">
              <button
                type="button"
                data-sakuga-variant="header"
                data-sakuga-handled="true"
                onPointerDown={triggerHeaderPress}
                onClick={(e) => {
                  triggerHeaderBurst(e);
                  setMobileOpen(false);
                  replayIntro();
                }}
                className="flex w-full items-center justify-between rounded-md border border-[#AA8950]/80 bg-[#203B2B] px-3 py-2 text-sm font-bold text-[#F4C8D2]"
              >
                <span>Shrine Gate Intro</span>
                <span className="text-xs text-[#AA8950]">Replay</span>
              </button>
              <Link
                to="/account"
                data-sakuga-variant="header"
                data-sakuga-handled="true"
                onPointerDown={triggerHeaderPress}
                onClick={(e) => {
                  triggerHeaderBurst(e);
                  setMobileOpen(false);
                }}
                className="flex items-center justify-between rounded-md border border-[#AA8950] bg-[#14231B] px-3 py-2 text-sm font-bold text-[#FAF6EC]"
              >
                <span className="inline-flex items-center gap-2">
                  <User className="h-4 w-4 text-[#E9A6B7]" aria-hidden="true" />
                  <span>{user ? `${user.displayName} (Profile)` : 'Sign In / Account'}</span>
                </span>
                <span className="text-xs text-[#AA8950]">Account</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}

      {/* Organic hand-torn aged-parchment edge overhang */}
      <div className="pointer-events-none absolute inset-x-0 top-full -mt-px overflow-hidden">
        <TornPaperEdge className="h-4 sm:h-5" />
      </div>
    </header>
  );
}
