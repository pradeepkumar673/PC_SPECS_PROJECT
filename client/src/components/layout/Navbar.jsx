import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';

const NAV_ITEMS = [
  { to: '/', label: TAMIL_LABELS.nav.home.en, ta: TAMIL_LABELS.nav.home.ta, end: true },
  { to: '/games', label: TAMIL_LABELS.nav.games.en, ta: TAMIL_LABELS.nav.games.ta, end: false },
  {
    to: '/hardware',
    label: TAMIL_LABELS.nav.hardware.en,
    ta: TAMIL_LABELS.nav.hardware.ta,
    end: false,
  },
  {
    to: '/overview',
    label: 'Overview',
    ta: 'ஒப்பீடு',
    end: false,
  },
  {
    to: '/contribute',
    label: 'Contribute',
    ta: 'சமூகம்',
    end: false,
  },
  {
    to: '/account',
    label: 'Account',
    ta: 'கணக்கு',
    end: false,
  },
  {
    to: '/design-system',
    label: TAMIL_LABELS.nav.designSystem.en,
    ta: TAMIL_LABELS.nav.designSystem.ta,
    end: false,
  },
];

export function Navbar({ extraLinks = [] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = [...NAV_ITEMS, ...extraLinks];

  return (
    <header className="sticky top-0 z-40 border-b border-[#AA8950]/30 bg-[#14231B]/95 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-[#FAF6EC] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#211F1B]"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-md py-1 pr-2 text-left transition"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#AA8950]/60 bg-[#203B2B] text-[#E9A6B7] shadow-inner transition group-hover:border-[#E9A6B7]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="font-display block truncate text-base font-bold tracking-wide text-[#FAF6EC] sm:text-lg">
              Gaming Intelligence
            </span>
            <span className="font-tamil block truncate text-[11px] text-[#AA8950]">
              {TAMIL_LABELS.brandTitle}
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 md:flex">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition ${
                  isActive
                    ? 'border-[#AA8950]/70 bg-[#203B2B] text-[#FAF6EC] shadow-[inset_0_-2px_0_0_#E9A6B7]'
                    : 'border-transparent text-[#C9D2C4] hover:border-[#AA8950]/35 hover:bg-[#203B2B]/55 hover:text-[#FAF6EC]'
                }`
              }
            >
              <span className="font-tamil text-[11px] text-[#AA8950]">{item.ta}</span>
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#AA8950]/45 bg-[#203B2B] text-[#FAF6EC] transition hover:border-[#E9A6B7] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#AA8950]/25 bg-[#14231B] px-4 py-3 md:hidden"
        >
          <ul className="space-y-1.5">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg border px-3 py-2 text-sm ${
                      isActive
                        ? 'border-[#AA8950]/70 bg-[#203B2B] text-[#FAF6EC]'
                        : 'border-transparent text-[#C9D2C4] hover:bg-[#203B2B]/50'
                    }`
                  }
                >
                  <span className="font-medium">{item.label}</span>
                  <span className="font-tamil text-xs text-[#AA8950]">{item.ta}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
