import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { CherryBlossomFlower } from '../botanical/CherryBlossomCluster.jsx';
import { MangaStarLogo } from './MangaComicAccents.jsx';
import { syncSakugaTheme } from '../ui/sakugaFXBridge.js';

const ROUTE_META = [
  { match: /^\/games\/.+/, kicker: 'GAME DOSSIER', title: 'ENTERING SPEC SHEET' },
  { match: /^\/games/, kicker: 'ARCHIVE INDEX', title: 'ENTERING GAME LIBRARY' },
  { match: /^\/hardware/, kicker: 'RIG STUDIO', title: 'ENTERING LAPTOP COMPATIBILITY' },
  { match: /^\/overview|^\/laptops/, kicker: 'SKU MATRIX', title: 'ENTERING COMPARE VIEW' },
  { match: /^\/contribute/, kicker: 'TELEMETRY DESK', title: 'ENTERING PERFORMANCE BENCHMARKS' },
  { match: /^\/evaluations/, kicker: 'VERDICT ENGINE', title: 'ENTERING COMPATIBILITY RESULT' },
  { match: /^\/account/, kicker: 'SANCTUARY PROFILE', title: 'ENTERING ACCOUNT STUDIO' },
  { match: /^\/design-system/, kicker: 'SYSTEM CODEX', title: 'ENTERING DESIGN SYSTEM' },
  { match: /^\//, kicker: 'WOODLAND HOME', title: 'ENTERING SANCTUARY' },
];

const PETAL_SPRITES = [
  { left: '14%', top: '26%', delay: '0ms', rotate: '-18deg' },
  { left: '28%', top: '66%', delay: '60ms', rotate: '28deg' },
  { left: '46%', top: '20%', delay: '110ms', rotate: '-34deg' },
  { left: '62%', top: '74%', delay: '40ms', rotate: '42deg' },
  { left: '78%', top: '28%', delay: '90ms', rotate: '-22deg' },
  { left: '86%', top: '60%', delay: '140ms', rotate: '16deg' },
];

function describeRoute(pathname) {
  const entry = ROUTE_META.find((item) => item.match.test(pathname));
  return entry || { kicker: 'NAVIGATING', title: 'LOADING VIEW' };
}

function fireCenterCartoonBurst(x, y) {
  if (typeof window === 'undefined') return;
  syncSakugaTheme();
  const fx = window.SakugaFX;
  if (!fx || fx.calm) return;

  try {
    fx.burst?.(x, y, { r: 88, spikes: 16, life: 0.48 });
    fx.shards?.(x, y, { n: 10, speed: 250, size: 8, life: 0.72, arc: 6.28, grav: 160 });
    fx.puff?.(x - 42, y + 10, { size: 12, n: 5, vx: -42, vy: -18, life: 0.65 });
    fx.puff?.(x + 42, y + 10, { size: 12, n: 5, vx: 42, vy: -18, life: 0.65 });
    fx.donut?.(x, y - 34, { r: 22, vx: 16, vy: -42, life: 0.8 });
    fx.kira?.(x - 54, y - 38, { r: 15, life: 0.72 });
    fx.kira?.(x + 58, y - 30, { r: 14, life: 0.72 });
  } catch {
    // Non-blocking canvas FX fallback
  }
}

/**
 * Cartoonish Sakuga post-blast page transition wrapper around React Router routes.
 * Choreography:
 *   1. Wait ~260ms so the clicked button's Sakuga blast finishes cleanly on screen.
 *   2. Expand a Dark-Forest / Antique-Gold / Blossom-Pink iris shutter from the clicked coordinates.
 *   3. Fire center cartoon star/puff VFX & navigate smoothly at full cover.
 *   4. Slowly unpeel outward to reveal the destination page with sakura petals.
 */
export function AnimePageTransitionProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  const [stage, setStage] = useState('idle'); // 'idle' | 'covering' | 'holding' | 'revealing'
  const [origin, setOrigin] = useState({ x: '50%', y: '50%' });
  const [targetMeta, setTargetMeta] = useState({ kicker: 'NAVIGATING', title: 'ENTERING' });

  const timersRef = useRef([]);
  const isTransitioningRef = useRef(false);
  const skipNextPathEffectRef = useRef(false);
  const lastPathnameRef = useRef(location.pathname);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const startTransition = useCallback(
    ({ to, clickX, clickY, waitForBlastMs = 260, performNavigate = true }) => {
      if (reducedMotion || import.meta.env.MODE === 'test') {
        if (performNavigate) navigate(to);
        return;
      }

      clearTimers();
      isTransitioningRef.current = true;

      const destPath = typeof to === 'string' ? to.split('?')[0].split('#')[0] || '/' : '/';
      setTargetMeta(describeRoute(destPath));
      const ox = typeof clickX === 'number' ? `${Math.round(clickX)}px` : '50%';
      const oy = typeof clickY === 'number' ? `${Math.round(clickY)}px` : '50%';
      setOrigin({ x: ox, y: oy });

      const beginCover = () => {
        setStage('covering');
        const cx = typeof window !== 'undefined' ? window.innerWidth / 2 : 640;
        const cy = typeof window !== 'undefined' ? window.innerHeight / 2 : 360;

        // Trigger cartoon Sakuga burst at iris midpoint before route switch
        scheduleTimer(() => {
          setStage('holding');
          fireCenterCartoonBurst(cx, cy);
          if (performNavigate) {
            skipNextPathEffectRef.current = true;
            navigate(to);
            if (typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'instant' });
            }
          }

          scheduleTimer(() => {
            setStage('revealing');
            scheduleTimer(() => {
              setStage('idle');
              isTransitioningRef.current = false;
            }, 520);
          }, 150);
        }, 320);
      };

      if (waitForBlastMs > 0) {
        scheduleTimer(beginCover, waitForBlastMs);
      } else {
        beginCover();
      }
    },
    [clearTimers, navigate, reducedMotion, scheduleTimer]
  );

  // Intercept internal React Router <Link>/<NavLink> clicks to play post-blast transition
  useEffect(() => {
    if (typeof document === 'undefined' || reducedMotion || import.meta.env.MODE === 'test') {
      return undefined;
    }

    const onDocumentClickCapture = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target?.closest?.('a[href]');
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download') || anchor.closest('[data-no-transition="true"]')) return;

      const rawHref = anchor.getAttribute('href');
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
        return;
      }

      let resolved;
      try {
        resolved = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (resolved.origin !== window.location.origin) return;
      if (resolved.pathname === location.pathname) return;

      const nextUrl = `${resolved.pathname}${resolved.search}${resolved.hash}`;

      // Prevent instant jump so button blast finishes first (~260ms), then cartoon curtain sweeps across
      event.preventDefault();
      const rect = anchor.getBoundingClientRect();
      const clickX = event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
      const clickY = event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;

      startTransition({
        to: nextUrl,
        clickX,
        clickY,
        waitForBlastMs: 260,
        performNavigate: true,
      });
    };

    document.addEventListener('click', onDocumentClickCapture, true);
    return () => document.removeEventListener('click', onDocumentClickCapture, true);
  }, [location.pathname, reducedMotion, startTransition]);

  // Also trigger smooth reveal wipe on programmatic navigate() calls (form submits, searches, etc.)
  useEffect(() => {
    if (location.pathname === lastPathnameRef.current) return;
    lastPathnameRef.current = location.pathname;

    if (skipNextPathEffectRef.current) {
      skipNextPathEffectRef.current = false;
      return;
    }
    if (reducedMotion || import.meta.env.MODE === 'test' || isTransitioningRef.current) {
      return;
    }

    startTransition({
      to: location.pathname,
      waitForBlastMs: 0,
      performNavigate: false,
    });
  }, [location.pathname, reducedMotion, startTransition]);

  const active = stage !== 'idle';

  return (
    <>
      {children}

      {active && (
        <div
          aria-hidden="true"
          data-testid="anime-page-transition"
          data-stage={stage}
          className="pointer-events-none fixed inset-0 z-[95] overflow-hidden select-none"
        >
          {/* Expanding / Parting Iris Curtain anchored to the clicked button coordinates */}
          <div
            className={`anime-iris-curtain anime-iris-${stage} manga-speedlines absolute inset-0 flex flex-col items-center justify-center bg-[#14231B]`}
            style={{
              '--iris-x': origin.x,
              '--iris-y': origin.y,
            }}
          >
            {/* Inner Gold + Blossom Rim Vignette */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(233, 166, 183, 0.14) 0%, rgba(32, 59, 43, 0.55) 45%, rgba(12, 22, 16, 0.96) 100%)',
              }}
            />

            {/* Floating Sakura Petals across the Curtain */}
            {PETAL_SPRITES.map((petal, idx) => (
              <span
                key={idx}
                style={{
                  left: petal.left,
                  top: petal.top,
                  animationDelay: petal.delay,
                  '--petal-rot': petal.rotate,
                }}
                className="anime-transition-petal pointer-events-none absolute h-3.5 w-5 rounded-tl-full rounded-br-full border border-[#C97B90] bg-[#E9A6B7]/90 shadow-[0_0_12px_rgba(244,200,210,0.55)]"
              />
            ))}

            {/* Cartoon Anime Center Emblem & Destination Banner */}
            <div className="anime-transition-crest relative z-10 flex flex-col items-center px-6 text-center">
              <div className="relative mb-4 flex items-center justify-center gap-4">
                <svg viewBox="0 0 60 60" className="h-10 w-10 -rotate-12">
                  <CherryBlossomFlower x={30} y={30} scale={1.1} tone="soft" />
                </svg>

                <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-3 border-[#211F1B] bg-[#FAF6EC] shadow-[5px_6px_0_#AA8950]">
                  <MangaStarLogo
                    color="#E9A6B7"
                    stroke="#211F1B"
                    className="h-12 w-12 animate-[spin_2.4s_linear_infinite]"
                  />
                </div>

                <svg viewBox="0 0 60 60" className="h-10 w-10 rotate-12">
                  <CherryBlossomFlower x={30} y={30} scale={1.1} tone="blossom" />
                </svg>
              </div>

              <div className="inline-flex items-center gap-2 border-2 border-[#211F1B] bg-[#FAF6EC] px-3 py-1 shadow-[3px_3px_0_#AA8950]">
                <span className="h-2 w-2 bg-[#A94C36]" />
                <span className="font-anime text-[11px] font-bold tracking-[0.2em] text-[#211F1B] uppercase italic">
                  {targetMeta.kicker}
                </span>
              </div>

              <div className="font-display mt-3 text-xl font-bold tracking-wider text-[#FAF6EC] uppercase italic drop-shadow-[2px_3px_0_#211F1B] sm:text-3xl">
                {targetMeta.title}
              </div>

              {/* Signature Horizontal Cartoon Speed Bars */}
              <div className="mt-3 flex items-center gap-2">
                <span className="h-1.5 w-16 rounded-full border border-[#211F1B] bg-[#AA8950]" />
                <span className="h-2 w-32 rounded-full border border-[#211F1B] bg-[#E9A6B7]" />
                <span className="h-1.5 w-10 rounded-full border border-[#211F1B] bg-[#FAF6EC]" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
