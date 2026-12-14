import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

const BLOSSOM_PETAL_COLORS = [
  'rgba(233, 166, 183, 0.74)', // Blossom Pink #E9A6B7
  'rgba(244, 200, 210, 0.8)', // Soft Petal #F4C8D2
  'rgba(250, 246, 236, 0.56)', // Warm Ivory highlight #FAF6EC
];

const DENSITY_MAP = {
  subtle: 10,
  medium: 22,
  lush: 34,
};

function drawSakuraPetal(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.9);
  ctx.bezierCurveTo(size * 0.85, -size * 0.55, size * 0.78, size * 0.65, 0, size);
  ctx.bezierCurveTo(-size * 0.78, size * 0.65, -size * 0.85, -size * 0.55, 0, -size * 0.9);
  ctx.fill();
  ctx.restore();
}

/**
 * Reusable cherry-blossom petal canvas backdrop usable in hero sections or dividers.
 * Always keeps pointer-events disabled, honors prefers-reduced-motion, and pauses when
 * browser tab is hidden.
 */
export function FallingPetals({
  className = '',
  density = 'medium',
  petalCount = undefined,
  showHalo = true,
  testId = 'falling-petals',
}) {
  const canvasRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const count = petalCount ?? DENSITY_MAP[density] ?? DENSITY_MAP.medium;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx) return undefined;

    let animationId = 0;
    let width = 0;
    let height = 0;

    const petals = Array.from({ length: count }, (_, index) => ({
      x: ((index * 137) % 100) / 100,
      y: ((index * 73) % 100) / 100,
      size: 4.5 + (index % 5) * 1.35,
      speedY: 0.14 + (index % 4) * 0.08,
      speedX: 0.07 + (index % 3) * 0.05,
      phase: index * 0.8,
      rot: index * 0.45,
      rotSpeed: (index % 2 === 0 ? 1 : -1) * (0.008 + (index % 3) * 0.004),
      color: BLOSSOM_PETAL_COLORS[index % BLOSSOM_PETAL_COLORS.length],
    }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width || canvas.clientWidth || 640);
      height = Math.max(1, rect.height || canvas.clientHeight || 320);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function renderFrame(timeMs, animate) {
      ctx.clearRect(0, 0, width, height);

      if (showHalo) {
        const moonX = width * 0.82;
        const moonY = height * 0.24;
        const halo = ctx.createRadialGradient(
          moonX,
          moonY,
          8,
          moonX,
          moonY,
          Math.min(width, height) * 0.58
        );
        halo.addColorStop(0, 'rgba(250, 246, 236, 0.16)');
        halo.addColorStop(0.35, 'rgba(113, 138, 93, 0.12)');
        halo.addColorStop(0.68, 'rgba(233, 166, 183, 0.06)');
        halo.addColorStop(1, 'rgba(20, 35, 27, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      const t = timeMs / 1000;
      for (const petal of petals) {
        if (animate) {
          petal.y += (petal.speedY * 0.35) / Math.max(180, height);
          petal.x +=
            (petal.speedX * 0.25 + Math.sin(t + petal.phase) * 0.14) / Math.max(320, width);
          petal.rot += petal.rotSpeed;
          if (petal.y > 1.06) petal.y = -0.05;
          if (petal.x > 1.06) petal.x = -0.05;
        }
        drawSakuraPetal(ctx, petal.x * width, petal.y * height, petal.size, petal.rot, petal.color);
      }
    }

    resize();
    renderFrame(0, false);

    const onResize = () => {
      resize();
      if (reducedMotion) renderFrame(0, false);
    };
    window.addEventListener('resize', onResize);

    if (!reducedMotion) {
      let paused = document.hidden;
      const loop = (now) => {
        if (!paused) {
          renderFrame(now, true);
          animationId = window.requestAnimationFrame(loop);
        }
      };
      const onVisibilityChange = () => {
        paused = document.hidden;
        if (!paused) {
          animationId = window.requestAnimationFrame(loop);
        } else if (animationId) {
          window.cancelAnimationFrame(animationId);
          animationId = 0;
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      if (!paused) {
        animationId = window.requestAnimationFrame(loop);
      }

      return () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('resize', onResize);
        if (animationId) window.cancelAnimationFrame(animationId);
      };
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, [count, reducedMotion, showHalo]);

  return (
    <div
      aria-hidden="true"
      data-testid={testId}
      data-reduced-motion={String(reducedMotion)}
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
