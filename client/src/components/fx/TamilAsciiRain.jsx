import { useEffect, useMemo, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { segmentTamilGraphemes, TAMIL_RAIN_CORPUS } from '../../theme/tamilCopy.js';

/**
 * Deterministic 32-bit integer hash so streams have organic, non-periodic spacing
 * without ugly diagonal modular waves or grouped staircases.
 */
function hash32(seed) {
  let x = (seed ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

function rand01(seed) {
  return hash32(seed) / 4294967296;
}

/**
 * Authentic multi-depth Matrix digital rain rendered strictly with Tamil Unicode grapheme clusters.
 * Features:
 * - Pure pitch-black obsidian backdrop (#030805) for maximum glyph crispness & phosphor contrast.
 * - Independent dual-depth streams (distant emerald mist + luminous razor-sharp foreground drops).
 * - Smooth delta-time (60fps+) kinematics with per-cell glyph mutation flicker.
 * - Crisp incandescent ivory heads, electric mint necks, and exponential phosphor decay tails.
 * - Intl.Segmenter cluster integrity + full prefers-reduced-motion accessibility.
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
    let colCount = 0;
    let rowCount = 0;
    let streams = [];
    let cellGrid = [];
    let rngCounter = 1;

    const rowStep = 22;

    function nextRand() {
      rngCounter += 1;
      return rand01(rngCounter * 2654435761 + streams.length * 101);
    }

    function randomGlyphIndex(salt = 0) {
      return (
        Math.floor((Math.random() + rand01(salt + rngCounter)) * 0.5 * glyphs.length) %
        glyphs.length
      );
    }

    function spawnStream(colIndex, depth, stagger = false) {
      const r1 = nextRand();
      const r2 = nextRand();
      const r3 = nextRand();

      // Foreground falls faster & shines bright; background layer drifts slowly for 3D depth.
      const speedRowsPerSec = depth === 1 ? 5.2 + r1 * 5.8 : 2.3 + r1 * 2.8;
      const trailLength = depth === 1 ? Math.floor(11 + r2 * 13) : Math.floor(9 + r2 * 11);

      const initialRow = stagger
        ? r3 * (rowCount + trailLength) - trailLength * 0.25
        : -2 - r3 * (trailLength * 0.8 + 8);

      return {
        colIndex,
        depth,
        headRowFloat: initialRow,
        lastHeadRow: Math.floor(initialRow),
        speedRowsPerSec,
        trailLength,
        accentGold: depth === 1 && colIndex % 9 === 4 && r2 > 0.45,
      };
    }

    function setupCanvas() {
      const targetEl = canvas.parentElement || canvas;
      const rect = targetEl.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width || targetEl.clientWidth || 320);
      height = Math.max(1, rect.height || targetEl.clientHeight || 160);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      colCount = Math.max(10, Math.floor(width / columnWidth));
      rowCount = Math.max(8, Math.ceil(height / rowStep));

      // Per-(col, row) live glyph table so trails flicker realistically like real Matrix code.
      cellGrid = Array.from({ length: colCount }, (_, col) =>
        Array.from(
          { length: rowCount + 4 },
          (__, row) => hash32((col * 73856093) ^ (row * 19349663)) % glyphs.length
        )
      );

      streams = [];
      for (let col = 0; col < colCount; col += 1) {
        // Distant background parallax stream in almost every column
        if (rand01(col * 17 + 3) > 0.14) {
          streams.push(spawnStream(col, 0, true));
        }
        // Bright crisp foreground primary stream
        streams.push(spawnStream(col, 1, true));
        // Secondary staggered foreground pulse on denser columns for continuous natural flow
        if (rand01(col * 31 + 11) > 0.58) {
          const second = spawnStream(col, 1, true);
          second.headRowFloat -= Math.max(12, Math.floor(rowCount * 0.55));
          second.lastHeadRow = Math.floor(second.headRowFloat);
          streams.push(second);
        }
      }
    }

    function advancePhysics(dtSeconds, allowFlicker) {
      for (let i = 0; i < streams.length; i += 1) {
        const s = streams[i];
        s.headRowFloat += s.speedRowsPerSec * dtSeconds;
        const currentHeadRow = Math.floor(s.headRowFloat);

        // Stamp crisp new Tamil glyph when the rain head crosses into a new row
        if (currentHeadRow !== s.lastHeadRow) {
          for (let r = s.lastHeadRow + 1; r <= currentHeadRow; r += 1) {
            if (r >= 0 && r < rowCount + 4) {
              cellGrid[s.colIndex][r] = Math.floor(Math.random() * glyphs.length);
            }
          }
          s.lastHeadRow = currentHeadRow;
        }

        // Occasional authentic digital character mutation along active streams
        if (allowFlicker && s.depth === 1 && Math.random() < 0.24) {
          const stepOffset = Math.floor(Math.random() * Math.max(1, s.trailLength - 2)) + 1;
          const targetRow = currentHeadRow - stepOffset;
          if (targetRow >= 0 && targetRow < rowCount + 4) {
            cellGrid[s.colIndex][targetRow] = randomGlyphIndex(targetRow + s.colIndex);
          }
        }

        // Respawn cleanly once the entire luminous tail exits the bottom edge
        if (currentHeadRow - s.trailLength > rowCount + 2) {
          streams[i] = spawnStream(s.colIndex, s.depth, false);
        }
      }
    }

    function renderFrame() {
      // Pure obsidian pitch black for razor-sharp Matrix phosphor readability
      ctx.fillStyle = '#030805';
      ctx.fillRect(0, 0, width, height);

      const horizontalPad = Math.max(0, (width - colCount * columnWidth) / 2);
      const smoothstep = (t) => t * t * (3 - 2 * t);
      const rampSpan = Math.max(48, Math.min(168, height * 0.32));
      const edgeStart = Math.min(20, height * 0.05);
      const edgeAlpha = (y) => {
        const topT = Math.min(1, Math.max(0, (y - edgeStart) / rampSpan));
        const botT = Math.min(1, Math.max(0, (height - edgeStart - y) / rampSpan));
        return smoothstep(topT) * smoothstep(botT);
      };

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Pass 1: Distant subtle emerald depth streams (background layer)
      ctx.font = '500 13px "Noto Sans Tamil", "Nirmala UI", "Latha", sans-serif';
      ctx.shadowBlur = 0;
      for (let i = 0; i < streams.length; i += 1) {
        const s = streams[i];
        if (s.depth !== 0) continue;

        const centerX = Math.round(horizontalPad + s.colIndex * columnWidth + columnWidth / 2);
        const headRow = Math.floor(s.headRowFloat);

        for (let step = 0; step < s.trailLength; step += 1) {
          const row = headRow - step;
          if (row < -1 || row > rowCount + 1) continue;

          const charY = Math.round(row * rowStep + rowStep / 2);
          const verticalMask = edgeAlpha(charY);
          if (verticalMask <= 0.01) continue;

          const fade = Math.max(0, 1 - step / s.trailLength);
          const safeRow = ((row % (rowCount + 4)) + (rowCount + 4)) % (rowCount + 4);
          const glyph = glyphs[cellGrid[s.colIndex][safeRow]];

          ctx.globalAlpha = verticalMask;
          if (step === 0) {
            ctx.fillStyle = 'rgba(104, 219, 152, 0.56)';
          } else {
            const alpha = (0.06 + Math.pow(fade, 1.45) * 0.28).toFixed(2);
            ctx.fillStyle = `rgba(34, 148, 84, ${alpha})`;
          }
          ctx.fillText(glyph, centerX, charY);
        }
      }

      // Pass 2: Luminous razor-sharp foreground Matrix streams
      ctx.font = '600 16px "Noto Sans Tamil", "Nirmala UI", "Latha", sans-serif';
      for (let i = 0; i < streams.length; i += 1) {
        const s = streams[i];
        if (s.depth !== 1) continue;

        const centerX = Math.round(horizontalPad + s.colIndex * columnWidth + columnWidth / 2);
        const headRow = Math.floor(s.headRowFloat);

        for (let step = 0; step < s.trailLength; step += 1) {
          const row = headRow - step;
          if (row < -1 || row > rowCount + 1) continue;

          const charY = Math.round(row * rowStep + rowStep / 2);
          const verticalMask = edgeAlpha(charY);
          if (verticalMask <= 0.01) continue;

          const fade = Math.max(0, 1 - step / s.trailLength);
          const safeRow = ((row % (rowCount + 4)) + (rowCount + 4)) % (rowCount + 4);
          const glyph = glyphs[cellGrid[s.colIndex][safeRow]];

          ctx.globalAlpha = verticalMask;
          if (step === 0) {
            ctx.shadowColor = s.accentGold
              ? 'rgba(244, 212, 142, 0.92)'
              : 'rgba(110, 255, 168, 0.9)';
            ctx.shadowBlur = 9;
            ctx.fillStyle = s.accentGold ? '#FFF4D4' : '#FFFFFF';
          } else if (step === 1) {
            ctx.shadowColor = s.accentGold
              ? 'rgba(218, 174, 96, 0.55)'
              : 'rgba(72, 240, 138, 0.58)';
            ctx.shadowBlur = 4;
            ctx.fillStyle = s.accentGold ? '#F2CE7E' : '#8CFFB8';
          } else if (step <= 3) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = s.accentGold ? '#CCA052' : '#45E583';
          } else {
            ctx.shadowBlur = 0;
            const curve = Math.pow(fade, 1.35);
            if (s.accentGold) {
              const alpha = Math.max(0.14, curve * 0.85).toFixed(2);
              ctx.fillStyle = `rgba(176, 136, 68, ${alpha})`;
            } else {
              const g = Math.round(88 + curve * 138);
              const b = Math.round(48 + curve * 74);
              const r = Math.round(14 + curve * 36);
              const alpha = Math.max(0.12, curve * 0.92).toFixed(2);
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            }
          }

          ctx.fillText(glyph, centerX, charY);
        }

        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    }

    setupCanvas();
    // Advance slightly so static/initial frame has crisp full distribution
    advancePhysics(0.1, false);
    renderFrame();

    const onResize = () => {
      setupCanvas();
      advancePhysics(0.05, false);
      renderFrame();
    };
    window.addEventListener('resize', onResize);

    const hostEl = canvas.parentElement;
    let resizeObserver = null;
    if (hostEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        const nextRect = hostEl.getBoundingClientRect();
        if (Math.abs(nextRect.width - width) > 2 || Math.abs(nextRect.height - height) > 2) {
          onResize();
        }
      });
      resizeObserver.observe(hostEl);
    }

    if (!reducedMotion) {
      let lastTime = 0;
      let flickerAccumulator = 0;
      let paused = document.hidden;

      const tick = (now) => {
        if (paused) return;
        if (!lastTime) lastTime = now;
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
        lastTime = now;

        flickerAccumulator += dt;
        const allowFlicker = flickerAccumulator >= 0.085;
        if (allowFlicker) flickerAccumulator = 0;

        advancePhysics(dt, allowFlicker);
        renderFrame();
        animationId = window.requestAnimationFrame(tick);
      };

      const onVisibilityChange = () => {
        paused = document.hidden;
        if (!paused) {
          lastTime = 0;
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
        resizeObserver?.disconnect();
        if (animationId) window.cancelAnimationFrame(animationId);
      };
    }

    return () => {
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, [columnWidth, glyphs, reducedMotion]);

  const hasExplicitPosition = /\b(absolute|fixed|sticky|relative)\b/.test(className);

  return (
    <div
      aria-hidden="true"
      data-testid="tamil-ascii-rain"
      data-reduced-motion={String(reducedMotion)}
      data-glyph-count={glyphs.length}
      className={`pointer-events-none ${hasExplicitPosition ? '' : 'relative h-full w-full'} overflow-hidden bg-[#030805] select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {fadeEdges && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030805] via-[#030805]/65 to-transparent sm:h-36" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#030805] via-[#030805]/65 to-transparent sm:h-36" />
        </>
      )}
      {reducedMotion && (
        <span className="sr-only">Reduced motion active: static Tamil glyph matrix</span>
      )}
    </div>
  );
}
