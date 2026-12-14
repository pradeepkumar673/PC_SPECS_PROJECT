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
 * Hand-crafted fantasy parchment scroll curl SVG rendered on left and right ends of the navbar
 * in the platform's Parchment, Aged Paper, Antique Gold, Dark Forest, and Ink Black palette.
 */
function ScrollBannerCurl({ side = 'left' }) {
  const mirrored = side === 'right';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 54 74"
      preserveAspectRatio="none"
      className={`pointer-events-none h-[calc(100%+10px)] w-6 shrink-0 select-none sm:w-9 md:w-11 ${
        mirrored ? '-ml-1.5 scale-x-[-1]' : '-mr-1.5'
      }`}
    >
      <defs>
        <linearGradient id={`scrollCurlFront-${side}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FAF6EC" />
          <stop offset="52%" stopColor="#E5D7B9" />
          <stop offset="100%" stopColor="#C49F62" />
        </linearGradient>
        <linearGradient id={`scrollCurlBack-${side}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B89052" />
          <stop offset="100%" stopColor="#6D5029" />
        </linearGradient>
      </defs>

      {/* Rear tucked swallowtail ribbon fold & deep forest shadow */}
      <path
        d="M52 10 L17 12 C8 12 4 6 6 2 C10 1 18 4 21 9 L52 7 Z"
        fill="#14231B"
        fillOpacity="0.45"
      />
      <path
        d="M52 14 L18 16 C10 17 6 25 6 37 C6 50 11 59 19 61 L52 60 Z"
        fill={`url(#scrollCurlBack-${side})`}
        stroke="#211F1B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Forward rolled parchment scroll cylinder */}
      <path
        d="M52 6 C40 6 34 8 28 11 C21 15 16 12 13 6 C11 3 7 4 6 9 C4 18 5 48 8 59 C10 66 18 70 28 67 C34 65 40 63 52 63 Z"
        fill={`url(#scrollCurlFront-${side})`}
        stroke="#211F1B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Inner rolled parchment spiral crease & antique gold edge highlight */}
      <path
        d="M14 14 C19 19 21 28 20 38 C19 49 16 57 11 60"
        fill="none"
        stroke="#211F1B"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      <path
        d="M51 11 C40 11 34 13 28 16 M51 58 C41 58 34 60 28 62"
        fill="none"
        stroke="#AA8950"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Blossom-pink crest pin */}
      <circle cx="34" cy="36" r="2.2" fill="#E9A6B7" stroke="#211F1B" strokeWidth="0.9" />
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

  const isTransparent = transparentOverHero && !scrolled && !mobileOpen;
  const headerPositionClass = transparentOverHero ? 'fixed inset-x-0 top-0' : 'sticky top-0';
  const headerBackdropClass = isTransparent
    ? 'bg-gradient-to-b from-[#14231B]/72 via-[#14231B]/25 to-transparent'
    : 'bg-[#14231B]/85 backdrop-blur-sm';

  return (
    <header
      className={`${headerPositionClass} z-40 transition-colors duration-300 ${headerBackdropClass}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-[#FAF6EC] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#211F1B]"
      >
        Skip to main content
      </a>

      <div className="mx-auto max-w-[1380px] px-2 pt-2 pb-2 sm:px-5 sm:pt-2.5">
        <div className="relative flex items-center justify-center filter drop-shadow-[0_10px_20px_rgba(8,14,10,0.68)]">
          <ScrollBannerCurl side="left" />

          {/* Center Parchment Scroll Ribbon Body */}
          <div className="nav-scroll-ribbon relative z-10 flex min-w-0 flex-1 items-center justify-between gap-2 border-y-2 border-[#211F1B] px-2.5 py-2 sm:gap-3 sm:px-4 md:px-5">
            {/* Subtle aged-paper deckle crease notches on top & bottom edges */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0.5 h-px bg-[#FAF6EC]/90"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 bottom-0.5 h-[2px] bg-[#AA8950]/55"
            />

            {/* Left: Forest Crest & Brand */}
            <Link
              to="/"
              className="group flex shrink-0 items-center gap-2.5 rounded py-0.5 pr-1 text-left transition sm:gap-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border-2 border-[#211F1B] bg-[#14231B] text-[#F4C8D2] shadow-[2px_2px_0_#AA8950] transition group-hover:border-[#A94C36] group-hover:bg-[#203B2B]">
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

            {/* Center: Editorial & Comic Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-0.5 lg:flex xl:gap-1"
            >
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-editorial-link rounded px-2 py-1.5 text-xs font-bold tracking-wide whitespace-nowrap transition xl:px-2.5 xl:text-sm ${
                      isActive
                        ? 'border border-[#AA8950] bg-[#14231B] text-[#FAF6EC] shadow-[2px_2px_0_#AA8950]'
                        : 'text-[#211F1B] hover:bg-[#E5D7B9]/75 hover:text-[#A94C36]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Right: Quick Search, Profile Seal & Mobile Toggle */}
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
                    className="inline-flex h-9 w-9 items-center justify-center rounded border-2 border-[#211F1B] bg-[#14231B] text-[#FAF6EC] shadow-[2px_2px_0_#AA8950] transition hover:border-[#A94C36] hover:bg-[#203B2B] hover:text-[#F4C8D2]"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <Link
                  to="/account"
                  className="inline-flex items-center gap-1.5 rounded border-2 border-[#211F1B] bg-[#203B2B] px-3 py-1.5 text-xs font-bold tracking-wide text-[#FAF6EC] shadow-[2px_2px_0_#AA8950] transition hover:border-[#A94C36] hover:bg-[#14231B]"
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
                className="inline-flex h-9 w-9 items-center justify-center rounded border-2 border-[#211F1B] bg-[#14231B] text-[#FAF6EC] shadow-[2px_2px_0_#AA8950] transition hover:bg-[#203B2B] lg:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <ScrollBannerCurl side="right" />
        </div>
      </div>

      {/* Responsive tablet/mobile unrolled parchment scroll drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="mx-3 mb-2 rounded-b-xl border-2 border-[#211F1B] bg-[#F1E8D2] px-4 py-4 text-[#211F1B] shadow-[0_18px_36px_-10px_rgba(10,18,13,0.85)] sm:mx-6 lg:hidden"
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
              className="rounded border-2 border-[#211F1B] bg-[#14231B] px-3.5 py-2 text-xs font-bold tracking-wider text-[#FAF6EC] uppercase shadow-[2px_2px_0_#AA8950]"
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
                        ? 'border-[#211F1B] bg-[#14231B] text-[#FAF6EC] shadow-[2px_2px_0_#AA8950]'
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
    </header>
  );
}
