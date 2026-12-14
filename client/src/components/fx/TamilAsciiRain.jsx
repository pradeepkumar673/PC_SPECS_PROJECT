import { useEffect, useMemo, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { segmentTamilGraphemes, TAMIL_RAIN_CORPUS } from '../../theme/tamilCopy.js';

/**
 * Tamil-only ASCII Rain renderer for restrained analysis/loading regions.
 * Uses Intl.Segmenter grapheme clusters so Tamil vowel signs and pulli marks
 * render intact without detached combining marks.
 */
export function TamilAsciiRain({ corpus = TAMIL_RAIN_CORPUS, className = '', columnWidth = 26 }) {
  const canvasRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const glyphs = useMemo(() => segmentTamilGraphemes(corpus), [corpus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || glyphs.length === 0) return undefined;

    const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx) return undefined;

    let animationId = 0;
    let width = 0;
    let height = 0;
    let drops = [];

    function setupGrid() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width || canvas.clientWidth || 320);
      height = Math.max(1, rect.height || canvas.clientHeight || 160);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.max(4, Math.floor(width / columnWidth));
      drops = Array.from({ length: cols }, (_, i) => ({
        y: (i * 23) % Math.max(60, height),
        speed: 0.75 + (i % 4) * 0.25,
        glyphOffset: i * 3,
      }));
    }

    function drawStaticOrStep(animate) {
      ctx.clearRect(0, 0, width, height);
      ctx.font = '600 14px "Noto Sans Tamil", "Latha", sans-serif';
      ctx.textBaseline = 'top';

      for (let col = 0; col < drops.length; col += 1) {
        const drop = drops[col];
        const x = col * columnWidth + 6;
        const trailLength = 4;

        for (let step = 0; step < trailLength; step += 1) {
          const glyphIndex = (drop.glyphOffset + step) % glyphs.length;
          const charY = drop.y - step * 20;
          if (charY < -20 || charY > height) continue;

          const alpha = step === 0 ? 0.85 : Math.max(0.12, 0.48 - step * 0.12);
          ctx.fillStyle =
            step === 0 ? `rgba(224, 188, 114, ${alpha})` : `rgba(200, 162, 90, ${alpha})`;
          ctx.fillText(glyphs[glyphIndex], x, charY);
        }

        if (animate) {
          drop.y += drop.speed;
          if (drop.y - trailLength * 20 > height) {
            drop.y = -10;
            drop.glyphOffset = (drop.glyphOffset + 5) % glyphs.length;
          }
        }
      }
    }

    setupGrid();
    drawStaticOrStep(false);

    const onResize = () => {
      setupGrid();
      if (reducedMotion) drawStaticOrStep(false);
    };
    window.addEventListener('resize', onResize);

    if (!reducedMotion) {
      let lastFrame = 0;
      let paused = document.hidden;
      const tick = (now) => {
        if (!paused) {
          if (now - lastFrame >= 40) {
            lastFrame = now;
            drawStaticOrStep(true);
          }
          animationId = window.requestAnimationFrame(tick);
        }
      };
      const onVisibilityChange = () => {
        paused = document.hidden;
        if (!paused) {
          animationId = window.requestAnimationFrame(tick);
        } else if (animationId) {
          window.cancelAnimationFrame(animationId);
          animationId = 0;
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      if (!paused) {
        animationId = window.requestAnimationFrame(tick);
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
  }, [columnWidth, glyphs, reducedMotion]);

  return (
    <div
      aria-hidden="true"
      data-testid="tamil-ascii-rain"
      data-reduced-motion={String(reducedMotion)}
      data-glyph-count={glyphs.length}
      className={`pointer-events-none relative overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      {reducedMotion && (
        <span className="sr-only">Reduced motion active: static Tamil glyph matrix</span>
      )}
    </div>
  );
}
