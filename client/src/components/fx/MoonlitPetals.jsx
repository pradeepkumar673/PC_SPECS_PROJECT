import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

const PETAL_COLORS = [
  'rgba(242, 232, 210, 0.42)',
  'rgba(224, 188, 114, 0.34)',
  'rgba(184, 58, 45, 0.28)',
];

function drawPetal(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.75, -size * 0.4, size * 0.6, size * 0.65, 0, size);
  ctx.bezierCurveTo(-size * 0.6, size * 0.65, -size * 0.75, -size * 0.4, 0, -size);
  ctx.fill();
  ctx.restore();
}

/**
 * Homepage hero signature effect: moonlit ink-wash aura with drifting petals.
 * Always positioned behind interactive controls with pointer-events disabled and
 * reduced-motion static fallback.
 */
export function MoonlitPetals({ className = '', petalCount = 26 }) {
  const canvasRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx) return undefined;

    let animationId = 0;
    let width = 0;
    let height = 0;

    const petals = Array.from({ length: petalCount }, (_, index) => ({
      x: ((index * 137) % 100) / 100,
      y: ((index * 73) % 100) / 100,
      size: 4 + (index % 5) * 1.4,
      speedY: 0.16 + (index % 4) * 0.09,
      speedX: 0.08 + (index % 3) * 0.06,
      phase: index * 0.8,
      rot: index * 0.45,
      rotSpeed: (index % 2 === 0 ? 1 : -1) * (0.008 + (index % 3) * 0.004),
      color: PETAL_COLORS[index % PETAL_COLORS.length],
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

      // Moonlit ink-wash halo on the top-right horizon
      const moonX = width * 0.82;
      const moonY = height * 0.24;
      const halo = ctx.createRadialGradient(
        moonX,
        moonY,
        8,
        moonX,
        moonY,
        Math.min(width, height) * 0.55
      );
      halo.addColorStop(0, 'rgba(242, 232, 210, 0.22)');
      halo.addColorStop(0.35, 'rgba(200, 162, 90, 0.10)');
      halo.addColorStop(1, 'rgba(18, 16, 14, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Soft ink branch silhouette on left edge
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 162, 90, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.32);
      ctx.quadraticCurveTo(width * 0.14, height * 0.25, width * 0.26, height * 0.12);
      ctx.stroke();
      ctx.restore();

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
        drawPetal(ctx, petal.x * width, petal.y * height, petal.size, petal.rot, petal.color);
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
  }, [petalCount, reducedMotion]);

  return (
    <div
      aria-hidden="true"
      data-testid="moonlit-petals"
      data-reduced-motion={String(reducedMotion)}
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
