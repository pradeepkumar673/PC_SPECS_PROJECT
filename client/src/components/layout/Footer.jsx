import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, GitBranch, Mail, ShieldCheck } from 'lucide-react';
import heroForestSanctuaryUrl from '../../assets/botanical/hero-forest-sanctuary.svg';
import { BotanicalFooterBranches } from '../botanical/BotanicalFooterBranches.jsx';
import { InteractiveFooterGrass } from '../botanical/InteractiveFooterGrass.jsx';
import { FullPageDetonationBlast } from '../fx/FullPageDetonationBlast.jsx';
import { useToast } from '../ui/toastContext.js';
import { SlideToDetonate } from '../evil-buttons/slide-to-detonate.jsx';
import { SocialPreviewDock } from '../21st/ruixen-ui-social-preview-dock/registry/ruixenui/social-preview-dock.jsx';

const PLATFORM_GITHUB_URL = 'https://github.com/pradeepkumar673/PC_SPECS_PROJECT';
const PLATFORM_PROFILE_GITHUB_URL = 'https://github.com/pradeepkumar673';
const PLATFORM_PROFILE_LINKEDIN_URL = 'https://www.linkedin.com/in/pradeepkumar673';
const PLATFORM_PROFILE_INSTAGRAM_URL = 'https://www.instagram.com/pradeep_the_terrible/';
const PLATFORM_CONTACT_EMAIL = 'pradeepcastleofficial@gmail.com';

/**
 * Full-width Deep Forest Footer with overhead & hanging pink cherry-blossom branches,
 * atmospheric woodland lighting, SlideToDetonate full-page detonation control, and SocialPreviewDock.
 */
