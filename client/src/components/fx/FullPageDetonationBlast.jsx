import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

function createFireballAssets(originX, originY, diag) {
  const maxRadius = Math.max(200, Math.min(340, diag * 0.24));

  // Harmonic turbulence phases for ragged billowing cauliflower flame edges
  const lobes = Array.from({ length: 24 }, (_, idx) => ({
    phase: Math.random() * Math.PI * 2,
    amp: 0.08 + (idx % 3) * 0.04,
  }));

  // Thin crisp incandescent flying spark needles radiating outward
  const sparkNeedles = Array.from({ length: 130 }, (_, idx) => {
    const angle = (idx / 130) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
    const speed = 280 + Math.random() * (diag * 0.58);
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 90,
      len: 12 + Math.random() * 30,
      width: 1 + Math.random() * 1.5,
      drag: 0.94 + Math.random() * 0.03,
      life: 0.55 + Math.random() * 0.65,
      hot: idx % 2 === 0,
    };
  });

  // Ignition starburst rays at t = 0..0.18s
  const flashSpikes = Array.from({ length: 24 }, (_, idx) => ({
    angle: (idx / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.1,
    len: 36 + (idx % 3) * 32 + Math.random() * 36,
  }));

  // Kinetic manga comic SFX callouts bursting around the fireball perimeter
  const mangaCallouts = [
    {
      word: 'BANG!!',
      angle: -2.42,
      dist: maxRadius * 0.96,
      rot: -0.26,
      size: Math.round(Math.max(28, Math.min(46, maxRadius * 0.17))),
      delay: 0.03,
      fill: '#FAF6EC',
      shadow: '#A94C36',
    },
    {
      word: 'DANG!!',
      angle: -0.82,
      dist: maxRadius * 0.92,
      rot: 0.22,
      size: Math.round(Math.max(26, Math.min(42, maxRadius * 0.155))),
      delay: 0.08,
      fill: '#FFE59E',
      shadow: '#C63D12',
    },
    {
      word: 'DOKAN!!',
      angle: 2.38,
      dist: maxRadius * 0.88,
      rot: -0.14,
      size: Math.round(Math.max(22, Math.min(34, maxRadius * 0.13))),
      delay: 0.13,
      fill: '#E9A6B7',
      shadow: '#14231B',
    },
  ];

  return { maxRadius, lobes, sparkNeedles, flashSpikes, mangaCallouts };
}

