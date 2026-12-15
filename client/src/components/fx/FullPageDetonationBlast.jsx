import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

const BLAST_COLORS = [
  [255, 245, 214], // White-hot core
  [255, 198, 92], // Amber spark
  [244, 114, 58], // Vermilion fireball
  [169, 76, 54], // Deep crimson blast
  [233, 166, 183], // Website blossom flare accent
];

function createBlastParticles(originX, originY, diag) {
  const shards = Array.from({ length: 145 }, (_, idx) => {
    const angle = (idx / 145) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const speed = 260 + Math.random() * (diag * 0.95);
    const color = BLAST_COLORS[idx % BLAST_COLORS.length];
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 140,
      size: 2.5 + Math.random() * 7.5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 14,
      drag: 0.955 + Math.random() * 0.025,
      life: 0.9 + Math.random() * 1.15,
      isShard: idx % 3 !== 0,
      color,
    };
  });

  const smokeClouds = Array.from({ length: 34 }, (_, idx) => {
    const angle = (idx / 34) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const speed = 110 + Math.random() * (diag * 0.36);
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      baseR: 38 + Math.random() * 78,
      maxScale: 1.7 + Math.random() * 1.4,
      alpha: 0.36 + Math.random() * 0.24,
      isWarm: idx % 4 === 0,
    };
  });

  const speedRays = Array.from({ length: 42 }, (_, idx) => ({
    angle: (idx / 42) * Math.PI * 2 + (idx % 2 === 0 ? 0.02 : -0.02),
    width: 2 + (idx % 5) * 1.8,
    reach: 0.55 + (idx % 4) * 0.22,
  }));

  return { shards, smokeClouds, speedRays };
}

/**
 * Safe full-viewport blasting explosion triggered by SlideToDetonate.
 * Performs purely visual GPU canvas detonation across the entire screen
 * without deleting or mutating any application state or saved user data.
 */
