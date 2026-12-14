import { Link } from 'react-router-dom';
import { ExternalLink, GitBranch, Mail, ShieldCheck } from 'lucide-react';
import { BotanicalFooterBranches } from '../botanical/BotanicalFooterBranches.jsx';

/**
 * Dark Forest Footer (Section 7) with overhanging pink cherry-blossom branches
 * and reserved Prompt 8 footer component integration slots (`data-prompt8-footer-slot`).
 */
export function Footer() {
  return (
    <footer
      data-prompt8-footer-slot="container"
      className="relative mt-0 overflow-hidden border-t border-[#AA8950]/30 bg-[#14231B] pt-24 pb-12 text-xs text-[#8F9B8A] sm:pt-28"
    >
      <BotanicalFooterBranches />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-[#AA8950]/25 pb-10 md:grid-cols-12">
          {/* Logo & About Slot (Prompt 8 expandable) */}
          <div data-prompt8-footer-slot="brand-about" className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3 text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#AA8950]/70 bg-[#203B2B] text-[#F4C8D2]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="font-display block text-2xl font-bold text-[#FAF6EC]">
                  Gaming Intelligence Platform
                </span>
                <span className="block text-[11px] tracking-widest text-[#E9A6B7] uppercase">
                  Every Catalog Is A Stream Of Data
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-[#C9D2C4]">
              An evidence-backed PC &amp; laptop gaming compatibility codex matching exact hardware
              configurations against official game requirements and audited FPS benchmarks—with zero
              fabricated telemetry.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/design-system"
                className="inline-flex items-center gap-1 rounded border border-[#AA8950]/45 bg-[#203B2B]/65 px-3 py-1.5 text-[11px] font-semibold text-[#FAF6EC] transition hover:border-[#E9A6B7]"
              >
                About &amp; System Codex
              </Link>
              <Link
                to="/account"
                className="inline-flex items-center gap-1 rounded border border-[#AA8950]/35 px-3 py-1.5 text-[11px] font-semibold text-[#F4C8D2] transition hover:border-[#E9A6B7]"
              >
                Account &amp; Saved Rigs
              </Link>
            </div>
          </div>

          {/* Primary Navigation Slot (Prompt 8 expandable) */}
          <div data-prompt8-footer-slot="navigation" className="md:col-span-3">
            <h2 className="text-[11px] font-semibold tracking-widest text-[#AA8950] uppercase">
              Navigation
            </h2>
            <nav aria-label="Footer navigation" className="mt-3 flex flex-col gap-2">
              <Link to="/" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Home
              </Link>
              <Link to="/games" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                The Game Collection
              </Link>
              <Link to="/hardware" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Laptop Compatibility
              </Link>
              <Link to="/contribute" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Performance &amp; Benchmarks
              </Link>
              <Link to="/overview" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Compare Variants
              </Link>
              <Link to="/design-system" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                About &amp; Codex
              </Link>
            </nav>
          </div>

          {/* Contact, Privacy, GitHub & Social Slot (Prompt 8 expandable) */}
          <div data-prompt8-footer-slot="community-legal" className="md:col-span-4">
            <h2 className="text-[11px] font-semibold tracking-widest text-[#AA8950] uppercase">
              Provenance, Contact &amp; Community
            </h2>
            <ul className="mt-3 space-y-2.5 text-[#C9D2C4]">
              <li>
                <Link
                  to="/contribute"
                  className="inline-flex items-center gap-2 transition hover:text-[#F4C8D2]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#E9A6B7]" aria-hidden="true" />
                  <span>Contact &amp; Benchmark Submissions</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/design-system#privacy"
                  className="inline-flex items-center gap-2 transition hover:text-[#F4C8D2]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#718A5D]" aria-hidden="true" />
                  <span>Privacy, Methodology &amp; Data Disclosure</span>
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/pradeepkumar673/PC_SPECS_PROJECT"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-[#F4C8D2]"
                >
                  <GitBranch className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/pradeepkumar673/PC_SPECS_PROJECT/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-[#F4C8D2]"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
                  <span>Community Issue Tracker &amp; Social Changelog</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          data-prompt8-footer-slot="bottom-meta"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#8F9B8A]"
        >
          <span>Dark Forest (#14231B) • Parchment (#F1E8D2) • Sakura Accent (#E9A6B7)</span>
          <span>Zero Synthetic FPS • Verified Provenance Only</span>
        </div>
      </div>
    </footer>
  );
}
