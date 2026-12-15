import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { SHRINE_INTRO_CONFIG, ToriiIntroContext } from './toriiIntroContext.js';
import {
  MirroredHorizonCurves,
  MonumentalToriiTemple,
  ShrineMaidenHero,
} from './ToriiShrineArtwork.jsx';

const INTRO_SESSION_KEY = 'gip_torii_intro_done';

function shouldShowInitialIntro() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.MODE === 'test') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '1') return true;
    if (window.location.pathname !== '/') return false;
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixRgb(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

/**
 * Generates an organic weathered sumi-e paper distress texture echoing the crimson/cobalt
 * textured left and right panels of e:\Downloads\intro.mp4.
 */
function buildOrganicGrungeTexture() {
  if (typeof document === 'undefined') return null;
  const w = 480;
  const h = 270;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx || typeof octx.createImageData !== 'function') return null;

  const img = octx.createImageData(w, h);
  const data = img.data;

  let s = 9187;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const speck = rand();
      data[idx] = 4;
      data[idx + 1] = 2;
      data[idx + 2] = 4;
      data[idx + 3] = speck > 0.65 ? Math.round((speck - 0.65) * 290) : 0;
    }
  }
  octx.putImageData(img, 0, 0);

  // Horizontal weathered ink scrapes & dense charcoal borders
  for (let i = 0; i < 780; i += 1) {
    const isLeft = rand() < 0.5;
    const x = isLeft ? rand() * (w * 0.42) : w * (0.58 + rand() * 0.42);
    const y = rand() * h;
    const bw = 8 + rand() * 54;
    const bh = 0.9 + rand() * 2.8;
    octx.fillStyle = `rgba(2, 1, 3, ${(0.18 + rand() * 0.48).toFixed(2)})`;
    octx.fillRect(x - bw / 2, y, bw, bh);
  }

  for (let i = 0; i < 68; i += 1) {
    const cx = rand() < 0.5 ? rand() * w * 0.36 : w * (0.64 + rand() * 0.36);
    const cy = rand() * h;
    const r = 20 + rand() * 68;
    const g = octx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, `rgba(2, 1, 3, ${(0.34 + rand() * 0.44).toFixed(2)})`);
    g.addColorStop(1, 'rgba(2, 1, 3, 0)');
    octx.fillStyle = g;
    octx.beginPath();
    octx.arc(cx, cy, r, 0, Math.PI * 2);
    octx.fill();
  }

  return off;
}

function buildInkStreakTexture() {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = 256;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx || typeof octx.createRadialGradient !== 'function') return null;

  let s = 31337;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // High-contrast woodblock ink fibers & glowing wind highlight streaks for visible flowing motion
  for (let i = 0; i < 480; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const bw = 24 + rand() * 110;
    const bh = 1.0 + rand() * 2.6;
    const isLight = i % 5 === 0;
    octx.fillStyle = isLight
      ? `rgba(250, 246, 236, ${(0.08 + rand() * 0.14).toFixed(2)})`
      : `rgba(2, 1, 3, ${(0.22 + rand() * 0.42).toFixed(2)})`;
    octx.fillRect(x, y, bw, bh);
    if (x + bw > w) {
      octx.fillRect(x - w, y, bw, bh);
    }
  }

  for (let i = 0; i < 42; i += 1) {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = 28 + rand() * 68;
    const alphaCenter = (0.28 + rand() * 0.34).toFixed(2);
    for (const offsetX of [-w, 0, w]) {
      const rx = cx + offsetX;
      if (rx + r < 0 || rx - r > w) continue;
      const g = octx.createRadialGradient(rx, cy, 2, rx, cy, r);
      g.addColorStop(0, `rgba(2, 1, 4, ${alphaCenter})`);
      g.addColorStop(1, 'rgba(2, 1, 4, 0)');
      octx.fillStyle = g;
      octx.beginPath();
      octx.arc(rx, cy, r, 0, Math.PI * 2);
      octx.fill();
    }
  }

  return off;
}

/**
 * Draws the animated, breathing Western Ghats & temple courtyard ridge across the horizon,
 * flowing smoothly with traveling sine ripples and fading cleanly so the Act 3 Pink Moon shines through.
 */
function drawAnimatedHorizonHills(ctx, width, horizonY, sec, hillColor, mirrorAlpha, zoomOut) {
  const ampScale = lerp(1.0, 0.42, zoomOut);
  const steps = 72;

  const ridgeOffset = (nx) => {
    const distCenter = Math.abs(nx - 0.5) * 2;
    const hillEnvelope =
      12 + Math.sin(distCenter * Math.PI * 1.45) * 34 + Math.cos(nx * Math.PI * 5) * 14;
    const waveMotion = Math.sin(nx * 10 - sec * 1.7) * 9 + Math.cos(nx * 16 + sec * 2.3) * 5;
    return (hillEnvelope + waveMotion) * ampScale * (0.28 + 0.72 * Math.min(1, distCenter * 1.55));
  };

  ctx.save();
  // Upper dark ridge silhouette overlapping horizon by 2px so subpixel seam never shows
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 2);
  for (let i = 0; i <= steps; i += 1) {
    const nx = i / steps;
    ctx.lineTo(nx * width, horizonY - ridgeOffset(nx));
  }
  ctx.lineTo(width, horizonY + 2);
  ctx.closePath();
  ctx.fillStyle = `rgba(${hillColor.join(',')}, 0.96)`;
  ctx.fill();

  // Soft mirrored reflection into the lake below (gentle in Act 3 so pink water stays vibrant)
  if (mirrorAlpha > 0.02) {
    const refGrad = ctx.createLinearGradient(0, horizonY, 0, horizonY + 88 * ampScale);
    refGrad.addColorStop(0, `rgba(${hillColor.join(',')}, ${(0.86 * mirrorAlpha).toFixed(2)})`);
    refGrad.addColorStop(1, `rgba(${hillColor.join(',')}, 0)`);
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let i = 0; i <= steps; i += 1) {
      const nx = i / steps;
      const ripple = Math.sin(nx * 24 + sec * 3.1) * 4 * ampScale;
      ctx.lineTo(nx * width, horizonY + ridgeOffset(nx) * 0.85 + ripple);
    }
    ctx.lineTo(width, horizonY);
    ctx.closePath();
    ctx.fillStyle = refGrad;
    ctx.fill();
  }
  ctx.restore();
}

