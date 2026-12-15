import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { syncSakugaTheme } from '../ui/sakugaFXBridge.js';

const FULLSCREEN_PETALS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 5) % 94}%`,
  top: `${(i * 29 + 7) % 88}%`,
  delay: `${(i % 6) * 65}ms`,
  scale: 0.75 + (i % 4) * 0.25,
  rot: `${-36 + ((i * 23) % 72)}deg`,
  tone: i % 2 === 0 ? '#E9A6B7' : '#F4C8D2',
}));

const RADIAL_SPEED_RAYS = Array.from({ length: 24 }, (_, i) => i * 15);

/**
 * Fires full-viewport cartoon Sakuga VFX v2 canvas explosions (radial impact rays,
 * billowing Yoshinari smoke plumes, Yutapon tumbling cubes, wind ribbons, star novas,
 * and bursts) spanning all four corners, edges, and center of the screen.
 */
function fireFullScreenCoverVfx(clickViewX, clickViewY) {
  if (typeof window === 'undefined') return;
  syncSakugaTheme();
  const fx = window.SakugaFX;
  if (!fx || fx.calm) return;

  try {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const sx = window.scrollX || 0;
    const sy = window.scrollY || 0;
    const maxDim = Math.max(vw, vh);

    const originX = sx + (typeof clickViewX === 'number' ? clickViewX : vw * 0.5);
    const originY = sy + (typeof clickViewY === 'number' ? clickViewY : vh * 0.5);
    const midX = sx + vw * 0.5;
    const midY = sy + vh * 0.5;

    // 1. Massive full-viewport impact rays + flash blasting from clicked control
    fx.impactFlash?.(originX, originY, { r: maxDim * 0.56, life: 0.45 });
    fx.impactRays?.(midX, midY, {
      innerR: 44,
      outerR: maxDim * 0.72,
      life: 0.65,
    });
    fx.auraSwirl?.(midX, midY, maxDim * 0.24, { life: 0.78 });

    // 2. Five-zone bursts & Yutapon tumbling cubes across center + all four quadrants
    const zones = [
      { x: midX, y: midY, r: Math.min(180, maxDim * 0.16), shards: 12 },
      { x: sx + vw * 0.16, y: sy + vh * 0.2, r: 105, shards: 8 },
      { x: sx + vw * 0.84, y: sy + vh * 0.22, r: 105, shards: 8 },
      { x: sx + vw * 0.18, y: sy + vh * 0.78, r: 110, shards: 8 },
      { x: sx + vw * 0.82, y: sy + vh * 0.78, r: 110, shards: 8 },
    ];

    for (let i = 0; i < zones.length; i += 1) {
      const z = zones[i];
      fx.burst?.(z.x, z.y, { r: z.r, spikes: 18, life: 0.55 });
      fx.shards?.(z.x, z.y, {
        n: z.shards,
        speed: 340,
        size: 8.5,
        life: 0.82,
        arc: Math.PI * 2,
        grav: 200,
      });
      fx.yutaponCubes?.(z.x, z.y, {
        n: i === 0 ? 14 : 6,
        speed: 440,
        size: 18,
        life: 0.9,
        arc: Math.PI * 2,
        grav: 220,
      });
      fx.starNova?.(z.x, z.y, { r: i === 0 ? 118 : 74, life: 0.56 });
    }

    // 3. Eight billowing Yoshinari smoke plumes flooding inward from every edge & corner
    const plumes = [
      { x: sx + vw * 0.02, y: sy + vh * 0.15, ang: 0.45 },
      { x: sx + vw * 0.98, y: sy + vh * 0.18, ang: Math.PI - 0.45 },
      { x: sx + vw * 0.02, y: sy + vh * 0.85, ang: -0.45 },
      { x: sx + vw * 0.98, y: sy + vh * 0.82, ang: -Math.PI + 0.45 },
      { x: sx + vw * 0.5, y: sy + vh * 0.02, ang: Math.PI / 2 },
      { x: sx + vw * 0.5, y: sy + vh * 0.98, ang: -Math.PI / 2 },
      { x: sx + vw * 0.28, y: midY, ang: -0.25 },
      { x: sx + vw * 0.72, y: midY, ang: -Math.PI + 0.25 },
    ];
    for (const p of plumes) {
      fx.smokePlume?.(p.x, p.y, {
        ang: p.ang,
        startR: 48,
        len: Math.min(280, maxDim * 0.24),
        headR: 58,
        life: 0.88,
      });
    }

    // 4. Sweeping wind ribbons & perimeter donuts spanning the width
    fx.windRibbon?.(sx + vw * 0.05, sy + vh * 0.34, {
      len: vw * 0.48,
      ang: -0.06,
      curl: 1.25,
      thick: 16,
      life: 0.64,
    });
    fx.windRibbon?.(sx + vw * 0.95, sy + vh * 0.66, {
      len: vw * 0.48,
      ang: Math.PI - 0.06,
      curl: -1.25,
      thick: 16,
      life: 0.64,
    });
  } catch {
    // Non-blocking canvas FX fallback
  }
}

function fireFullScreenRevealVfx() {
  if (typeof window === 'undefined') return;
  syncSakugaTheme();
  const fx = window.SakugaFX;
  if (!fx || fx.calm) return;

  try {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const sx = window.scrollX || 0;
    const sy = window.scrollY || 0;

    // Corner & edge clearing puffs + sweeping wind ribbons across the newly revealed page
    const anchors = [
      { x: sx + vw * 0.14, y: sy + vh * 0.2, vx: -50, vy: -26 },
      { x: sx + vw * 0.86, y: sy + vh * 0.22, vx: 50, vy: -26 },
      { x: sx + vw * 0.16, y: sy + vh * 0.8, vx: -50, vy: 26 },
      { x: sx + vw * 0.84, y: sy + vh * 0.78, vx: 50, vy: 26 },
      { x: sx + vw * 0.5, y: sy + vh * 0.5, vx: 0, vy: -32 },
    ];

    for (const a of anchors) {
      fx.puff?.(a.x, a.y, { size: 16, n: 6, vx: a.vx, vy: a.vy, life: 0.62 });
      fx.kira?.(a.x, a.y, { r: 16, life: 0.65 });
      fx.donut?.(a.x, a.y - 18, { r: 24, vx: a.vx * 0.4, vy: -44, life: 0.76 });
    }

    fx.windRibbon?.(sx, sy + vh * 0.45, {
      len: vw * 0.6,
      ang: 0,
      curl: 1.1,
      thick: 14,
      life: 0.52,
    });
  } catch {
    // Non-blocking canvas FX fallback
  }
}

/**
 * Full-screen cartoonish Sakuga post-blast page transition wrapper around React Router routes.
 * Plays button blast first (~240ms), erupts across the ENTIRE viewport with multi-zone
 * Sakuga VFX clouds/cubes/rays/petals, switches routes smoothly at cover crest, and clears edge-to-edge.
 */
export function AnimePageTransitionProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  const [stage, setStage] = useState('idle'); // 'idle' | 'covering' | 'holding' | 'revealing'
  const [origin, setOrigin] = useState({ x: '50%', y: '50%' });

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
    ({ to, clickX, clickY, waitForBlastMs = 240, performNavigate = true }) => {
      if (reducedMotion || import.meta.env.MODE === 'test') {
        if (performNavigate) navigate(to);
        return;
      }

      clearTimers();
      isTransitioningRef.current = true;

      const ox = typeof clickX === 'number' ? `${Math.round(clickX)}px` : '50%';
      const oy = typeof clickY === 'number' ? `${Math.round(clickY)}px` : '50%';
      setOrigin({ x: ox, y: oy });

      const beginCover = () => {
        setStage('covering');
        fireFullScreenCoverVfx(clickX, clickY);

        scheduleTimer(() => {
          setStage('holding');
          if (performNavigate) {
            skipNextPathEffectRef.current = true;
            navigate(to);
            if (typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'instant' });
            }
          }

          scheduleTimer(() => {
            setStage('revealing');
            fireFullScreenRevealVfx();
            scheduleTimer(() => {
              setStage('idle');
              isTransitioningRef.current = false;
            }, 520);
          }, 160);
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

      event.preventDefault();
      const rect = anchor.getBoundingClientRect();
      const clickX = event.clientX > 0 ? event.clientX : rect.left + rect.width / 2;
      const clickY = event.clientY > 0 ? event.clientY : rect.top + rect.height / 2;

      startTransition({
        to: nextUrl,
        clickX,
        clickY,
        waitForBlastMs: 240,
        performNavigate: true,
      });
    };

    document.addEventListener('click', onDocumentClickCapture, true);
    return () => document.removeEventListener('click', onDocumentClickCapture, true);
  }, [location.pathname, reducedMotion, startTransition]);

  // Also trigger full-screen VFX wipe on programmatic navigate() calls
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
          {/* Full-screen Forest/Gold/Sakura Manga Speed Curtain expanding across the entire viewport */}
          <div
            className={`anime-iris-curtain anime-iris-${stage} manga-speedlines absolute inset-0 bg-[#14231B]/95`}
            style={{
              '--iris-x': origin.x,
              '--iris-y': origin.y,
            }}
          >
            {/* Full-viewport atmospheric depth wash */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(233, 166, 183, 0.16) 0%, rgba(41, 76, 54, 0.42) 48%, rgba(12, 22, 16, 0.94) 100%)',
              }}
            />

            {/* Full-screen Comic Manga Speed Rays reaching every edge and corner */}
            <svg
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            >
              {RADIAL_SPEED_RAYS.map((angle, idx) => (
                <polygon
                  key={angle}
                  points="500,500 494,-120 506,-120"
                  transform={`rotate(${angle} 500 500)`}
                  fill={idx % 3 === 0 ? '#E9A6B7' : idx % 3 === 1 ? '#AA8950' : '#FAF6EC'}
                  opacity={idx % 2 === 0 ? '0.28' : '0.16'}
                />
              ))}
            </svg>

            {/* Full-viewport Sakura Blossom Petals blanketing all quadrants */}
            {FULLSCREEN_PETALS.map((petal) => (
              <span
                key={petal.id}
                style={{
                  left: petal.left,
                  top: petal.top,
                  animationDelay: petal.delay,
                  backgroundColor: petal.tone,
                  '--petal-rot': petal.rot,
                  transform: `scale(${petal.scale})`,
                }}
                className="anime-transition-petal pointer-events-none absolute h-3.5 w-5 rounded-tl-full rounded-br-full border border-[#C97B90] shadow-[0_0_10px_rgba(244,200,210,0.6)]"
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