export function Footer() {
  const footerRef = useRef(null);
  const fuseBoxRef = useRef(null);
  const { showToast } = useToast();
  const [detonationCount, setDetonationCount] = useState(0);
  const [detonationActive, setDetonationActive] = useState(false);
  const [blastOrigin, setBlastOrigin] = useState(null);
  const blastTimerRef = useRef(null);

  useEffect(
    () => () => {
      if (blastTimerRef.current !== null) {
        window.clearTimeout(blastTimerRef.current);
      }
    },
    []
  );

  const handleSafeDetonation = () => {
    const trackNode = fuseBoxRef.current?.querySelector('[role="slider"]')?.parentElement;
    const rect = (trackNode || fuseBoxRef.current)?.getBoundingClientRect();
    if (rect) {
      setBlastOrigin({
        x: trackNode ? rect.right - 24 : rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    }
    setDetonationCount((count) => count + 1);
    setDetonationActive(true);
    if (blastTimerRef.current !== null) {
      window.clearTimeout(blastTimerRef.current);
    }
    blastTimerRef.current = window.setTimeout(() => {
      blastTimerRef.current = null;
      setDetonationActive(false);
    }, 1950);
    showToast(
      'Full-page detonation blast triggered — saved profiles & telemetry remain untouched.'
    );
  };

  return (
    <footer
      ref={footerRef}
      data-prompt8-footer-slot="container"
      className="relative mt-0 bg-[#14231B] pt-32 pb-28 text-xs text-[#C9D2C4] sm:pt-36 sm:pb-32"
    >
      {/* Clipped atmospheric backdrop & botanical branches so SocialPreviewDock's hover card is never clipped */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #14231B 0%, rgba(16, 29, 22, 0.98) 55%, #101D16 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-56 opacity-75"
          style={{
            background:
              'radial-gradient(circle at 22% 90%, rgba(41, 76, 54, 0.36), transparent 52%), radial-gradient(circle at 80% 85%, rgba(233, 166, 183, 0.1), transparent 46%)',
          }}
        />
        <BotanicalFooterBranches />
        <InteractiveFooterGrass containerRef={footerRef} />
      </div>

      <FullPageDetonationBlast
        active={detonationActive}
        burstId={detonationCount}
        origin={blastOrigin}
        testId="footer-detonation-blast"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-[#AA8950]/25 pb-10 lg:grid-cols-12">
          {/* Brand & Platform Description */}
          <div data-prompt8-footer-slot="brand-about" className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3 text-left">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#AA8950]/75 bg-[#203B2B] text-[#F4C8D2] shadow-md">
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
              configurations, GPU power envelopes, and VRAM capacity against official game
              requirements and moderated FPS benchmarks—with zero fabricated telemetry.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/design-system"
                className="inline-flex items-center gap-1.5 rounded border border-[#AA8950]/50 bg-[#203B2B]/80 px-3.5 py-1.5 text-[11px] font-semibold text-[#FAF6EC] transition hover:border-[#E9A6B7]"
              >
                About &amp; System Codex
              </Link>
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 rounded border border-[#AA8950]/40 bg-[#1A2E23]/80 px-3.5 py-1.5 text-[11px] font-semibold text-[#F4C8D2] transition hover:border-[#E9A6B7]"
              >
                Account &amp; Saved Rigs
              </Link>
            </div>
          </div>

          {/* Primary Navigation Links */}
          <div data-prompt8-footer-slot="navigation" className="lg:col-span-3">
            <h2 className="text-[11px] font-semibold tracking-widest text-[#AA8950] uppercase">
              Platform Codex
            </h2>
            <nav aria-label="Footer navigation" className="mt-3.5 flex flex-col gap-2.5">
              <Link to="/" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Home
              </Link>
              <Link to="/games" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Games
              </Link>
              <Link to="/hardware" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Laptop Compatibility
              </Link>
              <Link to="/contribute" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Performance
              </Link>
              <Link to="/overview" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                Compare
              </Link>
              <Link to="/design-system" className="text-[#C9D2C4] transition hover:text-[#F4C8D2]">
                About
              </Link>
            </nav>
          </div>

          {/* Provenance, Legal & Component 1: SlideToDetonate */}
          <div data-prompt8-footer-slot="community-legal" className="space-y-5 lg:col-span-5">
            <div>
              <h2 className="text-[11px] font-semibold tracking-widest text-[#AA8950] uppercase">
                Contact, Privacy &amp; Repository
              </h2>
              <ul className="mt-3.5 grid gap-2.5 text-[#C9D2C4] sm:grid-cols-2">
                <li>
                  <Link
                    to="/contribute"
                    className="inline-flex items-center gap-2 transition hover:text-[#F4C8D2]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#E9A6B7]" aria-hidden="true" />
                    <span>Contact &amp; Benchmark Desk</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/design-system#privacy"
                    className="inline-flex items-center gap-2 transition hover:text-[#F4C8D2]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#718A5D]" aria-hidden="true" />
                    <span>Privacy &amp; Data Disclosure</span>
                  </Link>
                </li>
                <li className="sm:col-span-2">
                  <a
                    href={PLATFORM_GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition hover:text-[#F4C8D2]"
                  >
                    <GitBranch className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
                    <span>GitHub • pradeepkumar673/PC_SPECS_PROJECT</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Prominent Component 1: Original @evilbuttons/slide-to-detonate (Full-Page Blast FX) */}
            <div
              ref={fuseBoxRef}
              data-prompt8-footer-slot="slide-to-detonate"
              className="relative overflow-hidden rounded-lg border-2 border-[#AA8950]/75 bg-linear-to-br from-[#1A2F23] via-[#14231B] to-[#0E1912] p-4 shadow-[5px_6px_0_#0A130E] sm:p-5"
            >
              {/* Subtle manga halftone & corner brackets */}
              <div
                aria-hidden="true"
                className="manga-halftone-dark pointer-events-none absolute top-0 right-0 h-24 w-28 opacity-45"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t-2 border-l-2 border-[#E9A6B7]/55"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r-2 border-b-2 border-[#AA8950]/55"
              />

              <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded border border-[#A94C36]/60 bg-[#203B2B] text-[#E9A6B7] shadow-xs">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-anime text-xs font-bold tracking-wider text-[#FAF6EC] uppercase sm:text-[13px]">
                    Full-Page Detonation Control
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#AA8950]/55 bg-[#203B2B]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#E9A6B7] uppercase">
                  Safe Blast FX
                </span>
              </div>

              <p className="relative z-10 mb-3.5 text-[11px] leading-relaxed text-[#E5D7B9]/90">
                Slide across the fuse (or use Right/End keys) to trigger a safe full-page blasting
                detonation across the viewport—your saved laptops, evaluations, and account data
                stay untouched.
              </p>

              <div className="relative z-10 w-full">
                <SlideToDetonate
                  variant="dark"
                  onConfirm={handleSafeDetonation}
                  className="w-full"
                />
              </div>

              {detonationCount > 0 && (
                <p
                  role="status"
                  aria-live="polite"
                  className="relative z-10 mt-3 flex items-center gap-2 rounded-md border border-[#A94C36]/45 bg-[#203B2B]/80 px-3 py-1.5 text-[11px] font-medium text-[#FAF6EC]"
                >
                  <Flame className="h-3.5 w-3.5 shrink-0 text-[#E9A6B7]" aria-hidden="true" />
                  <span>
                    Full-page detonation blast #{detonationCount} triggered safely — zero data
                    modified.
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Prominent Prompt 8 Component 2: SocialPreviewDock */}
        <div
          data-prompt8-footer-slot="social-preview-dock"
          className="relative z-30 flex flex-col justify-between gap-6 border-b border-[#AA8950]/20 py-8 sm:flex-row sm:items-center"
        >
          <div className="max-w-md">
            <h2 className="text-[11px] font-semibold tracking-widest text-[#AA8950] uppercase">
              Interactive Social &amp; Repository Dock
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C9D2C4]">
              Copy direct contact mail or hover and focus any platform icon below to preview our
              GitHub, engineering codex, and release channels in real time.
            </p>
          </div>

          <div className="relative z-30 flex items-center">
            <SocialPreviewDock
              email={PLATFORM_CONTACT_EMAIL}
              live={false}
              profile={{
                username: 'pradeepkumar673',
                instagramHandle: 'pradeep_the_terrible',
                name: 'PradeepKumar',
                headline: 'PC & Laptop Compatibility Codex',
                location: 'React • Express • PostgreSQL',
                bio: 'Deterministic hardware matching & moderated FPS telemetry.',
                avatar: heroForestSanctuaryUrl,
                links: {
                  github: PLATFORM_PROFILE_GITHUB_URL,
                  linkedin: PLATFORM_PROFILE_LINKEDIN_URL,
                  instagram: PLATFORM_PROFILE_INSTAGRAM_URL,
                },
              }}
              bannerColors={{
                linkedin: ['#203B2B', '#294C36', '#718A5D', '#E9A6B7'],
                instagram: ['#E9A6B7', '#A94C36', '#AA8950', '#14231B'],
              }}
            />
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