function buildAtmosphericMotes(count = 72) {
  let seed = 7919;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: count }, (_, idx) => ({
    x: rand(),
    y: rand(),
    side: idx % 2 === 0 ? -1 : 1,
    size: 1.6 + rand() * 3.2,
    speedY: 0.065 + rand() * 0.13,
    swayAmp: 0.018 + rand() * 0.034,
    swayFreq: 0.9 + rand() * 1.5,
    phase: rand() * Math.PI * 2,
    alpha: 0.38 + rand() * 0.56,
  }));
}

function buildDriftSmokePuffs(count = 14) {
  let seed = 104729;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: count }, (_, idx) => ({
    xBias: idx % 2 === 0 ? 0.05 + rand() * 0.34 : 0.61 + rand() * 0.34,
    yBias: 0.08 + rand() * 0.84,
    radiusFactor: 0.16 + rand() * 0.16,
    speedX: (rand() - 0.5) * 0.045,
    speedY: -0.02 - rand() * 0.035,
    phase: rand() * Math.PI * 2,
    intensity: 0.16 + rand() * 0.22,
  }));
}

function drawRainAndMotesParticles(count = 175) {
  let seed = 4209;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    len: 34 + rand() * 82,
    speed: 0.8 + rand() * 0.96,
    alpha: 0.16 + rand() * 0.36,
    width: 0.7 + rand() * 1.15,
  }));
}

function drawMistyWaterClouds(ctx, width, horizonY, height, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, width, height - horizonY);
  ctx.clip();

  // Soft swirling dark silver mist puffs etched along outer lake flanks (matching 00:12)
  for (let i = 0; i < 16; i += 1) {
    const isLeft = i % 2 === 0;
    const band = Math.floor(i / 2);
    const rx = isLeft ? width * (0.04 + band * 0.045) : width * (0.96 - band * 0.045);
    const ry = horizonY + 26 + ((band * 39) % Math.max(80, height - horizonY - 40));
    const r = 36 + (band % 4) * 18;

    const swell = ctx.createRadialGradient(rx, ry, r * 0.15, rx, ry, r);
    swell.addColorStop(0, `rgba(113, 138, 93, ${(alpha * 0.2).toFixed(3)})`);
    swell.addColorStop(0.55, `rgba(170, 137, 80, ${(alpha * 0.12).toFixed(3)})`);
    swell.addColorStop(1, 'rgba(241, 232, 210, 0)');
    ctx.fillStyle = swell;
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Luminous radiant parchment mist along horizon midline
  const haze = ctx.createLinearGradient(0, horizonY, 0, height);
  haze.addColorStop(0, `rgba(250, 246, 236, ${(alpha * 0.56).toFixed(2)})`);
  haze.addColorStop(0.65, `rgba(241, 232, 210, ${(alpha * 0.2).toFixed(2)})`);
  haze.addColorStop(1, `rgba(250, 246, 236, ${(alpha * 0.44).toFixed(2)})`);
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  ctx.restore();
}

/**
 * Calligraphic 5-score silk ribbon curling up out of the maiden's flute & crown,
 * transitioning smoothly from a wide oval loop (00:00-00:06) to an upward-left sweep (00:08).
 */
