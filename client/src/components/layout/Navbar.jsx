import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, ShieldCheck, User, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';

const NAV_ITEMS = [
  { to: '/', label: 'Home', ta: TAMIL_LABELS.nav.home.ta, end: true },
  { to: '/games', label: 'Games', ta: TAMIL_LABELS.nav.games.ta, end: false },
  {
    to: '/hardware',
    label: 'Laptop Compatibility',
    ta: TAMIL_LABELS.nav.hardware.ta,
    end: false,
  },
  {
    to: '/contribute',
    label: 'Performance',
    ta: TAMIL_LABELS.nav.performance.ta,
    end: false,
  },
  {
    to: '/overview',
    label: 'Compare',
    ta: 'ஒப்பீடு',
    end: false,
  },
  {
    to: '/design-system',
    label: 'About',
    ta: 'அறிமுகம்',
    end: false,
  },
];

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
  const headerSurfaceClass = isTransparent
    ? 'border-b border-transparent bg-gradient-to-b from-[#14231B]/85 via-[#14231B]/45 to-transparent'
    : 'border-b border-[#AA8950]/30 bg-[#14231B]/95 backdrop-blur-md shadow-[0_12px_30px_-14px_rgba(10,18,13,0.85)]';

  return (
    <header
      className={`${headerPositionClass} z-40 transition-colors duration-300 ${headerSurfaceClass}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-[#FAF6EC] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#211F1B]"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Platform crest & brand */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-3 rounded py-0.5 pr-2 text-left transition"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#AA8950]/65 bg-[#203B2B]/90 text-[#F4C8D2] transition group-hover:border-[#E9A6B7]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="font-display block truncate text-base font-bold tracking-wide text-[#FAF6EC] sm:text-lg">
              Gaming Intelligence
            </span>
            <span className="font-tamil block truncate text-[10px] tracking-wide text-[#AA8950]">
              {TAMIL_LABELS.brandTitle}
            </span>
          </span>
        </Link>

        {/* Center: Editorial navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-editorial-link px-2.5 py-2 text-sm font-medium tracking-wide whitespace-nowrap transition ${
                  isActive ? 'text-[#F4C8D2]' : 'text-[#FAF6EC]/85 hover:text-[#FAF6EC]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Quick search, user profile / login action & mobile toggle */}
        <div className="flex items-center gap-2">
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
                  className="w-44 rounded border border-[#AA8950]/55 bg-[#14231B]/95 px-2.5 py-1 text-xs text-[#FAF6EC] placeholder:text-[#8F9B8A] focus:border-[#E9A6B7] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close global search"
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#AA8950]/40 text-[#C9D2C4] hover:border-[#E9A6B7] hover:text-[#FAF6EC]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open catalog search"
                className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#AA8950]/45 bg-[#14231B]/70 text-[#FAF6EC] transition hover:border-[#E9A6B7] hover:text-[#F4C8D2]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <Link
              to="/account"
              className="inline-flex items-center gap-2 rounded border border-[#AA8950]/55 bg-[#203B2B]/80 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#FAF6EC] transition hover:border-[#E9A6B7] hover:bg-[#294C36]"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded border border-[#AA8950]/45 bg-[#203B2B] text-[#FAF6EC] transition hover:border-[#E9A6B7] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive tablet/mobile drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#AA8950]/25 bg-[#14231B] px-4 py-4 lg:hidden"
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
              className="flex-1 rounded border border-[#AA8950]/50 bg-[#203B2B]/60 px-3 py-2 text-sm text-[#FAF6EC] placeholder:text-[#8F9B8A]"
            />
            <button
              type="submit"
              className="rounded border border-[#AA8950] bg-[#AA8950] px-3.5 py-2 text-xs font-semibold text-[#14231B]"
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
                    `flex items-center justify-between rounded border px-3 py-2 text-sm ${
                      isActive
                        ? 'border-[#AA8950]/70 bg-[#203B2B] text-[#F4C8D2]'
                        : 'border-transparent text-[#FAF6EC]/85 hover:bg-[#203B2B]/55'
                    }`
                  }
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="font-tamil text-xs text-[#AA8950]">{item.ta}</span>
                </NavLink>
              </li>
            ))}
            <li className="border-t border-[#AA8950]/20 pt-2">
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded border border-[#AA8950]/45 bg-[#203B2B]/60 px-3 py-2 text-sm font-semibold text-[#FAF6EC]"
              >
                <span className="inline-flex items-center gap-2">
                  <User className="h-4 w-4 text-[#E9A6B7]" aria-hidden="true" />
                  <span>{user ? `${user.displayName} (Profile)` : 'Sign In / Account'}</span>
                </span>
                <span className="font-tamil text-xs text-[#AA8950]">கணக்கு</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
