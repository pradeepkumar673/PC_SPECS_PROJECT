import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, ShieldCheck, User, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';

const NAV_ITEMS = [
  { to: '/', label: 'Home', sublabel: 'Overview', end: true },
  { to: '/games', label: 'Games', sublabel: 'Collection', end: false },
  {
    to: '/hardware',
    label: 'Laptop Compatibility',
    sublabel: 'Hardware',
    end: false,
  },
  {
    to: '/contribute',
    label: 'Performance',
    sublabel: 'Benchmarks',
    end: false,
  },
  {
    to: '/overview',
    label: 'Compare',
    sublabel: 'Variants',
    end: false,
  },
  {
    to: '/design-system',
    label: 'About',
    sublabel: 'Codex',
    end: false,
  },
];

// Asymmetric hand-torn deckle edge points (x, y across 0..1440, asymmetrical non-repeating rhythm)
const FOREGROUND_TEAR =
  'M0,-1 L1440,-1 L1440,6 L1431,8 L1424,5 L1412,9 L1399,7 L1391,11 L1378,6 L1366,10 L1356,8 L1341,12 L1328,7 L1315,10 L1301,5 L1288,8 L1274,6 L1263,11 L1249,8 L1237,4 L1224,9 L1210,12 L1198,7 L1185,10 L1171,6 L1158,9 L1143,5 L1130,8 L1119,11 L1106,6 L1092,9 L1079,7 L1065,12 L1052,8 L1038,5 L1026,10 L1013,6 L1001,9 L988,11 L974,7 L960,10 L946,5 L933,8 L921,6 L907,12 L895,7 L881,10 L867,6 L854,9 L840,5 L828,8 L814,11 L801,6 L787,9 L774,7 L761,12 L747,8 L734,5 L720,10 L706,6 L693,9 L679,11 L666,7 L652,10 L638,5 L625,8 L612,6 L598,12 L584,7 L571,10 L558,6 L544,9 L531,5 L517,8 L504,11 L490,6 L477,9 L463,7 L450,12 L436,8 L423,5 L409,10 L396,6 L383,9 L369,11 L356,7 L342,10 L328,5 L315,8 L302,6 L288,12 L274,7 L261,10 L248,6 L234,9 L221,5 L207,8 L194,11 L180,6 L167,9 L153,7 L140,12 L126,8 L113,5 L99,10 L86,6 L73,9 L59,11 L46,7 L32,10 L18,5 L7,8 L0,6 Z';

const PULP_HIGHLIGHT_LINE =
  'M0,6 L7,8 L18,5 L32,10 L46,7 L59,11 L73,9 L86,6 L99,10 L113,5 L126,8 L140,12 L153,7 L167,9 L180,6 L194,11 L207,8 L221,5 L234,9 L248,6 L261,10 L274,7 L288,12 L302,6 L315,8 L328,5 L342,10 L356,7 L369,11 L383,9 L396,6 L409,10 L423,5 L436,8 L450,12 L463,7 L477,9 L490,6 L504,11 L517,8 L531,5 L544,9 L558,6 L571,10 L584,7 L598,12 L612,6 L625,8 L638,5 L652,10 L666,7 L679,11 L693,9 L706,6 L720,10 L734,5 L747,8 L761,12 L774,7 L787,9 L801,6 L814,11 L828,8 L840,5 L854,9 L867,6 L881,10 L895,7 L907,12 L921,6 L933,8 L946,5 L960,10 L974,7 L988,11 L1001,9 L1013,6 L1026,10 L1038,5 L1052,8 L1065,12 L1079,7 L1092,9 L1106,6 L1119,11 L1130,8 L1143,5 L1158,9 L1171,6 L1185,10 L1198,7 L1210,12 L1224,9 L1237,4 L1249,8 L1263,11 L1274,6 L1288,8 L1301,5 L1315,10 L1328,7 L1341,12 L1356,8 L1366,10 L1378,6 L1391,11 L1399,7 L1412,9 L1424,5 L1431,8 L1440,6';

