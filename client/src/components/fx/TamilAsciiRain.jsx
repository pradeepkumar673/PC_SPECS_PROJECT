import { useEffect, useMemo, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { segmentTamilGraphemes, TAMIL_RAIN_CORPUS } from '../../theme/tamilCopy.js';

/**
 * High-density Matrix digital rain renderer using strictly Tamil Unicode grapheme clusters
 * on a pure black background with bright white-green leading glyphs and cascading emerald trails.
 * Uses Intl.Segmenter so Tamil vowel signs and pulli marks never detach into orphaned glyphs.
 */
export function TamilAsciiRain({ corpus = TAMIL_RAIN_CORPUS, className = '', columnWidth = 18 }) {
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
    const rowStep = 17;

    function makeStream(colIndex, layerOffset = 0) {
      const span = Math.max(height + 240, 420);
      return {
        colIndex,
        y: ((colIndex * 53 + layerOffset * 197) % span) - 80,
        speed: 2.2 + ((colIndex + layerOffset) % 5) * 0.65,
        trailLength: 14 + ((colIndex * 3 + layerOffset) % 12),
        glyphOffset: (colIndex * 7 + layerOffset * 13) % glyphs.length,
        flickerRate: (colIndex % 4) + 2,
      };
    }

    function setupGrid() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width || canvas.clientWidth || 320);
      height = Math.max(1, rect.height || canvas.clientHeight || 160);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.max(8, Math.floor(width / columnWidth));
      drops = [];
      for (let col = 0; col < cols; col += 1) {
        drops.push(makeStream(col, 0));
        if (height > 260 && col % 2 === 0) {
          drops.push(makeStream(col, 1));
        }
      }
    }

    let frameCounter = 0;

    function drawStaticOrStep(animate) {
      frameCounter += 1;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      ctx.font = '700 13.5px "Noto Sans Tamil", "Latha", monospace';
      ctx.textBaseline = 'top';

      for (let idx = 0; idx < drops.length; idx += 1) {
        const drop = drops[idx];
        const x = drop.colIndex * columnWidth + 4;
        const headRow = Math.floor(drop.y / rowStep);

        for (let step = 0; step < drop.trailLength; step += 1) {
          const charY = (headRow - step) * rowStep;
          if (charY < -rowStep || charY > height) continue;

          const flicker =
            animate && step > 0 && (frameCounter + step + drop.colIndex) % 19 === 0
              ? frameCounter
              : 0;
          const glyphIndex = (drop.glyphOffset + step + flicker) % glyphs.length;
          const fade = 1 - step / drop.trailLength;

          if (step === 0) {
            ctx.shadowColor = '#00FF66';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#EAFFF1';
          } else if (step <= 2) {
            ctx.shadowColor = '#00FF66';
            ctx.shadowBlur = 5;
            ctx.fillStyle = '#3CFF7E';
          } else {
            ctx.shadowBlur = 0;
            const green = Math.round(70 + fade * 175);
            const alpha = Math.max(0.12, fade * 0.92).toFixed(2);
            ctx.fillStyle = `rgba(0, ${green}, ${Math.round(green * 0.34)}, ${alpha})`;
          }

          ctx.fillText(glyphs[glyphIndex], x, charY);
        }

        ctx.shadowBlur = 0;

        if (animate) {
          drop.y += drop.speed;
          if (drop.y - drop.trailLength * rowStep > height) {
            drop.y = -rowStep * 2;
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
          if (now - lastFrame >= 42) {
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
      className={`pointer-events-none relative overflow-hidden bg-[#000000] select-none ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      {reducedMotion && (
        <span className="sr-only">Reduced motion active: static Tamil glyph matrix</span>
      )}
    </div>
  );
}
