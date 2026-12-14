import { Link } from 'react-router-dom';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#c8a25a]/20 bg-[#12100e] py-8 text-xs text-[#8f8574]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-sm font-semibold text-[#f2e8d2]">
            Gaming Intelligence Platform
          </p>
          <p className="font-tamil mt-1 text-[#c8a25a]">
            {TAMIL_LABELS.sections.provenance} • Honest hardware specs, provenance-backed
            requirements &amp; transparent FPS evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link to="/" className="text-[#cbbda2] hover:text-[#e0bc72]">
            Home
          </Link>
          <Link to="/games" className="text-[#cbbda2] hover:text-[#e0bc72]">
            Game Library
          </Link>
          <Link to="/hardware" className="text-[#cbbda2] hover:text-[#e0bc72]">
            Hardware Studio
          </Link>
          <Link to="/overview" className="text-[#cbbda2] hover:text-[#e0bc72]">
            Laptop Overview
          </Link>
          <Link to="/contribute" className="text-[#cbbda2] hover:text-[#e0bc72]">
            Contribute
          </Link>
          <Link to="/account" className="text-[#cbbda2] hover:text-[#e0bc72]">
            Account
          </Link>
          <Link to="/design-system" className="text-[#cbbda2] hover:text-[#e0bc72]">
            Design System
          </Link>
        </div>
      </div>
    </footer>
  );
}