/**
 * Natural organic torn-parchment edge matching our Aged Paper (#E8D9B8 / #D5BD91)
 * and Antique Gold (#AA8950) surfaces without harsh cartoon zigzags.
 */
function TornPaperEdge({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 20"
      preserveAspectRatio="none"
      className={`pointer-events-none block w-full select-none ${className}`}
    >
      <defs>
        <filter id="tornEdgeShadow" x="-1%" y="-10%" width="102%" height="180%">
          <feDropShadow
            dx="0"
            dy="2.5"
            stdDeviation="2.2"
            floodColor="#0B140E"
            floodOpacity="0.42"
          />
        </filter>
      </defs>

      {/* Subtle deeper aged-paper under-tear exposed along deeper fiber valleys */}
      <path
        d="M0,-1 L1440,-1 L1440,10 L1416,13 L1388,9 L1352,14 L1318,11 L1282,15 L1246,10 L1204,15 L1164,11 L1122,14 L1082,10 L1042,14 L998,11 L956,15 L916,10 L874,14 L832,11 L790,15 L748,10 L706,14 L662,11 L620,15 L578,10 L536,14 L492,11 L450,15 L408,10 L366,14 L322,11 L280,15 L238,10 L196,14 L154,11 L112,15 L70,10 L30,13 L0,9 Z"
        fill="#D3BB8E"
        fillOpacity="0.92"
        filter="url(#tornEdgeShadow)"
      />

      {/* Main contiguous Parchment tear edge matching bottom of .nav-torn-paper seamlessly */}
      <path d={FOREGROUND_TEAR} fill="#E8D9B8" filter="url(#tornEdgeShadow)" />

      {/* Subtle exposed paper pulp rim along the tear line */}
      <path
        d={PULP_HIGHLIGHT_LINE}
        fill="none"
        stroke="#FAF6EC"
        strokeWidth="0.95"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function Navbar({ extraLinks = [], transparentOverHero = false }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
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
        scrolled ? 'shadow-[0_10px_28px_-12px_rgba(10,18,13,0.48)]' : ''
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-[#14231B] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#FAF6EC]"
      >
        Skip to main content
      </a>

      {/* Delicate antique-gold top hairline aligning the paper strip with card borders */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[#AA8950]/55"
      />

      <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Left: Forest crest & brand */}
        <Link
          to="/"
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

        {/* Center: Clean parchment navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1.5"
        >
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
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
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close global search"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#AA8950]/70 bg-[#DFCFAF] text-[#211F1B] transition hover:bg-[#203B2B] hover:text-[#FAF6EC]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open catalog search"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#AA8950] bg-[#203B2B] text-[#FAF6EC] shadow-sm transition hover:border-[#E9A6B7] hover:bg-[#14231B] hover:text-[#F4C8D2]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <Link
              to="/account"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#AA8950] bg-[#14231B] px-3 py-1.5 text-xs font-bold tracking-wide text-[#FAF6EC] shadow-sm transition hover:border-[#E9A6B7] hover:bg-[#203B2B]"
            >
              <User className="h-3.5 w-3.5 text-[#E9A6B7]" aria-hidden="true" />
              <span>{user ? user.displayName : 'Sign In'}</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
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
          className="relative z-10 border-t border-[#AA8950]/45 bg-[#E8D9B8] px-4 py-4 text-[#211F1B] lg:hidden"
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
                  onClick={() => setMobileOpen(false)}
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
            <li className="border-t border-[#AA8950]/40 pt-2">
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-md border border-[#AA8950] bg-[#14231B] px-3 py-2 text-sm font-bold text-[#FAF6EC]"
              >
                <span className="inline-flex items-center gap-2">
                  <User className="h-4 w-4 text-[#E9A6B7]" aria-hidden="true" />
                  <span>{user ? `${user.displayName} (Profile)` : 'Sign In / Account'}</span>
                </span>
                <span className="text-xs text-[#E9A6B7]">Account</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}

      {/* Organic torn-parchment edge overhang */}
      <div className="pointer-events-none absolute inset-x-0 top-full -mt-px overflow-hidden">
        <TornPaperEdge className="h-3.5 sm:h-4" />
      </div>
    </header>
  );
}