export function FullPageDetonationBlast({
  active = false,
  burstId = 0,
  origin = null,
  testId = 'footer-detonation-blast',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active || burstId <= 0 || reducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (
      !ctx ||
      typeof ctx.createRadialGradient !== 'function' ||
      typeof ctx.createLinearGradient !== 'function'
    ) {
      return undefined;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = origin?.x ?? width * 0.5;
    const originY = origin?.y ?? height * 0.72;
    const diag = Math.hypot(width, height);
    const { shards, smokeClouds, speedRays } = createBlastParticles(originX, originY, diag);

    // Safe viewport screen-shake tremor across the entire page container
    const appRoot = document.getElementById('root');
    if (appRoot && typeof appRoot.animate === 'function') {
      try {
        appRoot.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1)' },
            { transform: 'translate3d(-12px, 8px, 0) scale(1.012)', offset: 0.08 },
            { transform: 'translate3d(14px, -10px, 0) scale(1.01)', offset: 0.18 },
            { transform: 'translate3d(-10px, -6px, 0) scale(1.006)', offset: 0.3 },
            { transform: 'translate3d(8px, 6px, 0) scale(1.004)', offset: 0.45 },
            { transform: 'translate3d(-4px, 3px, 0)', offset: 0.65 },
            { transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          { duration: 640, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      } catch {
        // Ignore in headless/test environments without full WAAPI support
      }
    }

    const DURATION_MS = 2200;
    const start = performance.now();
    let lastTime = start;
    let rafId = 0;

    const renderFrame = (now) => {
      const elapsedMs = now - start;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = Math.min(1, elapsedMs / DURATION_MS);

      ctx.clearRect(0, 0, width, height);

      // 1. Initial thermal core flash spanning the whole screen
      if (t < 0.32) {
        const flashP = t / 0.32;
        const flashAlpha = Math.pow(1 - flashP, 2) * 0.88;
        const coreGrad = ctx.createRadialGradient(
          originX,
          originY,
          8,
          originX,
          originY,
          diag * (0.35 + flashP * 0.95)
        );
        coreGrad.addColorStop(0, `rgba(255, 252, 235, ${flashAlpha.toFixed(3)})`);
        coreGrad.addColorStop(0.28, `rgba(255, 168, 76, ${(flashAlpha * 0.82).toFixed(3)})`);
        coreGrad.addColorStop(0.62, `rgba(169, 76, 54, ${(flashAlpha * 0.48).toFixed(3)})`);
        coreGrad.addColorStop(1, 'rgba(20, 35, 27, 0)');
        ctx.fillStyle = coreGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Manga radial detonation speed rays tearing outward across the full screen
      if (t < 0.45) {
        const rayAlpha = (1 - t / 0.45) * 0.55;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < speedRays.length; i += 1) {
          const ray = speedRays[i];
          const innerR = 36 + t * diag * 0.25;
          const outerR = innerR + diag * ray.reach * Math.min(1, t * 4.5);
          const x1 = originX + Math.cos(ray.angle) * innerR;
          const y1 = originY + Math.sin(ray.angle) * innerR;
          const x2 = originX + Math.cos(ray.angle) * outerR;
          const y2 = originY + Math.sin(ray.angle) * outerR;
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(255, 212, 128, ${rayAlpha.toFixed(3)})`
              : `rgba(244, 114, 58, ${(rayAlpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = ray.width * (1 - t);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Expanding blast shockwave rings sweeping past screen edges
      const shockRadii = [
        { delay: 0, width: 14, color: '255, 245, 214', speed: 1.35 },
        { delay: 0.05, width: 8, color: '244, 114, 58', speed: 1.15 },
        { delay: 0.11, width: 5, color: '233, 166, 183', speed: 0.95 },
      ];
      for (const ring of shockRadii) {
        if (t <= ring.delay) continue;
        const rt = Math.min(1, (t - ring.delay) / 0.55);
        if (rt >= 1) continue;
        const radius = 20 + rt * diag * ring.speed;
        const alpha = (1 - rt) * 0.85;
        ctx.strokeStyle = `rgba(${ring.color}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1, ring.width * (1 - rt));
        ctx.beginPath();
        ctx.arc(originX, originY, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4. Turbulent blast smoke plumes & fireball dust across viewport
      const smokeFade = Math.max(0, 1 - Math.max(0, t - 0.18) / 0.82);
      if (smokeFade > 0.01) {
        for (let i = 0; i < smokeClouds.length; i += 1) {
          const cloud = smokeClouds[i];
          cloud.x += cloud.vx * dt;
          cloud.y += cloud.vy * dt;
          cloud.vx *= 0.96;
          cloud.vy *= 0.96;
          const r = cloud.baseR * (1 + t * cloud.maxScale);
          const alpha = cloud.alpha * smokeFade;
          const grad = ctx.createRadialGradient(cloud.x, cloud.y, r * 0.1, cloud.x, cloud.y, r);
          if (cloud.isWarm && t < 0.55) {
            grad.addColorStop(0, `rgba(244, 114, 58, ${(alpha * 0.72).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(92, 34, 24, ${(alpha * 0.48).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(20, 35, 27, 0)');
          } else {
            grad.addColorStop(0, `rgba(33, 31, 27, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.65, `rgba(20, 35, 27, ${(alpha * 0.45).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(20, 35, 27, 0)');
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cloud.x, cloud.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Explosive shrapnel & glowing embers flying across full page
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < shards.length; i += 1) {
        const s = shards[i];
        const age = elapsedMs / 1000;
        if (age >= s.life) continue;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + 320 * dt;
        s.rot += s.vRot * dt;

        const lifeAlpha = Math.max(0, 1 - age / s.life);
        ctx.fillStyle = `rgba(${s.color.join(',')}, ${lifeAlpha.toFixed(3)})`;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        if (s.isShard) {
          ctx.beginPath();
          ctx.moveTo(-s.size, 0);
          ctx.lineTo(0, -s.size * 0.45);
          ctx.lineTo(s.size * 1.15, 0);
          ctx.lineTo(0, s.size * 0.45);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, s.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();

      if (t < 1) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, burstId, origin, reducedMotion]);

  if (!active || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-testid={testId}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[260] overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="fixed inset-x-0 top-[22%] flex justify-center px-4">
        <span
          className="font-manga-outline animate-bounce text-4xl font-black tracking-[0.12em] text-[#FAF6EC] uppercase italic sm:text-6xl"
          style={{
            WebkitTextStroke: '2px #14231B',
            paintOrder: 'stroke fill',
            textShadow: '4px 4px 0 #A94C36, 7px 7px 0 #14231B, 0 0 28px rgba(255, 168, 76, 0.9)',
          }}
        >
          DETONATED!!
        </span>
      </div>
    </div>,
    document.body
  );
}
