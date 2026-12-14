import { Link } from 'react-router-dom';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';
import { BotanicalBranch } from '../botanical/BotanicalBranch.jsx';

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-[#AA8950]/30 bg-[#14231B] pt-14 pb-10 text-xs text-[#8F9B8A]">
      {/* Framed woodland canopy branches echoing the fantasy collage footer */}
      <BotanicalBranch
        placement="top-left"
        depth="background"
        className="absolute top-0 left-0 h-32 w-64 opacity-50 sm:h-40 sm:w-80"
      />
      <BotanicalBranch
        placement="top-right"
        depth="foreground"
        className="absolute top-0 right-0 h-32 w-64 opacity-70 sm:h-40 sm:w-80"
      />

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[#AA8950]/20 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-widest text-[#E9A6B7] uppercase">
              Every Catalog Is A Stream Of Data
            </p>
            <p className="font-display mt-1 text-2xl font-bold text-[#FAF6EC]">
              Gaming Intelligence Platform
            </p>
            <p className="font-tamil mt-1 text-[#AA8950]">
              {TAMIL_LABELS.sections.provenance} • Honest hardware specs, provenance-backed
              requirements &amp; transparent FPS evidence.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link to="/" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
              Home
            </Link>
            <Link to="/games" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
              Game Library
            </Link>
            <Link to="/hardware" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
              Hardware Studio
            </Link>
            <Link to="/overview" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
              Laptop Overview
            </Link>
            <Link to="/contribute" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
              Contribute
            </Link>
            <Link to="/account" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
              Account
            </Link>
            <Link to="/design-system" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
              Design System
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8F9B8A]">
          <span>Botanical Codex Palette • Dark Forest (#14231B) &amp; Parchment (#F1E8D2)</span>
          <span>Zero Synthetic FPS • Verified Provenance Only</span>
        </div>
      </div>
    </footer>
  );
}
