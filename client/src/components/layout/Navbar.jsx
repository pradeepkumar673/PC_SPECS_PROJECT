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

/**
 * Multi-layered realistic torn-paper deckle edge SVG skirt in Warm Ivory (#FAF6EC),
 * Parchment (#EFE4CB), Aged Paper (#D8C295), and soft cast drop shadows.
 */
function TornPaperEdge({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 28"
      preserveAspectRatio="none"
      className={`pointer-events-none block w-full select-none ${className}`}
    >
      <defs>
        <filter id="tornPaperShadow" x="-2%" y="-10%" width="104%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor="#0B130E" floodOpacity="0.46" />
        </filter>
        <filter id="tornUnderShadow" x="-2%" y="-10%" width="104%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#14231B" floodOpacity="0.34" />
        </filter>
      </defs>

      {/* Secondary Aged Paper ripped fiber layer peeking beneath */}
      <path
        d="M0 0 L1440 0 L1440 16 L1422 20 L1408 14 L1390 22 L1371 17 L1352 24 L1331 15 L1312 21 L1289 16 L1266 23 L1245 14 L1221 20 L1196 15 L1173 24 L1150 17 L1128 21 L1103 13 L1082 22 L1057 16 L1035 23 L1011 15 L986 22 L964 14 L940 21 L915 16 L892 24 L868 15 L845 21 L820 14 L796 22 L774 16 L750 23 L725 14 L702 21 L676 15 L652 24 L628 16 L604 22 L579 14 L554 21 L531 15 L506 23 L482 14 L457 22 L434 15 L409 21 L385 16 L360 23 L336 14 L311 21 L287 15 L263 24 L239 16 L215 21 L191 14 L167 22 L144 15 L120 23 L96 15 L72 21 L49 14 L25 20 L0 14 Z"
        fill="#D6BE91"
        filter="url(#tornUnderShadow)"
      />

      {/* Primary contiguous Parchment foreground torn paper lip */}
      <path
        d="M0 -1 L1440 -1 L1440 9 L1429 14 L1417 8 L1403 15 L1392 10 L1378 13 L1365 6 L1351 14 L1339 9 L1326 16 L1313 8 L1299 13 L1284 7 L1272 15 L1257 9 L1244 13 L1231 5 L1218 14 L1204 8 L1190 16 L1177 9 L1162 14 L1149 7 L1135 13 L1122 8 L1107 15 L1094 7 L1081 13 L1067 9 L1053 16 L1038 8 L1025 14 L1012 7 L997 13 L984 8 L969 15 L955 7 L941 14 L928 9 L913 15 L900 8 L886 13 L872 6 L858 14 L844 8 L830 16 L817 9 L802 14 L789 7 L774 13 L761 8 L746 15 L733 7 L718 14 L704 8 L690 15 L676 9 L662 13 L649 6 L635 14 L621 8 L607 16 L593 9 L579 14 L566 7 L551 13 L537 8 L523 15 L509 7 L495 14 L481 9 L467 16 L453 8 L439 14 L425 7 L411 13 L397 8 L383 15 L369 7 L355 14 L341 9 L327 15 L313 8 L299 13 L285 6 L271 14 L257 8 L243 16 L229 9 L215 14 L201 7 L187 13 L173 8 L159 15 L145 7 L131 14 L117 9 L103 15 L89 8 L75 13 L61 6 L47 14 L33 9 L19 15 L7 9 L0 12 Z"
        fill="#EFE4CB"
        filter="url(#tornPaperShadow)"
      />

      {/* Crisp exposed white-ivory pulp edge along foreground tear */}
      <path
        d="M0 12 L7 9 L19 15 L33 9 L47 14 L61 6 L75 13 L89 8 L103 15 L117 9 L131 14 L145 7 L159 15 L173 8 L187 13 L201 7 L215 14 L229 9 L243 16 L257 8 L271 14 L285 6 L299 13 L313 8 L327 15 L341 9 L355 14 L369 7 L383 15 L397 8 L411 13 L425 7 L439 14 L453 8 L467 16 L481 9 L495 14 L509 7 L523 15 L537 8 L551 13 L566 7 L579 14 L593 9 L607 16 L621 8 L635 14 L649 6 L662 13 L676 9 L690 15 L704 8 L718 14 L733 7 L746 15 L761 8 L774 13 L789 7 L802 14 L817 9 L830 16 L844 8 L858 14 L872 6 L886 13 L900 8 L913 15 L928 9 L941 14 L955 7 L969 15 L984 8 L997 13 L1012 7 L1025 14 L1038 8 L1053 16 L1067 9 L1081 13 L1094 7 L1107 15 L1122 8 L1135 13 L1149 7 L1162 14 L1177 9 L1190 16 L1204 8 L1218 14 L1231 5 L1244 13 L1257 9 L1272 15 L1284 7 L1299 13 L1313 8 L1326 16 L1339 9 L1351 14 L1365 6 L1378 13 L1392 10 L1403 15 L1417 8 L1429 14 L1440 9"
        fill="none"
        stroke="#FAF6EC"
        strokeWidth="1.2"
        strokeOpacity="0.92"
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
        scrolled ? 'shadow-[0_10px_28px_-10px_rgba(10,18,13,0.42)]' : ''
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-[#14231B] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#FAF6EC]"
      >
        Skip to main content
      </a>

      {/* Faint comic screentone corner & gold rule aligning header with site manga/botanical identity */}
      <span
        aria-hidden="true"
        className="manga-halftone pointer-events-none absolute top-0 right-0 h-full w-48 opacity-45"
        style={{ maskImage: 'linear-gradient(to left, black, transparent)' }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-[#14231B]"
      />

      <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Left: Forest crest & brand */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 rounded py-0.5 pr-1 text-left transition sm:gap-3"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border-2 border-[#211F1B] bg-[#14231B] text-[#F4C8D2] shadow-[2.5px_2.5px_0_#AA8950] transition group-hover:border-[#A94C36] group-hover:bg-[#203B2B]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="font-display block truncate text-base font-bold tracking-wide text-[#14231B] sm:text-lg">
              Gaming Intelligence
            </span>
            <span className="block truncate text-[9px] font-bold tracking-widest text-[#7E5228] uppercase sm:text-[10px]">
              {TAMIL_LABELS.brandTitle}
            </span>
          </span>
        </Link>

        {/* Center: Editorial & comic links */}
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
                `nav-editorial-link rounded px-2.5 py-1.5 text-xs font-bold tracking-wide whitespace-nowrap transition xl:text-sm ${
                  isActive
                    ? 'border border-[#211F1B] bg-[#14231B] text-[#FAF6EC] shadow-[2.5px_2.5px_0_#AA8950]'
                    : 'text-[#211F1B] hover:bg-[#E5D7B9]/70 hover:text-[#A94C36]'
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
                  className="w-40 rounded border-2 border-[#211F1B] bg-[#FAF6EC] px-2.5 py-1 text-xs font-semibold text-[#211F1B] placeholder:text-[#6D5E4A] focus:border-[#A94C36] focus:outline-none xl:w-44"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close global search"
                  className="inline-flex h-7 w-7 items-center justify-center rounded border-2 border-[#211F1B] bg-[#E5D7B9] text-[#211F1B] hover:bg-[#14231B] hover:text-[#FAF6EC]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open catalog search"
                className="inline-flex h-9 w-9 items-center justify-center rounded border-2 border-[#211F1B] bg-[#14231B] text-[#FAF6EC] shadow-[2.5px_2.5px_0_#AA8950] transition hover:border-[#A94C36] hover:bg-[#203B2B] hover:text-[#F4C8D2]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <Link
              to="/account"
              className="inline-flex items-center gap-1.5 rounded border-2 border-[#211F1B] bg-[#203B2B] px-3 py-1.5 text-xs font-bold tracking-wide text-[#FAF6EC] shadow-[2.5px_2.5px_0_#AA8950] transition hover:border-[#A94C36] hover:bg-[#14231B]"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded border-2 border-[#211F1B] bg-[#14231B] text-[#FAF6EC] shadow-[2.5px_2.5px_0_#AA8950] transition hover:bg-[#203B2B] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive tablet/mobile torn-paper drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="relative z-10 border-t border-[#AA8950]/45 bg-[#EFE4CB] px-4 py-4 text-[#211F1B] lg:hidden"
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
              className="flex-1 rounded border-2 border-[#211F1B] bg-[#FAF6EC] px-3 py-2 text-sm font-medium text-[#211F1B] placeholder:text-[#6D5E4A]"
            />
            <button
              type="submit"
              className="rounded border-2 border-[#211F1B] bg-[#14231B] px-3.5 py-2 text-xs font-bold tracking-wider text-[#FAF6EC] uppercase shadow-[2.5px_2.5px_0_#AA8950]"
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
                    `flex items-center justify-between rounded border px-3 py-2 text-sm transition ${
                      isActive
                        ? 'border-[#211F1B] bg-[#14231B] text-[#FAF6EC] shadow-[2.5px_2.5px_0_#AA8950]'
                        : 'border-transparent text-[#211F1B] hover:border-[#AA8950]/50 hover:bg-[#E5D7B9]'
                    }`
                  }
                >
                  <span className="font-bold">{item.label}</span>
                  <span className="text-xs font-semibold text-[#AA8950]">{item.sublabel}</span>
                </NavLink>
              </li>
            ))}
            <li className="border-t border-[#AA8950]/45 pt-2">
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded border-2 border-[#211F1B] bg-[#203B2B] px-3 py-2 text-sm font-bold text-[#FAF6EC]"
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

      {/* Layered realistic torn-paper bottom deckle overhang */}
      <div className="pointer-events-none absolute inset-x-0 top-full -mt-px overflow-hidden">
        <TornPaperEdge className="h-5 sm:h-6" />
      </div>
    </header>
  );
}
