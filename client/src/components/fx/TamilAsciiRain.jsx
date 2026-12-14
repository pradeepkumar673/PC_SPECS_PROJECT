import { useEffect, useMemo, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { segmentTamilGraphemes, TAMIL_RAIN_CORPUS } from '../../theme/tamilCopy.js';

/**
 * Neat, grid-aligned Matrix digital rain using strictly Tamil Unicode grapheme clusters.
 * Harmonized with the website's Dark Forest (#070D09 / #14231B), Moss/Emerald (#718A5D / #4FAF75),
 * Warm Ivory (#FAF6EC), and Antique Gold (#AA8950) palette.
 * Uses Intl.Segmenter + centered column coordinates so wide Tamil vowel glyphs stay laser-aligned.
 */
export function TamilAsciiRain({
  corpus = TAMIL_RAIN_CORPUS,
  className = '',
  columnWidth = 24,
  fadeEdges = true,
}) {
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
    let colCount = 0;
    const rowStep = 21;

    function makeStream(colIndex) {
      const totalRows = Math.max(12, Math.ceil(height / rowStep) + 12);
      const speedPattern = [1.45, 1.85, 1.6, 2.1, 1.7];
      return {
        colIndex,
        y: ((colIndex * 47 + 19) % totalRows) * rowStep - 90,
        speed: speedPattern[colIndex % speedPattern.length],
        trailLength: 10 + ((colIndex * 3) % 7),
        glyphOffset: (colIndex * 7) % glyphs.length,
        hasGoldCrest: colIndex % 7 === 3,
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

      colCount = Math.max(8, Math.floor(width / columnWidth));
      drops = Array.from({ length: colCount }, (_, col) => makeStream(col));
    }

    function drawStaticOrStep(animate) {
      // Deep night-forest obsidian canvas aligned with Dark Forest (#14231B)
      ctx.fillStyle = '#070D09';
      ctx.fillRect(0, 0, width, height);

      // Subtle vertical column grid lines for neat archival alignment
      const horizontalPad = Math.max(0, (width - colCount * columnWidth) / 2);
      ctx.strokeStyle = 'rgba(113, 138, 93, 0.055)';
      ctx.lineWidth = 1;
      for (let c = 0; c <= colCount; c += 1) {
        const lineX = Math.round(horizontalPad + c * columnWidth) + 0.5;
        ctx.beginPath();
        ctx.moveTo(lineX, 0);
        ctx.lineTo(lineX, height);
        ctx.stroke();
      }

      ctx.font = '600 13px "Noto Sans Tamil", "Latha", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let idx = 0; idx < drops.length; idx += 1) {
        const drop = drops[idx];
        const centerX = horizontalPad + drop.colIndex * columnWidth + columnWidth / 2;
        const headRow = Math.floor(drop.y / rowStep);

        for (let step = 0; step < drop.trailLength; step += 1) {
          const rowIndex = headRow - step;
          const charY = rowIndex * rowStep + rowStep / 2;
          if (charY < -rowStep || charY > height + rowStep) continue;

          const glyphIndex =
            (drop.glyphOffset + ((rowIndex % glyphs.length) + glyphs.length)) % glyphs.length;
          const fade = 1 - step / drop.trailLength;

          if (step === 0) {
            ctx.shadowColor = drop.hasGoldCrest
              ? 'rgba(170, 137, 80, 0.55)'
              : 'rgba(126, 226, 159, 0.55)';
            ctx.shadowBlur = 7;
            ctx.fillStyle = drop.hasGoldCrest ? '#F4D898' : '#FAF6EC';
          } else if (step <= 2) {
            ctx.shadowColor = 'rgba(79, 175, 117, 0.32)';
            ctx.shadowBlur = 3;
            ctx.fillStyle = drop.hasGoldCrest ? '#C8A564' : '#85DFAA';
          } else {
            ctx.shadowBlur = 0;
            const red = Math.round(41 + fade * 48);
            const green = Math.round(76 + fade * 102);
            const blue = Math.round(54 + fade * 52);
            const alpha = Math.max(0.14, fade * 0.85).toFixed(2);
            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
          }

          ctx.fillText(glyphs[glyphIndex], centerX, charY);
        }

        ctx.shadowBlur = 0;

        if (animate) {
          drop.y += drop.speed;
          if (drop.y - drop.trailLength * rowStep > height + rowStep) {
            drop.y = -rowStep;
            drop.glyphOffset = (drop.glyphOffset + 3) % glyphs.length;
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
          if (now - lastFrame >= 45) {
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
      className={`pointer-events-none relative overflow-hidden bg-[#070D09] select-none ${className}`}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
      {fadeEdges && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#14231B]/90 via-transparent to-[#14231B]/95" />
      )}
      {reducedMotion && (
        <span className="sr-only">Reduced motion active: static Tamil glyph matrix</span>
      )}
    </div>
  );
}
