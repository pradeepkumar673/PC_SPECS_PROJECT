import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

const PETAL_COLORS = [
  '#F4C8D2', // Soft Petal
  '#E9A6B7', // Blossom Pink
  '#FAF6EC', // Warm Ivory glint
];

const LEAF_COLORS = [
  '#718A5D', // Moss Green
  '#294C36', // Forest Green
];

const SURFACE_SELECTOR = [
  '[role="listbox"]',
  '[role="menu"]',
  '[data-testid^="game-card"]',
  '[data-slot="confidential-folder"]',
  'article',
  'nav',
  'main div[class*="rounded-xl"][class*="border"]',
  'main div[class*="rounded-2xl"][class*="border"]',
].join(', ');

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
    ctx.moveTo(0, -size * 1.1);
    ctx.bezierCurveTo(size * 0.72, -size * 0.3, size * 0.65, size * 0.7, 0, size * 1.15);
    ctx.bezierCurveTo(-size * 0.65, size * 0.7, -size * 0.72, -size * 0.3, 0, -size * 1.1);
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 246, 236, 0.25)';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.7);
    ctx.lineTo(0, size * 0.8);
    ctx.stroke();
  } else {
    // Classic notched cherry-blossom petal silhouette
    ctx.moveTo(0, size * 0.95);
    ctx.bezierCurveTo(
      -size * 0.92,
      size * 0.45,
      -size * 0.98,
      -size * 0.55,
      -size * 0.22,
      -size * 0.88
    );
    ctx.lineTo(0, -size * 0.62);
    ctx.lineTo(size * 0.22, -size * 0.88);
    ctx.bezierCurveTo(size * 0.98, -size * 0.55, size * 0.92, size * 0.45, 0, size * 0.95);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Site-wide living cherry-blossom petals & forest leaves blowing across all pages,
 * settling gently onto top ledges of cards, dropdown menus & UI panels,
 * and scattering cleanly downward whenever the user clicks or taps them.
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

    const makeFreeParticle = (fromTopEdge = false, idx = 0) => {
      const isLeaf = idx % 7 === 0;
      const depth = 0.45 + Math.random() * 0.85;
      // Blow diagonally from the right-side hero blossom tree & canopy downward across the screen
      const x = fromTopEdge ? width * (0.12 + Math.random() * 0.95) : Math.random() * width;
      const y = fromTopEdge ? -14 - Math.random() * 48 : Math.random() * height;
      return {
        x,
        y,
        vx: -24 - Math.random() * 28,
        vy: 38 + depth * 44,
        size: (isLeaf ? 5.2 : 4.4) + depth * 3.4,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.2,
        phase: Math.random() * Math.PI * 2,
        flipFreq: 1.8 + Math.random() * 1.4,
        isLeaf,
        color: isLeaf
          ? LEAF_COLORS[idx % LEAF_COLORS.length]
          : PETAL_COLORS[idx % PETAL_COLORS.length],
        alpha: 0.72 + Math.random() * 0.25,
      };
    };

    const freePetals = Array.from({ length: reducedMotion ? 16 : 38 }, (_, i) =>
      makeFreeParticle(false, i)
    );

    // Map<Element, Array<PerchedPetal>>
    const perchedMap = new Map();
    const pointer = { x: -9999, y: -9999 };
    let lastSurfaceScan = 0;

    const spawnPerchCluster = (el, rect, limit = 2) => {
      const cluster = [];
      for (let i = 0; i < limit; i += 1) {
        const isLeaf = i === 1 && Math.random() < 0.35;
        const margin = Math.min(28, rect.width * 0.14);
        const relX = margin + Math.random() * Math.max(20, rect.width - margin * 2);
        cluster.push({
          relX,
          relY: -1.5 + (Math.random() - 0.5) * 2.5,
          size: (isLeaf ? 5.6 : 5.0) + Math.random() * 2.8,
          angle: (Math.random() - 0.5) * 0.95,
          isLeaf,
          color: isLeaf
            ? LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)]
            : PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
          phase: Math.random() * Math.PI * 2,
          settle: 0,
        });
      }
      perchedMap.set(el, cluster);
    };

    const scatterFromElement = (el, originX, originY, scatterAllNearby = true) => {
      const entries = Array.from(perchedMap.entries());
      for (const [hostEl, cluster] of entries) {
        const rect = hostEl.getBoundingClientRect();
        const isTargetHost = el && (hostEl === el || hostEl.contains(el) || el.contains(hostEl));

        const remaining = [];
        for (const p of cluster) {
          const px = rect.left + p.relX;
          const py = rect.top + p.relY;
          const dist = Math.hypot(px - originX, py - originY);
          if (isTargetHost || (scatterAllNearby && dist < 165)) {
            const awayX = px >= originX ? 1 : -1;
            freePetals.push({
              x: px,
              y: py,
              vx: awayX * (38 + Math.random() * 75) + (Math.random() - 0.5) * 30,
              vy: -55 - Math.random() * 65,
              size: p.size,
              angle: p.angle,
              spin: (Math.random() - 0.5) * 6.5,
              phase: p.phase,
              flipFreq: 3.2,
              isLeaf: p.isLeaf,
              color: p.color,
              alpha: 0.92,
            });
          } else {
            remaining.push(p);
          }
        }

        if (remaining.length === 0) {
          perchedMap.delete(hostEl);
        } else {
          perchedMap.set(hostEl, remaining);
        }
      }

      // Trim excess falling particles smoothly
      while (freePetals.length > 96) {
        freePetals.shift();
      }
    };

    const syncSurfaces = () => {
      if (document.querySelector('[data-testid="torii-shrine-intro"]')) return;

      const candidates = Array.from(document.querySelectorAll(SURFACE_SELECTOR));
      const activeSet = new Set();

      for (const el of candidates) {
        if (perchedMap.size + activeSet.size >= 16) break;
        if (el.closest('[data-testid="torii-shrine-intro"]')) continue;

        const rect = el.getBoundingClientRect();
        const isDropdown =
          el.getAttribute('role') === 'listbox' || el.getAttribute('role') === 'menu';
        const minW = isDropdown ? 110 : 220;
        const minH = isDropdown ? 48 : 90;
        if (rect.width < minW || rect.height < minH) continue;
        if (rect.bottom < 20 || rect.top > height - 28 || rect.top < 12) continue;

        activeSet.add(el);
        if (!perchedMap.has(el)) {
          spawnPerchCluster(el, rect, isDropdown ? 2 : rect.width > 420 ? 3 : 2);
        }
      }

      // If any previously tracked dropdown/panel vanished from DOM, release its petals to fall cleanly
      for (const [hostEl] of Array.from(perchedMap.entries())) {
        if (!document.contains(hostEl) || (!activeSet.has(hostEl) && !hostEl.isConnected)) {
          const rect = hostEl.getBoundingClientRect();
          scatterFromElement(hostEl, rect.left + rect.width / 2, rect.top, false);
          perchedMap.delete(hostEl);
        }
      }
    };

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onPointerDown = (e) => {
      if (document.querySelector('[data-testid="torii-shrine-intro"]')) return;
      const targetEl = e.target instanceof Element ? e.target.closest(SURFACE_SELECTOR) : null;
      scatterFromElement(targetEl, e.clientX, e.clientY, true);
    };

    window.addEventListener('resize', syncCanvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

    let prev = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - prev) / 1000));
      prev = now;
      const sec = now * 0.001;

      if (now - lastSurfaceScan > 420) {
        lastSurfaceScan = now;
        syncSurfaces();
      }

      ctx.clearRect(0, 0, width, height);

      // Pause drawing while Torii/Rajagopuram intro preloader owns the screen
      if (!document.querySelector('[data-testid="torii-shrine-intro"]')) {
        // 1. Falling cherry-blossom petals & leaves drifting across whole site
        for (let i = 0; i < freePetals.length; i += 1) {
          const p = freePetals[i];
          if (!reducedMotion) {
            const windX = Math.sin(sec * 0.85 + p.phase) * 26;
            p.x += (p.vx + windX) * dt;
            p.y += p.vy * dt;
            p.vy = lerpSpeed(p.vy, 58 + (i % 4) * 14, dt * 1.4);
            p.vx = lerpSpeed(p.vx, -26, dt * 0.9);
            p.angle += p.spin * dt;

            // Gentle pointer gust deflection
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 85) {
              const push = (1 - dist / 85) * 180 * dt;
              p.vx += (dx / dist) * push;
              p.vy += (dy / dist) * push * 0.4;
            }

            if (p.y > height + 24 || p.x < -40 || p.x > width + 50) {
              if (i >= 38) {
                // Transient scattered petal finished falling
                freePetals.splice(i, 1);
                i -= 1;
                continue;
              }
              Object.assign(p, makeFreeParticle(true, i));
            }
          }

          ctx.save();
          ctx.globalAlpha = p.alpha;
          const flip = 0.55 + 0.45 * Math.abs(Math.cos(sec * p.flipFreq + p.phase));
          drawPetalShape(ctx, p.x, p.y, p.size, p.angle, flip, p.color, p.isLeaf);
          ctx.restore();
        }

        // 2. Resting petals & leaves perched delicately along top edges of cards & dropdown menus
        for (const [hostEl, cluster] of perchedMap.entries()) {
          const rect = hostEl.getBoundingClientRect();
          if (rect.width < 40 || rect.bottom < 0 || rect.top > height) continue;

          for (const p of cluster) {
            if (!reducedMotion) {
              p.settle = Math.min(1, p.settle + dt * 2.2);
            } else {
              p.settle = 1;
            }
            const px = rect.left + p.relX;
            const py = rect.top + p.relY;
            const sway = reducedMotion ? 0 : Math.sin(sec * 1.8 + p.phase) * 0.1;

            ctx.save();
            ctx.globalAlpha = p.settle * 0.94;
            drawPetalShape(ctx, px, py, p.size, p.angle + sway, 0.82, p.color, p.isLeaf);
            ctx.restore();
          }
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    syncSurfaces();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', syncCanvas);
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

function lerpSpeed(current, target, factor) {
  return current + (target - current) * Math.min(1, factor);
}