function drawTrebleSilkRibbon(ctx, cx, horizonY, shrineScale, p, sec, alpha) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const startX = cx + 2 * shrineScale;
  const startY = horizonY - 116 * shrineScale;
  const topY = -28;
  const spanY = Math.max(150, startY - topY);
  const sweepLeftBias = smoothstep(0.45, 0.78, p) * 120 * shrineScale;

  const samplePoint = (u) => {
    const sCurve = Math.sin(u * Math.PI * 1.15 - sec * 0.8) * 72 * shrineScale;
    const loopCenter = lerp(0.48, 0.62, clamp01(p * 1.4));
    const upperLoop =
      Math.exp(-Math.pow((u - loopCenter) / 0.21, 2)) *
      Math.cos((u - loopCenter) * Math.PI * 4.0) *
      108 *
      shrineScale;
    const x = startX + sCurve - upperLoop - sweepLeftBias * Math.pow(u, 1.3);
    const yLoop =
      Math.exp(-Math.pow((u - loopCenter) / 0.18, 2)) *
      Math.sin((u - loopCenter) * Math.PI * 3.5) *
      44 *
      shrineScale;
    const y = startY - u * spanY + yLoop + Math.sin(sec * 1.2 + u * 2) * 5 * shrineScale;
    return [x, y];
  };

  const steps = 92;
  const pts = [];
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const [px, py] = samplePoint(u);
    pts.push([px, py, u]);
  }

  const offsets = [-6.5, -3.2, 0, 3.2, 6.5];
  for (let l = 0; l < offsets.length; l += 1) {
    const baseOffset = offsets[l];
    ctx.beginPath();
    for (let s = 0; s < pts.length; s += 1) {
      const [px, py, u] = pts[s];
      const next = pts[Math.min(s + 1, pts.length - 1)];
      const prev = pts[Math.max(s - 1, 0)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const mag = Math.hypot(dx, dy) || 1;
      const nx = -dy / mag;
      const ny = dx / mag;

      const widthEnv = lerp(0.22, 1.15, smoothstep(0.0, 0.25, u));
      const rx = px + nx * baseOffset * widthEnv * shrineScale;
      const ry = py + ny * baseOffset * widthEnv * shrineScale;
      if (s === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }

    const isCenter = l === 2;
    ctx.strokeStyle = isCenter
      ? `rgba(250, 246, 236, ${(alpha * 0.96).toFixed(2)})`
      : `rgba(218, 186, 128, ${(alpha * (Math.abs(baseOffset) > 4 ? 0.44 : 0.72)).toFixed(2)})`;
    ctx.lineWidth = isCenter ? 2.1 : 1.1;
    ctx.shadowColor = '#AA8950';
    ctx.shadowBlur = isCenter ? 14 : 7;
    ctx.stroke();
  }

  ctx.restore();
}

function drawClickRipples(ctx, stateRef, now) {
  if (stateRef.current.ripples.length === 0) return;
  const nextRipples = [];
  for (const r of stateRef.current.ripples) {
    const age = Math.max(0, (now - r.t0) / 760);
    if (age >= 1) continue;
    nextRipples.push(r);
    const radius = Math.max(1, 14 + age * 165);
    const alpha = (1 - age) * 0.78;

    ctx.save();
    ctx.strokeStyle = `rgba(170, 137, 80, ${alpha.toFixed(2)})`;
    ctx.lineWidth = Math.max(0.5, 2.5 * (1 - age));
    ctx.beginPath();
    ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(233, 166, 183, ${(alpha * 0.85).toFixed(2)})`;
    ctx.lineWidth = Math.max(0.5, 1.6 * (1 - age));
    ctx.beginPath();
    ctx.arc(r.x, r.y, Math.max(1, radius * 0.68), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  stateRef.current.ripples = nextRipples;
}

/**
 * 60/120fps GPU-driven silent replica of e:\Downloads\intro.mp4.
 * Exact story word cadence, weathered crimson/cobalt walls, luminous sakura lake,
 * twin crimson beams shooting upward, and clean white-out reveal into the main app.
 */
export function ToriiShrineIntroProvider({ children }) {
  const reducedMotion = usePrefersReducedMotion();
  const [isOpen, setIsOpen] = useState(shouldShowInitialIntro);
  const [runId, setRunId] = useState(0);
  const [appLoaded, setAppLoaded] = useState(false);
  const [actNumber, setActNumber] = useState(1);
  const [closingFlash, setClosingFlash] = useState(false);

  const canvasRef = useRef(null);
  const horizonSvgRef = useRef(null);
  const shrineStageRef = useRef(null);
  const gridOverlayRef = useRef(null);
  const leftTextRef = useRef(null);
  const rightTextRef = useRef(null);
  const climaxTextRef = useRef(null);
  const progressBarRef = useRef(null);
  const progressLabelRef = useRef(null);
  const appLoadedRef = useRef(appLoaded);

  useEffect(() => {
    appLoadedRef.current = appLoaded;
  }, [appLoaded]);

  const stateRef = useRef({
    startTime: 0,
    boostOffsetMs: 0,
    ripples: [],
    lastAct: 1,
    dismissed: false,
  });

  const markSessionDone = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage failures
    }
  }, []);

  const dismissIntro = useCallback(() => {
    if (stateRef.current.dismissed) return;
    stateRef.current.dismissed = true;
    markSessionDone();
    setClosingFlash(true);

    window.setTimeout(() => {
      setIsOpen(false);
      setClosingFlash(false);
    }, 480);
  }, [markSessionDone]);

  const replayIntro = useCallback(() => {
    stateRef.current = {
      startTime: performance.now(),
      boostOffsetMs: 0,
      ripples: [],
      lastAct: 1,
      dismissed: false,
    };
    setActNumber(1);
    setClosingFlash(false);
    setRunId((n) => n + 1);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;

    const markReady = () => {
      if (active) setAppLoaded(true);
    };

    const waitFonts = document.fonts?.ready
      ? Promise.race([
          document.fonts.ready.catch(() => {}),
          new Promise((resolve) => window.setTimeout(resolve, 900)),
        ])
      : Promise.resolve();

    const waitWindowLoad =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => {
            const handler = () => {
              window.removeEventListener('load', handler);
              resolve();
            };
            window.addEventListener('load', handler, { once: true });
            window.setTimeout(resolve, 900);
          });

    Promise.all([waitFonts, waitWindowLoad]).then(markReady);
    const safetyTimer = window.setTimeout(markReady, 1000);

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
    };
  }, [isOpen, runId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dismissIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, dismissIntro]);

  useEffect(() => {
    if (!isOpen || !reducedMotion) return undefined;
    if (!appLoaded) return undefined;
    const timer = window.setTimeout(() => dismissIntro(), 900);
    return () => window.clearTimeout(timer);
  }, [isOpen, reducedMotion, appLoaded, dismissIntro]);

  // GPU-driven 60/120fps Loop
  useEffect(() => {
    if (!isOpen || reducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (
      !ctx ||
      typeof ctx.createLinearGradient !== 'function' ||
      typeof ctx.createRadialGradient !== 'function'
    ) {
      return undefined;
    }

    const { palette, text, durationMs } = SHRINE_INTRO_CONFIG;
    const grungeTex = buildOrganicGrungeTexture();
    const inkStreakTex = buildInkStreakTexture();
    const emberMotes = buildAtmosphericMotes(72);
    const smokePuffs = buildDriftSmokePuffs(14);
    const rainDrops = drawRainAndMotesParticles(175);

    stateRef.current.startTime = performance.now();
    stateRef.current.lastAct = 1;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    const drawFrame = (now) => {
      const elapsed = now - stateRef.current.startTime + stateRef.current.boostOffsetMs;
      let p = elapsed / durationMs;

      if (!appLoadedRef.current && p > 0.78) {
        p = 0.78 + Math.sin(now * 0.003) * 0.008;
      }
      p = clamp01(p);

      const nextAct = p < 0.28 ? 1 : p < 0.56 ? 2 : p < 0.8 ? 3 : 4;
      if (nextAct !== stateRef.current.lastAct) {
        stateRef.current.lastAct = nextAct;
        setActNumber(nextAct);
      }

      const cx = width * 0.5;
      const horizonY = height * 0.5;
      const sec = now * 0.001;

      const toBlue = smoothstep(0.24, 0.34, p);
      const toPinkStorm = smoothstep(0.5, 0.6, p);
      const toMonoClimax = smoothstep(0.79, 0.86, p);
      const cameraZoomOut = smoothstep(0.8, 0.94, p);
      const shrineScale = lerp(0.95, 0.34, cameraZoomOut);
      const act12Weight = 1 - toPinkStorm;

      // 1. Saturated 4-Act Palette Progression (Website Vermilion -> Emerald Forest -> Midnight + Pink Lake -> Silver Slate + Parchment)
      const vermilionPulse = 0.5 + 0.5 * Math.sin(sec * 2.4);
      const forestSurge = 0.5 + 0.5 * Math.sin(sec * 2.8 + 1.2);
      const liveAct1Vermilion = [
        Math.min(255, Math.round(palette.act1Crimson[0] + vermilionPulse * 28)),
        Math.round(palette.act1Crimson[1] + vermilionPulse * 14),
        Math.round(palette.act1Crimson[2] + vermilionPulse * 10),
      ];
      const liveAct2Forest = [
        Math.round(palette.act2Sapphire[0] + forestSurge * 12),
        Math.round(palette.act2Sapphire[1] + forestSurge * 26),
        Math.round(palette.act2Sapphire[2] + forestSurge * 18),
      ];

      let skyColor = mixRgb(liveAct1Vermilion, liveAct2Forest, toBlue);
      skyColor = mixRgb(skyColor, palette.act3IndigoSky, toPinkStorm);
      skyColor = mixRgb(skyColor, palette.act4MonoSky, toMonoClimax);

      ctx.fillStyle = `rgb(${skyColor.join(',')})`;
      ctx.fillRect(0, 0, width, horizonY + 1);

      // Dynamic luminous aura billows drifting noticeably across Vermilion & Forest walls (Acts 1 & 2)
      if (act12Weight > 0.02) {
        const auroraColor = mixRgb([238, 106, 68], [113, 186, 134], toBlue);
        const emberColor = mixRgb([250, 214, 148], [244, 200, 210], toBlue);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < smokePuffs.length; i += 1) {
          const puff = smokePuffs[i];
          const px =
            ((puff.xBias + Math.sin(sec * 0.75 + puff.phase) * 0.14 + sec * puff.speedX * 1.9 + 4) %
              1) *
            width;
          const py = ((puff.yBias + sec * puff.speedY * 2.2 + 4) % 1) * height;
          const pr = Math.max(width, height) * puff.radiusFactor * 1.15;
          const pulseScale = 0.85 + 0.28 * Math.sin(sec * 1.9 + puff.phase);
          const puffGrad = ctx.createRadialGradient(px, py, 4, px, py, pr * pulseScale);
          puffGrad.addColorStop(
            0,
            `rgba(${auroraColor.join(',')}, ${(Math.min(0.45, puff.intensity * 1.6) * act12Weight).toFixed(3)})`
          );
          puffGrad.addColorStop(1, `rgba(${auroraColor.join(',')}, 0)`);
          ctx.fillStyle = puffGrad;
          ctx.beginPath();
          ctx.arc(px, py, pr * pulseScale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Sweep of moss-gold forest energy traveling across Vermilion -> Deep Forest transition
        if (toBlue > 0.05 && toBlue < 0.96) {
          const waveX = lerp(-width * 0.2, width * 1.2, (p - 0.22) / 0.16);
          const sweepGrad = ctx.createRadialGradient(
            waveX,
            horizonY,
            20,
            waveX,
            horizonY,
            width * 0.55
          );
          sweepGrad.addColorStop(0, 'rgba(170, 137, 80, 0.52)');
          sweepGrad.addColorStop(0.5, 'rgba(113, 138, 93, 0.28)');
          sweepGrad.addColorStop(1, 'rgba(32, 59, 43, 0)');
          ctx.fillStyle = sweepGrad;
          ctx.fillRect(0, 0, width, height);
        }

        // Rotating / breathing volumetric sanctuary light rays behind Torii (Acts 1 & 2)
        for (let ray = 0; ray < 6; ray += 1) {
          const rayAngle = -0.55 + ray * 0.22 + Math.sin(sec * 0.65 + ray * 1.3) * 0.07;
          const rayLen = Math.max(width, height) * 0.92;
          const rayWidth = 0.065 + 0.025 * Math.sin(sec * 1.4 + ray);
          const rayAlpha = (0.08 + 0.05 * Math.sin(sec * 1.9 + ray * 1.1)) * act12Weight;
          const tipX = cx + Math.sin(rayAngle) * rayLen;
          const tipY = horizonY - Math.cos(rayAngle) * rayLen;
          const rayGrad = ctx.createLinearGradient(cx, horizonY, tipX, tipY);
          rayGrad.addColorStop(0, `rgba(${auroraColor.join(',')}, ${rayAlpha.toFixed(3)})`);
          rayGrad.addColorStop(1, `rgba(${auroraColor.join(',')}, 0)`);
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(cx, horizonY);
          ctx.lineTo(
            cx + Math.sin(rayAngle - rayWidth) * rayLen,
            horizonY - Math.cos(rayAngle - rayWidth) * rayLen
          );
          ctx.lineTo(
            cx + Math.sin(rayAngle + rayWidth) * rayLen,
            horizonY - Math.cos(rayAngle + rayWidth) * rayLen
          );
          ctx.closePath();
          ctx.fill();
        }

        // Drifting glowing embers (Vermilion act) & moss-blossom stardust motes (Deep Forest act)
        for (let i = 0; i < emberMotes.length; i += 1) {
          const mote = emberMotes[i];
          const my = ((mote.y - sec * mote.speedY + 4) % 1) * height;
          const mx =
            ((mote.x + Math.sin(sec * mote.swayFreq + mote.phase) * mote.swayAmp + 2) % 1) * width;
          const glowR = mote.size * 2.8;
          const emberGlow = ctx.createRadialGradient(mx, my, 0, mx, my, glowR);
          emberGlow.addColorStop(
            0,
            `rgba(250, 246, 236, ${(mote.alpha * act12Weight).toFixed(3)})`
          );
          emberGlow.addColorStop(
            0.35,
            `rgba(${emberColor.join(',')}, ${(mote.alpha * 0.85 * act12Weight).toFixed(3)})`
          );
          emberGlow.addColorStop(1, `rgba(${emberColor.join(',')}, 0)`);
          ctx.fillStyle = emberGlow;
          ctx.beginPath();
          ctx.arc(mx, my, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Luminous Blossom Pink -> Soft Petal lake in Act 3 -> Aged Paper / Warm Ivory in Act 4
      const lakeStart = mixRgb(
        mixRgb(liveAct1Vermilion, liveAct2Forest, toBlue),
        [233, 166, 183],
        toPinkStorm
      );
      const lakeMid = mixRgb(lakeStart, [244, 200, 210], toPinkStorm);
      const lakeCore = mixRgb(lakeMid, [250, 246, 236], toPinkStorm);

      const finalStart = mixRgb(lakeStart, palette.act4SilverLake, toMonoClimax);
      const finalMid = mixRgb(lakeMid, [241, 232, 210], toMonoClimax);
      const finalCore = mixRgb(lakeCore, [250, 246, 236], toMonoClimax);

      const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      lakeGrad.addColorStop(0, `rgb(${finalStart.join(',')})`);
      lakeGrad.addColorStop(0.55, `rgb(${finalMid.join(',')})`);
      lakeGrad.addColorStop(1, `rgb(${finalCore.join(',')})`);
      ctx.fillStyle = lakeGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Animated shimmering horizontal water caustics below horizon in Acts 1 & 2
      if (act12Weight > 0.04) {
        const shimmerRgb = mixRgb([214, 114, 82], [170, 137, 80], toBlue);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const lakeH = Math.max(100, height - horizonY);
        for (let band = 0; band < 10; band += 1) {
          const bandRatio = (band + 0.5) / 10;
          const ry = horizonY + bandRatio * lakeH + Math.sin(sec * 1.9 + band * 1.1) * 4;
          const rw = width * (0.28 + 0.14 * Math.sin(sec * 1.3 + band * 0.9));
          const rx = cx + Math.sin(sec * 0.85 + band * 1.7) * width * 0.16 - rw * 0.5;
          const bandAlpha = (0.048 + 0.04 * Math.sin(sec * 2.4 + band)) * act12Weight;
          const rGrad = ctx.createLinearGradient(rx, ry, rx + rw, ry);
          rGrad.addColorStop(0, `rgba(${shimmerRgb.join(',')}, 0)`);
          rGrad.addColorStop(0.5, `rgba(${shimmerRgb.join(',')}, ${bandAlpha.toFixed(3)})`);
          rGrad.addColorStop(1, `rgba(${shimmerRgb.join(',')}, 0)`);
          ctx.fillStyle = rGrad;
          ctx.fillRect(rx, ry, rw, 3 + bandRatio * 7);
        }
        ctx.restore();
      }

      // Subtle glowing center reflection bloom on Blossom lake
      if (toPinkStorm > 0.2 && toMonoClimax < 0.95) {
        const lakeBloom = ctx.createRadialGradient(
          cx,
          horizonY + (height - horizonY) * 0.45,
          12,
          cx,
          horizonY + (height - horizonY) * 0.45,
          width * 0.48
        );
        lakeBloom.addColorStop(
          0,
          `rgba(250, 246, 236, ${(0.88 * toPinkStorm * (1 - toMonoClimax)).toFixed(2)})`
        );
        lakeBloom.addColorStop(1, 'rgba(233, 166, 183, 0)');
        ctx.fillStyle = lakeBloom;
        ctx.fillRect(0, horizonY, width, height - horizonY);
      }

      // 2. Animated Multi-Layer Weathered Ink Walls, Drifting Woodblock Scrapes & Corridor Shadow
      const skyGrungeAlpha = 1 - smoothstep(0.55, 0.76, p);
      const lakeGrungeAlpha = 1 - smoothstep(0.46, 0.56, p);
      if (grungeTex && (skyGrungeAlpha > 0.01 || lakeGrungeAlpha > 0.01)) {
        // Gentle filmic grain drift + bold visible flowing ink streaks across sky and water
        const driftX = Math.sin(sec * 1.15) * 38;
        const driftY = Math.cos(sec * 0.85) * 14;
        const breathScale = 1.16 + Math.sin(sec * 1.1) * 0.04;
        const gxW = width * breathScale;
        const gxH = height * breathScale;
        const gxX = (width - gxW) * 0.5 + driftX;
        const gxY = (height - gxH) * 0.5 + driftY;

        // Crisp opposing horizontal wind/ink-wash flow (unmistakably active motion in background)
        const streakPanSkyX = -((sec * 135) % width);
        const streakPanLakeX = (sec * 110) % width;

        if (skyGrungeAlpha > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, width, horizonY + 1);
          ctx.clip();
          ctx.globalAlpha = skyGrungeAlpha * (0.76 + 0.1 * Math.sin(sec * 4.5));
          ctx.drawImage(grungeTex, gxX, gxY, gxW, gxH);
          if (inkStreakTex) {
            ctx.globalAlpha = skyGrungeAlpha * 0.92;
            ctx.drawImage(inkStreakTex, streakPanSkyX, 0, width, horizonY + 8);
            ctx.drawImage(inkStreakTex, streakPanSkyX + width, 0, width, horizonY + 8);
          }
          ctx.restore();
        }
        if (lakeGrungeAlpha > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, horizonY, width, height - horizonY);
          ctx.clip();
          ctx.globalAlpha = lakeGrungeAlpha * (0.76 + 0.1 * Math.cos(sec * 4.1));
          ctx.drawImage(grungeTex, gxX - driftX * 1.35, gxY + Math.sin(sec * 2.5) * 8, gxW, gxH);
          if (inkStreakTex) {
            ctx.globalAlpha = lakeGrungeAlpha * 0.88;
            ctx.drawImage(inkStreakTex, streakPanLakeX - width, horizonY, width, height - horizonY);
            ctx.drawImage(inkStreakTex, streakPanLakeX, horizonY, width, height - horizonY);
          }
          ctx.restore();
        }

        // Soft vertical sanctuary vignette (never hard dark strip) letting Gopuram tiers breathe
        const corridorAlpha = Math.max(skyGrungeAlpha, lakeGrungeAlpha);
        const centerCorridor = ctx.createLinearGradient(cx - width * 0.36, 0, cx + width * 0.36, 0);
        centerCorridor.addColorStop(0, 'rgba(20, 35, 27, 0)');
        centerCorridor.addColorStop(0.32, `rgba(20, 24, 21, ${(0.36 * corridorAlpha).toFixed(2)})`);
        centerCorridor.addColorStop(0.5, `rgba(14, 18, 15, ${(0.48 * corridorAlpha).toFixed(2)})`);
        centerCorridor.addColorStop(0.68, `rgba(20, 24, 21, ${(0.36 * corridorAlpha).toFixed(2)})`);
        centerCorridor.addColorStop(1, 'rgba(20, 35, 27, 0)');
        ctx.fillStyle = centerCorridor;
        ctx.fillRect(0, 0, width, height);
      }

      // 2.5 Animated Undulating Horizon Ridge Behind Pink Moon & Temple
      const hillColor = mixRgb([28, 12, 10], [16, 30, 22], toBlue);
      const finalHillColor = mixRgb(hillColor, [42, 46, 43], toMonoClimax);
      const hillMirrorAlpha = (1 - toPinkStorm * 0.65) * (1 - smoothstep(0.9, 0.96, p));
      drawAnimatedHorizonHills(
        ctx,
        width,
        horizonY,
        sec,
        finalHillColor,
        hillMirrorAlpha,
        cameraZoomOut
      );

      // Dark Forest top corner arches framing Act 3 sky
      if (toPinkStorm > 0.15 && toMonoClimax < 0.95) {
        const archAlpha = toPinkStorm * (1 - toMonoClimax);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, horizonY);
        ctx.clip();
        const skyArch = ctx.createRadialGradient(
          cx,
          horizonY * 0.85,
          width * 0.24,
          cx,
          horizonY * 0.85,
          width * 0.62
        );
        skyArch.addColorStop(0, 'rgba(20, 35, 27, 0)');
        skyArch.addColorStop(1, `rgba(14, 24, 18, ${(0.76 * archAlpha).toFixed(2)})`);
        ctx.fillStyle = skyArch;
        ctx.fillRect(0, 0, width, horizonY);
        ctx.restore();
      }

      // 3. Sharp Celestial Moon Disc Behind Torii
      const moonRadius = Math.max(24, Math.min(width, height) * lerp(0.24, 0.14, cameraZoomOut));
      const moonCenterY = horizonY - moonRadius * 0.1;
      const moonSharpness = smoothstep(0.32, 0.56, p);
      const moonVisible = 1 - smoothstep(0.83, 0.91, p);
      if (moonVisible > 0.01) {
        ctx.save();
        if (moonSharpness > 0.2) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, width, horizonY + 1);
          ctx.clip();
          ctx.globalAlpha = moonVisible * moonSharpness;
          const discGrad = ctx.createRadialGradient(
            cx,
            moonCenterY - moonRadius * 0.15,
            moonRadius * 0.1,
            cx,
            moonCenterY,
            moonRadius
          );
          discGrad.addColorStop(0, '#FAF6EC');
          discGrad.addColorStop(0.68, '#F4C8D2');
          discGrad.addColorStop(1, '#E9A6B7');
          ctx.fillStyle = discGrad;
          ctx.beginPath();
          ctx.arc(cx, moonCenterY, moonRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (moonSharpness < 0.95) {
          const eclipsePulse = 1 + 0.14 * Math.sin(sec * 2.2);
          ctx.globalAlpha = moonVisible * (1 - moonSharpness) * 0.9;
          const eclipseRgb = mixRgb([169, 76, 54], [113, 138, 93], toBlue);
          const eclipseCore = mixRgb([214, 110, 74], [170, 137, 80], toBlue);
          const eclipseGrad = ctx.createRadialGradient(
            cx,
            horizonY,
            moonRadius * 0.18 * eclipsePulse,
            cx,
            horizonY,
            moonRadius * 1.25 * eclipsePulse
          );
          eclipseGrad.addColorStop(0, `rgba(${eclipseCore.join(',')}, 0.72)`);
          eclipseGrad.addColorStop(0.55, `rgba(${eclipseRgb.join(',')}, 0.38)`);
          eclipseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = eclipseGrad;
          ctx.beginPath();
          ctx.arc(cx, horizonY, moonRadius * 1.25 * eclipsePulse, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Misty Silver Swirl Water Clouds (Act 4 — matches 00:12)
      drawMistyWaterClouds(ctx, width, horizonY, height, toMonoClimax);

      // 5. Diagonal Rain Streaks (subtle blue mist rain late in Act 2 -> full rain in Acts 3 & 4)
      const earlyBlueMist = smoothstep(0.32, 0.52, p) * 0.24 * (1 - toPinkStorm);
      const stormRain = smoothstep(0.52, 0.62, p) * (1 - smoothstep(0.92, 0.99, p));
      const rainStrength = Math.max(earlyBlueMist, stormRain);
      if (rainStrength > 0.01) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < rainDrops.length; i += 1) {
          const drop = rainDrops[i];
          const progressY = (drop.y + sec * drop.speed * 0.95) % 1;
          const progressX = (drop.x + sec * drop.speed * 0.26) % 1;
          const x1 = progressX * width;
          const y1 = progressY * horizonY;
          ctx.strokeStyle =
            toMonoClimax > 0.5
              ? `rgba(250, 246, 236, ${(drop.alpha * rainStrength * 0.92).toFixed(2)})`
              : `rgba(244, 200, 210, ${(drop.alpha * rainStrength * 0.84).toFixed(2)})`;
          ctx.lineWidth = drop.width;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - drop.len * 0.32, y1 + drop.len);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6. Calligraphic 5-Score Cyan Ribbon Flowing Up Into Top-Left Exit (Acts 1–3)
      const ribbonAlpha = 1 - smoothstep(0.76, 0.85, p);
      drawTrebleSilkRibbon(ctx, cx, horizonY, shrineScale, p, now * 0.0014, ribbonAlpha);

      // 7. Act 4 Twin Crimson Beams Shooting Cleanly Upward + Soft Reflected Water Glow
      const beamIntensity = smoothstep(0.79, 0.87, p);
      if (beamIntensity > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const flareR = Math.max(28, Math.min(width, height) * 0.38 * lerp(0.5, 1.5, beamIntensity));
        const flare = ctx.createRadialGradient(cx, horizonY, 8, cx, horizonY, flareR);
        flare.addColorStop(0, `rgba(250, 246, 236, ${(beamIntensity * 0.92).toFixed(2)})`);
        flare.addColorStop(0.32, `rgba(196, 92, 62, ${(beamIntensity * 0.82).toFixed(2)})`);
        flare.addColorStop(1, 'rgba(169, 76, 54, 0)');
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(cx, horizonY, flareR, 0, Math.PI * 2);
        ctx.fill();

        const pillarHalfSpread = lerp(136, 46, cameraZoomOut);
        const beamW = lerp(18, 92, smoothstep(0.84, 0.94, p));

        for (const sign of [-1, 1]) {
          const bx = cx + sign * pillarHalfSpread;
          const beamGrad = ctx.createLinearGradient(bx - beamW, 0, bx + beamW, 0);
          beamGrad.addColorStop(0, 'rgba(169, 76, 54, 0)');
          beamGrad.addColorStop(0.28, `rgba(196, 92, 62, ${(beamIntensity * 0.68).toFixed(2)})`);
          beamGrad.addColorStop(0.5, `rgba(250, 246, 236, ${(beamIntensity * 0.98).toFixed(2)})`);
          beamGrad.addColorStop(0.72, `rgba(196, 92, 62, ${(beamIntensity * 0.68).toFixed(2)})`);
          beamGrad.addColorStop(1, 'rgba(169, 76, 54, 0)');

          // Sharp skyward beams
          ctx.fillStyle = beamGrad;
          ctx.fillRect(bx - beamW, 0, beamW * 2, horizonY + 12);

          // Soft vertical water reflection beneath horizon fading downward
          ctx.save();
          ctx.globalAlpha = 0.42 * (1 - smoothstep(0.88, 0.96, p));
          ctx.fillStyle = beamGrad;
          ctx.fillRect(bx - beamW * 1.1, horizonY, beamW * 2.2, (height - horizonY) * 0.72);
          ctx.restore();
        }
        ctx.restore();
      }

      // 8. Click Ripples
      drawClickRipples(ctx, stateRef, now);

      // 9. Warm Ivory Flash Exit (0.89 -> 1.00)
      const whiteFlash = smoothstep(0.89, 0.965, p);
      if (whiteFlash > 0.01) {
        ctx.fillStyle = `rgba(250, 246, 236, ${whiteFlash.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }

      // 10. Direct GPU Transform Updates matching e:\Downloads\intro.mp4 scroll cadence
      const fadeOut = 1 - smoothstep(0.89, 0.955, p);
      if (horizonSvgRef.current) {
        const waveBreath = act12Weight > 0.05 ? Math.sin(sec * 2.1) * 0.06 * act12Weight : 0;
        const horizonScaleY = lerp(1, 0.56, cameraZoomOut) + waveBreath;
        horizonSvgRef.current.style.transform = `translate3d(0, -50%, 0) scaleY(${horizonScaleY.toFixed(4)})`;
        horizonSvgRef.current.style.opacity = String(fadeOut);
      }
      if (shrineStageRef.current) {
        const yAdjustVh = lerp(2.5, 0, cameraZoomOut);
        shrineStageRef.current.style.transform = `translate3d(0, ${yAdjustVh.toFixed(2)}vh, 0) scale3d(${shrineScale.toFixed(4)}, ${shrineScale.toFixed(4)}, 1)`;
        shrineStageRef.current.style.opacity = String(fadeOut);
      }
      if (gridOverlayRef.current) {
        const gOp = smoothstep(0.55, 0.64, p) * (1 - smoothstep(0.8, 0.87, p));
        gridOverlayRef.current.style.opacity = String(gOp);
      }

      // Left line (平和な森で魔法の笛を見つけた少女): continuous smooth upward flow from bottom (00:01 -> 00:07)
      if (leftTextRef.current) {
        const lt = clamp01((p - 0.02) / 0.48);
        const yVh = lerp(98, -98, lt);
        const op = lt >= 1 ? 0 : Math.max(0.28, Math.sin(clamp01(lt + 0.05) * Math.PI));
        leftTextRef.current.style.transform = `translate3d(0, ${yVh.toFixed(2)}vh, 0)`;
        leftTextRef.current.style.opacity = String(op);
      }

      // Right line (そこで彼女に秘められた才能が発揮され): seamless upward scroll (00:07 -> 00:11)
      if (rightTextRef.current) {
        const rt = clamp01((p - 0.44) / 0.36);
        const yVh = lerp(98, -98, rt);
        const op = rt <= 0 || rt >= 1 ? 0 : Math.sin(rt * Math.PI);
        rightTextRef.current.style.transform = `translate3d(0, ${yVh.toFixed(2)}vh, 0)`;
        rightTextRef.current.style.opacity = String(op);
      }

      // Climax Calligraphy (光の女神となる): flows powerfully up/through center beams into white flash (00:12 -> 00:15)
      if (climaxTextRef.current) {
        const ct = clamp01((p - 0.79) / 0.18);
        const op = smoothstep(0.8, 0.84, p) * (1 - smoothstep(0.95, 0.99, p));
        const yVh = lerp(34, -46, ct);
        const cScale = lerp(0.96, 1.08, ct);
        climaxTextRef.current.style.transform = `translate3d(0, ${yVh.toFixed(2)}vh, 0) scale(${cScale.toFixed(3)})`;
        climaxTextRef.current.style.opacity = String(op);
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.round(p * 100)}%`;
      }
      if (progressLabelRef.current) {
        const prefix = appLoadedRef.current ? text.readyPrefix : text.loadingPrefix;
        progressLabelRef.current.textContent = `${prefix} · ${Math.round(p * 100)}%`;
      }

      if (p >= 1 && appLoadedRef.current && !stateRef.current.dismissed) {
        dismissIntro();
        return;
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.removeEventListener('resize', syncSize);
      window.cancelAnimationFrame(rafId);
    };
  }, [isOpen, reducedMotion, runId, dismissIntro]);

  const handleStageClick = useCallback(
    (e) => {
      if (e.target.closest('button')) return;

      const now = performance.now();
      stateRef.current.ripples.push({
        x: e.clientX || window.innerWidth / 2,
        y: e.clientY || window.innerHeight / 2,
        t0: now,
      });

      const { durationMs } = SHRINE_INTRO_CONFIG;
      const currentElapsed = now - stateRef.current.startTime + stateRef.current.boostOffsetMs;
      const currentP = clamp01(currentElapsed / durationMs);
      if (currentP < 0.82) {
        const targetProgress = currentP < 0.56 ? 0.58 : 0.82;
        const neededElapsed = targetProgress * durationMs;
        if (neededElapsed > currentElapsed) {
          stateRef.current.boostOffsetMs += neededElapsed - currentElapsed;
        }
      } else if (appLoadedRef.current) {
        dismissIntro();
      }
    },
    [dismissIntro]
  );

  const contextValue = useMemo(
    () => ({ isOpen, replayIntro, dismissIntro }),
    [isOpen, replayIntro, dismissIntro]
  );

  const { text } = SHRINE_INTRO_CONFIG;

  return (
    <ToriiIntroContext.Provider value={contextValue}>
      {children}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Torii Shrine loading cinematic"
          data-testid="torii-shrine-intro"
          data-act={actNumber}
          onClick={handleStageClick}
          className={`fixed inset-0 z-[200] flex cursor-pointer items-center justify-center overflow-hidden bg-[#14231B] select-none transition-opacity duration-500 ${
            closingFlash ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
          style={{ fontFamily: '"Noto Serif JP", "Yu Mincho", serif' }}
        >
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 block h-full w-full"
          />

          <MirroredHorizonCurves svgRef={horizonSvgRef} actNumber={actNumber} />

          <div
            ref={shrineStageRef}
            aria-hidden="true"
            className="pointer-events-none relative z-[4] flex h-screen w-full items-center justify-center will-change-transform"
          >
            <div className="relative flex h-full w-full max-w-[1160px] items-center justify-center">
              <MonumentalToriiTemple gridRef={gridOverlayRef} actNumber={actNumber} />

              <div
                className="absolute top-[36%] h-[42vh] max-h-[395px] min-h-[210px] w-auto"
                style={{
                  animation: reducedMotion
                    ? undefined
                    : 'shrineMaidenFloat 4.2s ease-in-out infinite',
                }}
              >
                <ShrineMaidenHero />
              </div>
            </div>
          </div>

          {/* Left Column Rising Smoothly Bottom -> Top with Tight Authentic Vertical Rhythm */}
          <div
            ref={leftTextRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-[12%] top-0 z-[5] will-change-transform sm:left-[18%]"
            style={{
              writingMode: 'vertical-rl',
              textOrientation: 'upright',
              transform: reducedMotion ? 'translate3d(0, 12vh, 0)' : 'translate3d(0, 98vh, 0)',
              opacity: reducedMotion ? 0.92 : 0.3,
              WebkitTextStroke: '0.6px rgba(0, 0, 0, 0.85)',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.95)',
            }}
          >
            <span className="text-xl font-semibold tracking-[0.06em] text-[#FAF6EC] sm:text-2xl md:text-3xl">
              {text.leftScroll}
            </span>
          </div>

          {/* Right Column Rising Smoothly Bottom -> Top with Tight Authentic Vertical Rhythm */}
          <div
            ref={rightTextRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-[12%] top-0 z-[5] will-change-transform sm:right-[18%]"
            style={{
              writingMode: 'vertical-rl',
              textOrientation: 'upright',
              transform: 'translate3d(0, 98vh, 0)',
              opacity: 0,
              WebkitTextStroke: '0.6px rgba(0, 0, 0, 0.85)',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.95)',
            }}
          >
            <span className="text-xl font-semibold tracking-[0.06em] text-[#FAF6EC] sm:text-2xl md:text-3xl">
              {text.rightScroll}
            </span>
          </div>

          {/* Monumental Climax Calligraphy Streaming Through Twin Crimson Beams */}
          <div
            ref={climaxTextRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center will-change-transform"
            style={{
              opacity: 0,
              transform: 'translate3d(0, 34vh, 0)',
            }}
          >
            <div
              style={{
                writingMode: 'vertical-rl',
                textOrientation: 'upright',
                textShadow: '0 0 18px rgba(169, 76, 54, 0.96), 0 0 44px rgba(170, 137, 80, 0.85)',
              }}
              className="text-5xl font-black tracking-[0.08em] text-[#211F1B] sm:text-7xl md:text-8xl"
            >
              {text.climaxTitle}
            </div>
          </div>

          {/* Sleek Subtle Loading Pill at Bottom Edge */}
          <div className="pointer-events-none fixed inset-x-0 bottom-3 z-[8] flex flex-col items-center gap-1.5 px-4 sm:bottom-5">
            <div className="pointer-events-auto flex flex-col items-center gap-1.5 rounded-2xl border border-[#AA8950]/45 bg-[#14231B]/90 px-3.5 py-1.5 backdrop-blur-md shadow-xl">
              <div className="w-52 overflow-hidden rounded-full border border-[#AA8950]/35 bg-[#203B2B]/80 p-0.5 sm:w-60">
                <div
                  ref={progressBarRef}
                  className="h-1 rounded-full bg-gradient-to-r from-[#A94C36] via-[#AA8950] to-[#E9A6B7]"
                  style={{ width: '0%' }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] font-medium tracking-[0.16em] text-[#FAF6EC] uppercase">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Sparkles className="h-3 w-3 text-[#AA8950]" aria-hidden="true" />
                  <span ref={progressLabelRef}>
                    {appLoaded ? `${text.readyPrefix} · 0%` : `${text.loadingPrefix} · 0%`}
                  </span>
                </span>

                <span className="text-white/35">•</span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissIntro();
                  }}
                  aria-label="Skip shrine intro"
                  className="rounded border border-[#F4C8D2]/50 bg-[#14231B]/90 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#F4C8D2] transition hover:border-[#F4C8D2] hover:bg-[#F4C8D2] hover:text-[#14231B]"
                >
                  Skip Intro →
                </button>
              </div>
            </div>
          </div>

          <style>{`
            @keyframes shrineMaidenFloat {
              0%, 100% {
                transform: translateY(0px) scale(1);
              }
              50% {
                transform: translateY(-7px) scale(1.012);
              }
            }
          `}</style>
        </div>
      )}
    </ToriiIntroContext.Provider>
  );
}