function traceTurbulentFireball(ctx, cx, cy, baseR, timeSec, lobes, squishBottom = true) {
  const verts = 160;
  ctx.beginPath();
  for (let i = 0; i <= verts; i += 1) {
    const a = (i / verts) * Math.PI * 2;
    const lobe = lobes[i % lobes.length];
    let warp =
      Math.sin(a * 6 + timeSec * 8.2) * 0.095 +
      Math.cos(a * 11 - timeSec * 11.4) * 0.072 +
      Math.sin(a * 17 + timeSec * 14.2) * 0.045 +
      Math.cos(a * 25 - timeSec * 7.8) * 0.025 +
      Math.sin(a * 33 + lobe.phase) * 0.015;

    if (Math.sin(a) < -0.1) {
      warp += Math.max(0, Math.sin(a * 8 + lobe.phase + timeSec * 10)) * 0.16;
    }

    const ryScale = squishBottom && Math.sin(a) > 0 ? 0.9 : 1.07;
    const r = baseR * (1 + warp);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * ryScale;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Full-page EvilButtons-style SlideToDetonate explosion:
 * 0-260ms whole-page warm amber/white thermal flash + sharp ignition starburst at the detonator end,
 * blooming into a unified billowing turbulent plasma fireball with crisp crimson-orange flame perimeter,
 * incandescent creamy-white core, spark needles, and screen tremor.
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

    const diag = Math.hypot(width, height);
    const maxRadiusEst = Math.max(200, Math.min(340, diag * 0.24));
    const originX = Math.max(
      maxRadiusEst * 0.55,
      Math.min(width - maxRadiusEst * 0.85, origin?.x ?? width * 0.65)
    );
    const originY = origin?.y ?? height * 0.72;
    const { maxRadius, lobes, sparkNeedles, flashSpikes, mangaCallouts } = createFireballAssets(
      originX,
      originY,
      diag
    );

    const appRoot = document.getElementById('root');
    if (appRoot && typeof appRoot.animate === 'function') {
      try {
        appRoot.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1)' },
            { transform: 'translate3d(-10px, 7px, 0) scale(1.01)', offset: 0.08 },
            { transform: 'translate3d(12px, -9px, 0) scale(1.008)', offset: 0.18 },
            { transform: 'translate3d(-8px, -5px, 0) scale(1.005)', offset: 0.32 },
            { transform: 'translate3d(6px, 4px, 0) scale(1.002)', offset: 0.5 },
            { transform: 'translate3d(-3px, 2px, 0)', offset: 0.72 },
            { transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      } catch {
        // Ignore in headless/jsdom environments
      }
    }

    const DURATION_MS = 1850;
    const start = performance.now();
    let lastTime = start;
    let rafId = 0;

    const renderFrame = (now) => {
      const elapsedMs = now - start;
      const elapsedSec = elapsedMs / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = Math.min(1, elapsedMs / DURATION_MS);

      ctx.clearRect(0, 0, width, height);

      // 1. Whole-viewport warm amber-white thermal flash
      if (t < 0.42) {
        const fp = t / 0.42;
        const screenAlpha = Math.pow(1 - fp, 1.85) * 0.9;
        const flashGrad = ctx.createRadialGradient(
          originX,
          originY,
          8,
          originX,
          originY,
          diag * (0.48 + fp * 0.85)
        );
        flashGrad.addColorStop(
          0,
          `rgba(255, 253, 240, ${Math.min(1, screenAlpha * 1.1).toFixed(3)})`
        );
        flashGrad.addColorStop(0.35, `rgba(255, 214, 152, ${(screenAlpha * 0.88).toFixed(3)})`);
        flashGrad.addColorStop(0.75, `rgba(247, 154, 88, ${(screenAlpha * 0.72).toFixed(3)})`);
        flashGrad.addColorStop(1, `rgba(236, 134, 72, ${(screenAlpha * 0.52).toFixed(3)})`);
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Sharp white-hot starburst right on ignition (0 - 240ms)
      if (t < 0.15) {
        const sp = t / 0.15;
        const sAlpha = (1 - sp) * 0.96;
        ctx.save();
        ctx.translate(originX, originY);
        ctx.globalCompositeOperation = 'lighter';
        for (const spike of flashSpikes) {
          const reach = spike.len * (0.55 + sp * 1.15);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(
            Math.cos(spike.angle - 0.05) * (reach * 0.35),
            Math.sin(spike.angle - 0.05) * (reach * 0.35)
          );
          ctx.lineTo(Math.cos(spike.angle) * reach, Math.sin(spike.angle) * reach);
          ctx.lineTo(
            Math.cos(spike.angle + 0.05) * (reach * 0.35),
            Math.sin(spike.angle + 0.05) * (reach * 0.35)
          );
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 252, 232, ${sAlpha.toFixed(3)})`;
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Unified Billowing EvilButtons Plasma Fireball Mass
      if (t > 0.03 && t < 0.94) {
        const ft = (t - 0.03) / 0.91;
        const bloom = 1 - Math.pow(1 - Math.min(1, ft * 2.3), 3);
        const fadeOut = Math.max(0, 1 - Math.max(0, ft - 0.4) / 0.6);
        const cxFire = originX;
        const cyFire = originY - ft * (maxRadius * 0.44);
        const curRadius = maxRadius * (0.28 + bloom * 0.72 + ft * 0.12);

        // Soft smoky warm brown haze halo radiating around the fireball
        const hazeGrad = ctx.createRadialGradient(
          cxFire,
          cyFire,
          curRadius * 0.6,
          cxFire,
          cyFire,
          curRadius * 1.65
        );
        hazeGrad.addColorStop(0, `rgba(164, 82, 42, ${(0.36 * fadeOut).toFixed(3)})`);
        hazeGrad.addColorStop(0.55, `rgba(98, 48, 28, ${(0.2 * fadeOut).toFixed(3)})`);
        hazeGrad.addColorStop(1, 'rgba(30, 16, 10, 0)');
        ctx.fillStyle = hazeGrad;
        ctx.beginPath();
        ctx.arc(cxFire, cyFire, curRadius * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Outer boiling turbulent fireball shell (deep char edge -> crimson-orange -> amber)
        ctx.save();
        ctx.shadowColor = `rgba(54, 14, 4, ${(0.55 * fadeOut).toFixed(3)})`;
        ctx.shadowBlur = 18;
        traceTurbulentFireball(ctx, cxFire, cyFire, curRadius * 1.04, elapsedSec, lobes, true);
        const shellGrad = ctx.createRadialGradient(
          cxFire,
          cyFire + curRadius * 0.05,
          curRadius * 0.25,
          cxFire,
          cyFire,
          curRadius * 1.18
        );
        shellGrad.addColorStop(0, `rgba(255, 250, 224, ${(0.98 * fadeOut).toFixed(3)})`);
        shellGrad.addColorStop(0.54, `rgba(255, 198, 92, ${(0.95 * fadeOut).toFixed(3)})`);
        shellGrad.addColorStop(0.75, `rgba(255, 106, 22, ${(0.94 * fadeOut).toFixed(3)})`);
        shellGrad.addColorStop(0.92, `rgba(206, 40, 6, ${(0.92 * fadeOut).toFixed(3)})`);
        shellGrad.addColorStop(1, `rgba(54, 14, 4, ${(0.88 * fadeOut).toFixed(3)})`);
        ctx.fillStyle = shellGrad;
        ctx.fill();

        // Inner incandescent creamy-white cauliflower cloud inside the orange ring
        ctx.shadowBlur = 0;
        traceTurbulentFireball(
          ctx,
          cxFire + Math.sin(elapsedSec * 6) * 4,
          cyFire - curRadius * 0.04,
          curRadius * 0.78,
          elapsedSec + 1.7,
          lobes,
          false
        );
        const coreGrad = ctx.createRadialGradient(
          cxFire,
          cyFire,
          curRadius * 0.12,
          cxFire,
          cyFire,
          curRadius * 0.9
        );
        coreGrad.addColorStop(0, `rgba(255, 254, 244, ${(0.99 * fadeOut).toFixed(3)})`);
        coreGrad.addColorStop(0.68, `rgba(255, 246, 206, ${(0.95 * fadeOut).toFixed(3)})`);
        coreGrad.addColorStop(0.9, `rgba(255, 168, 68, ${(0.82 * fadeOut).toFixed(3)})`);
        coreGrad.addColorStop(1, 'rgba(255, 106, 22, 0)');
        ctx.fillStyle = coreGrad;
        ctx.fill();
        ctx.restore();
      }

      // 4. Radial golden-white spark needles shooting outward
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < sparkNeedles.length; i += 1) {
        const s = sparkNeedles[i];
        const age = elapsedSec;
        if (age >= s.life) continue;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + 180 * dt;

        const alpha = Math.max(0, 1 - age / s.life);
        const ang = Math.atan2(s.vy, s.vx);
        const speedLen = Math.min(s.len, Math.hypot(s.vx, s.vy) * 0.045 + 6);
        ctx.strokeStyle = s.hot
          ? `rgba(255, 250, 214, ${alpha.toFixed(3)})`
          : `rgba(255, 188, 92, ${alpha.toFixed(3)})`;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - Math.cos(ang) * speedLen, s.y - Math.sin(ang) * speedLen);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Kinetic Anime/Manga Comic Action SFX ("BANG!!", "DANG!!", "DOKAN!!")
      for (const callout of mangaCallouts) {
        if (t < callout.delay || t > 0.86) continue;
        const ct = Math.min(1, (t - callout.delay) / (0.86 - callout.delay));
        const popScale =
          ct < 0.14 ? 0.4 + (ct / 0.14) * 0.92 : 1.32 - Math.min(0.28, (ct - 0.14) * 0.6);
        const alpha = Math.min(1, ct * 9) * Math.max(0, 1 - Math.max(0, ct - 0.62) / 0.38);
        const drift = ct * 34;
        const cxM = Math.max(
          135,
          Math.min(width - 145, originX + Math.cos(callout.angle) * (callout.dist + drift))
        );
        const cyM = Math.max(
          48,
          Math.min(height - 36, originY + Math.sin(callout.angle) * (callout.dist + drift))
        );

        ctx.save();
        ctx.translate(cxM, cyM);
        ctx.rotate(callout.rot);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = alpha;
        ctx.font = `900 italic ${callout.size}px "Syne", "Chakra Petch", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';

        // Crisp offset manga ink drop shadow
        ctx.fillStyle = callout.shadow;
        ctx.fillText(callout.word, 4, 4);
        ctx.fillStyle = '#14231B';
        ctx.fillText(callout.word, 6, 6);

        // Thick ink stroke + luminous foreground face
        ctx.lineWidth = Math.max(4, Math.round(callout.size * 0.16));
        ctx.strokeStyle = '#14231B';
        ctx.strokeText(callout.word, 0, 0);
        ctx.fillStyle = callout.fill;
        ctx.fillText(callout.word, 0, 0);
        ctx.restore();
      }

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
    </div>,
    document.body
  );
}
