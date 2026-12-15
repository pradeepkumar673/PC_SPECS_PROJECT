import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

const BLOSSOM_PETAL_COLORS = [
  'rgba(244, 200, 210, 0.88)', // Soft Petal #F4C8D2
  'rgba(233, 166, 183, 0.84)', // Blossom Pink #E9A6B7
  'rgba(250, 246, 236, 0.68)', // Warm Ivory sheen #FAF6EC
];

const DENSITY_MAP = {
  subtle: 18,
  medium: 36,
  lush: 58,
};

function drawSakuraPetal(ctx, x, y, size, angle, face, color, hasGlow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (hasGlow && typeof ctx.ellipse === 'function') {
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 1.45, Math.max(size * 0.45, size * 1.15 * face), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.6 + 0.4 * face;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.92);
  if (typeof ctx.bezierCurveTo === 'function') {
    ctx.bezierCurveTo(size * 0.88, -size * 0.55, size * 0.78, size * 0.65, 0, size);
    ctx.bezierCurveTo(-size * 0.78, size * 0.65, -size * 0.88, -size * 0.55, 0, -size * 0.92);
  } else {
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.6, 0);
  }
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

    const petals = Array.from({ length: count }, (_, index) => {
      const z = 0.25 + ((index * 19) % 100) / 133;
      return {
        x: ((index * 137) % 100) / 100,
        y: ((index * 73) % 100) / 100,
        z,
        size: 3.2 + z * 4.4,
        speedY: 0.26 + z * 0.42,
        speedX: -0.09 - z * 0.08,
        phase: index * 0.8,
        spin: index * 0.45,
        spinSpeed: (index % 2 === 0 ? 1 : -1) * (0.018 + (index % 4) * 0.008),
        color: BLOSSOM_PETAL_COLORS[index % BLOSSOM_PETAL_COLORS.length],
      };
    });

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

      if (showHalo && typeof ctx.createRadialGradient === 'function') {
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
          petal.y += (petal.speedY * 0.55) / Math.max(180, height);
          petal.x +=
            (petal.speedX * 0.3 + Math.sin(t * 1.4 + petal.phase) * 0.24) / Math.max(320, width);
          petal.spin += petal.spinSpeed;
          if (petal.y > 1.06) petal.y = -0.05;
          if (petal.x < -0.06) petal.x = 1.05;
          if (petal.x > 1.06) petal.x = -0.05;
        }
        const face = Math.abs(Math.cos(petal.spin));
        drawSakuraPetal(
          ctx,
          petal.x * width,
          petal.y * height,
          petal.size,
          petal.spin + Math.sin(t + petal.phase) * 0.35,
          face,
          petal.color,
          petal.z > 0.72
        );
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
