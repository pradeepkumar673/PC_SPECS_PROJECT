import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

const PETAL_COLORS = [
  '#F4C8D2', // Soft Petal
  '#E99CB2', // Deeper Blossom Pink (crisp on both dark forest and light parchment)
  '#FAF6EC', // Warm Ivory glint
];

const LEAF_COLORS = [
  '#6E8C58', // Moss Green
  '#294C36', // Forest Green
];

const SURFACE_SELECTOR = [
  '[role="listbox"]',
  '[role="menu"]',
  '[role="dialog"]:not([data-testid="torii-shrine-intro"])',
  '[data-testid^="game-card"]',
  '[data-slot="confidential-folder"]',
  'article',
  'main section[class*="rounded-"]',
  'main form[class*="rounded-"]',
  'main .codex-panel-border',
  'main .parchment-card',
  'main div[class*="rounded-"][class*="border"]',
].join(', ');

function lerpVal(current, target, factor) {
  return current + (target - current) * Math.min(1, factor);
}

function isInsideSurfaceInterior(x, y, rects) {
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i].rect;
    if (x > r.left + 4 && x < r.right - 4 && y > r.top + 3 && y < r.bottom - 3) {
      return true;
    }
  }
  return false;
}

function drawPetalShape(ctx, x, y, size, angle, flip, color, isLeaf = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (typeof ctx.scale === 'function') {
    ctx.scale(1, Math.max(0.32, flip));
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  if (isLeaf) {
    ctx.moveTo(0, -size * 1.05);
    ctx.bezierCurveTo(size * 0.68, -size * 0.3, size * 0.6, size * 0.65, 0, size * 1.1);
    ctx.bezierCurveTo(-size * 0.6, size * 0.65, -size * 0.68, -size * 0.3, 0, -size * 1.05);
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 246, 236, 0.25)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.65);
    ctx.lineTo(0, size * 0.75);
    ctx.stroke();
  } else {
    ctx.moveTo(0, size * 0.92);
    ctx.bezierCurveTo(
      -size * 0.9,
      size * 0.42,
      -size * 0.95,
      -size * 0.52,
      -size * 0.2,
      -size * 0.86
    );
    ctx.lineTo(0, -size * 0.6);
    ctx.lineTo(size * 0.2, -size * 0.86);
    ctx.bezierCurveTo(size * 0.95, -size * 0.52, size * 0.9, size * 0.42, 0, size * 0.92);
    ctx.fill();
    ctx.strokeStyle = 'rgba(33, 31, 27, 0.28)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Site-wide living cherry-blossom petals & forest leaves blowing from the canopy across the website,
 * physically landing & accumulating along the upper edges of cards, panels, and open dropdown menus,
 * syncing seamlessly with scroll, and scattering downward when clicked.
 */
export function InteractiveSiteBlossoms() {
  const canvasRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx || typeof ctx.bezierCurveTo !== 'function' || typeof ctx.scale !== 'function') {
      return undefined;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const syncCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncCanvas();

    const makeFreeParticle = (fromEdge = false, idx = 0) => {
      const isLeaf = idx % 8 === 0;
      const depth = 0.4 + Math.random() * 0.75;
      const enterFromLeft = fromEdge && idx % 4 === 1;
      const enterFromRight = fromEdge && !enterFromLeft && idx % 3 === 0;
      return {
        x: !fromEdge
          ? Math.random() * width
          : enterFromRight
            ? width + 8 + Math.random() * 24
            : enterFromLeft
              ? -14 - Math.random() * 20
              : width * (0.06 + Math.random() * 0.94),
        y: !fromEdge
          ? Math.random() * height
          : enterFromRight || enterFromLeft
            ? 78 + Math.random() * (height * 0.72)
            : -12 - Math.random() * 44,
        vx: enterFromRight
          ? -62 - Math.random() * 45
          : enterFromLeft
            ? 55 + Math.random() * 38
            : -22 - Math.random() * 28,
        vy: 42 + depth * 42,
        size: (isLeaf ? 4.8 : 3.8) + depth * 2.6,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.2,
        phase: Math.random() * Math.PI * 2,
        flipFreq: 1.7 + Math.random() * 1.4,
        isLeaf,
        color: isLeaf
          ? LEAF_COLORS[idx % LEAF_COLORS.length]
          : PETAL_COLORS[idx % PETAL_COLORS.length],
        alpha: 0.72 + Math.random() * 0.24,
        ignoreUntil: 0,
      };
    };

    const freePetals = Array.from({ length: reducedMotion ? 16 : 44 }, (_, i) =>
      makeFreeParticle(false, i)
    );

    // Elements tracked with landed accumulated petals
    const landedMap = new Map();
    const pointer = { x: -9999, y: -9999 };
    let trackedBoxes = [];
    let lastSurfaceScan = 0;
    let lastScrollY = window.scrollY || 0;

    const refreshBoxes = () => {
      if (document.querySelector('[data-testid="torii-shrine-intro"]')) {
        trackedBoxes = [];
        return;
      }

      const nodes = Array.from(document.querySelectorAll(SURFACE_SELECTOR));
      const nextBoxes = [];
      const activeSet = new Set();

      for (const el of nodes) {
        if (el.closest('[data-testid="torii-shrine-intro"]')) continue;
        if (el.matches('button, a, input, select, textarea')) continue;

        const rect = el.getBoundingClientRect();
        const isDropdown =
          el.getAttribute('role') === 'listbox' || el.getAttribute('role') === 'menu';
        if (!isDropdown && el.parentElement?.closest(SURFACE_SELECTOR)) continue;
        const minW = isDropdown ? 110 : 210;
        const minH = isDropdown ? 48 : 80;
        if (rect.width < minW || rect.height < minH) continue;
        if (rect.bottom < 0 || rect.top > height) continue;

        activeSet.add(el);
        nextBoxes.push({ el, isDropdown });
      }

      trackedBoxes = nextBoxes;

      // Release accumulated petals cleanly if a dropdown menu closes or leaves the DOM
      for (const [hostEl, cluster] of Array.from(landedMap.entries())) {
        if (!document.contains(hostEl)) {
          for (const lp of cluster) {
            freePetals.push({
              x: lp.lastX ?? width * 0.5,
              y: lp.lastY ?? height * 0.3,
              vx: (Math.random() - 0.5) * 45,
              vy: 28 + Math.random() * 35,
              size: lp.size,
              angle: lp.angle,
              spin: (Math.random() - 0.5) * 3.5,
              phase: lp.phase,
              flipFreq: 2.6,
              isLeaf: lp.isLeaf,
              color: lp.color,
              alpha: 0.88,
              ignoreUntil: performance.now() + 700,
            });
          }
          landedMap.delete(hostEl);
        }
      }
    };

    const scatterFromTarget = (el, clickX, clickY, now) => {
      for (const [hostEl, cluster] of Array.from(landedMap.entries())) {
        const rect = hostEl.getBoundingClientRect();
        const isDirectHost = el && (hostEl === el || hostEl.contains(el) || el.contains(hostEl));
        const remaining = [];

        for (const lp of cluster) {
          const px = rect.left + lp.relX;
          const py = rect.top + lp.relY;
          const dist = Math.hypot(px - clickX, py - clickY);

          if (isDirectHost || dist < 170) {
            const awayX = px >= clickX ? 1 : -1;
            freePetals.push({
              x: px,
              y: py,
              vx: awayX * (42 + Math.random() * 68) + (Math.random() - 0.5) * 34,
              vy: -48 - Math.random() * 58,
              size: lp.size,
              angle: lp.angle,
              spin: (Math.random() - 0.5) * 6.5,
              phase: lp.phase,
              flipFreq: 3.1,
              isLeaf: lp.isLeaf,
              color: lp.color,
              alpha: 0.92,
              ignoreUntil: now + 950,
            });
          } else {
            remaining.push(lp);
          }
        }

        if (remaining.length === 0) {
          landedMap.delete(hostEl);
        } else {
          landedMap.set(hostEl, remaining);
        }
      }

      while (freePetals.length > 96) {
        freePetals.shift();
      }
    };

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onPointerDown = (e) => {
      if (document.querySelector('[data-testid="torii-shrine-intro"]')) return;
      const targetEl = e.target instanceof Element ? e.target.closest(SURFACE_SELECTOR) : null;
      scatterFromTarget(targetEl, e.clientX, e.clientY, performance.now());
    };

    let dirtyBoxes = true;
    const onScrollOrDom = () => {
      dirtyBoxes = true;
    };

    const observer =
      typeof window.MutationObserver === 'function'
        ? new window.MutationObserver(() => {
            dirtyBoxes = true;
          })
        : null;
    if (observer && document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener('resize', syncCanvas);
    window.addEventListener('scroll', onScrollOrDom, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

    let prev = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - prev) / 1000));
      prev = now;
      const sec = now * 0.001;

      // Sync falling petals with scroll velocity so petals feel naturally floating in document space
      const currentScrollY = window.scrollY || 0;
      const scrollDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      if (dirtyBoxes || now - lastSurfaceScan > 250) {
        dirtyBoxes = false;
        lastSurfaceScan = now;
        refreshBoxes();
      }

      ctx.clearRect(0, 0, width, height);

      if (!document.querySelector('[data-testid="torii-shrine-intro"]')) {
        // Precompute exact live rects for visible ledges
        const liveRects = trackedBoxes.map(({ el, isDropdown }) => ({
          el,
          isDropdown,
          rect: el.getBoundingClientRect(),
        }));

        // 1. Falling cherry-blossom petals & leaves drifting through world space & accumulating on boxes
        for (let i = 0; i < freePetals.length; i += 1) {
          const p = freePetals[i];
          if (!reducedMotion) {
            const prevY = p.y;
            const windX = Math.sin(sec * 0.85 + p.phase) * 24;
            p.x += (p.vx + windX) * dt;
            p.y += p.vy * dt - scrollDelta * 0.78;
            p.vy = lerpVal(p.vy, 56 + (i % 4) * 14, dt * 1.4);
            p.vx = lerpVal(p.vx, -22, dt * 0.9);
            p.angle += p.spin * dt;

            // Gentle pointer breeze
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 80) {
              const push = (1 - dist / 80) * 170 * dt;
              p.vx += (dx / dist) * push;
              p.vy += (dy / dist) * push * 0.4;
            }

            // Land & accumulate organically right along top border of cards, boxes & open dropdown menus
            if (p.vy > 0 && now > p.ignoreUntil) {
              let caught = false;
              for (let b = 0; b < liveRects.length; b += 1) {
                const { el, isDropdown, rect } = liveRects[b];
                if (rect.top < 78 || rect.top > height - 24) continue;
                if (p.x < rect.left + 8 || p.x > rect.right - 8) continue;

                const crossedLedge =
                  prevY <= rect.top + 8 && p.y >= rect.top - 4 && p.y <= rect.top + 16;
                if (!crossedLedge) continue;

                const cluster = landedMap.get(el) || [];
                const cap = isDropdown ? 14 : rect.width > 420 ? 28 : 18;
                if (cluster.length < cap) {
                  const stackLayer = Math.min(3, Math.floor(cluster.length / 6));
                  cluster.push({
                    relX: p.x - rect.left,
                    relY: -1.8 - stackLayer * 1.4 - Math.random() * 1.6,
                    size: p.size,
                    angle: (Math.random() - 0.5) * 0.72,
                    isLeaf: p.isLeaf,
                    color: p.color,
                    phase: p.phase,
                    lastX: p.x,
                    lastY: rect.top,
                  });
                  landedMap.set(el, cluster);

                  if (i < 44) {
                    Object.assign(p, makeFreeParticle(true, i));
                  } else {
                    freePetals.splice(i, 1);
                    i -= 1;
                  }
                  caught = true;
                  break;
                }

                // Box rim is full: nudge excess falling petal gracefully off the nearest edge
                const centerX = (rect.left + rect.right) * 0.5;
                p.vx += (p.x < centerX ? -1 : 1) * 95 * dt;
              }
              if (caught) continue;
            }

            // Recycle off-screen petals cleanly (wraps vertical scroll cleanly too)
            if (p.y > height + 36) {
              if (i >= 44) {
                freePetals.splice(i, 1);
                i -= 1;
                continue;
              }
              Object.assign(p, makeFreeParticle(true, i));
            } else if (p.y < -60) {
              p.y = height + 10;
            }
            if (p.x < -40) p.x = width + 25;
            if (p.x > width + 45) p.x = -25;
          }

          // Never obstruct reading inside cards/boxes/dropdowns: free falling petals pass behind boxes
          if (isInsideSurfaceInterior(p.x, p.y, liveRects)) {
            continue;
          }

          ctx.save();
          ctx.globalAlpha = p.alpha;
          const flip = 0.55 + 0.45 * Math.abs(Math.cos(sec * p.flipFreq + p.phase));
          drawPetalShape(ctx, p.x, p.y, p.size, p.angle, flip, p.color, p.isLeaf);
          ctx.restore();
        }

        // 2. Render landed accumulated petals locked 1:1 with each card/dropdown's exact top ledge
        for (const [hostEl, cluster] of landedMap.entries()) {
          const rect = hostEl.getBoundingClientRect();
          if (rect.width < 40 || rect.bottom < 0 || rect.top > height) continue;

          for (const lp of cluster) {
            const px = rect.left + lp.relX;
            const py = rect.top + lp.relY;
            lp.lastX = px;
            lp.lastY = py;
            const sway = reducedMotion ? 0 : Math.sin(sec * 1.4 + lp.phase) * 0.06;

            ctx.save();
            ctx.globalAlpha = 0.92;
            drawPetalShape(ctx, px, py, lp.size, lp.angle + sway, 0.84, lp.color, lp.isLeaf);
            ctx.restore();
          }
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    refreshBoxes();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', syncCanvas);
      window.removeEventListener('scroll', onScrollOrDom);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="interactive-site-blossoms"
      className="pointer-events-none fixed inset-0 z-[45] block h-full w-full select-none"
    />
  );
}
