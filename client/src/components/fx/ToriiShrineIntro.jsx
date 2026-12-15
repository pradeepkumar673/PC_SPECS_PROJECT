import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { createShrineAudioController } from './toriiShrineAudio.js';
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
 * Generates an offscreen distressed woodblock-grunge alpha/ink texture matching the
 * horizontal brush scrapes and vertical corner shadows in the anime shrine intro.
 */
function buildWoodblockGrungeTexture() {
  if (typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = 640;
  off.height = 360;
  const octx = off.getContext('2d');
  if (!octx || typeof octx.fillRect !== 'function') return null;

  octx.clearRect(0, 0, off.width, off.height);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Coarse horizontal ink scrapes concentrated along the outer 35% margins
  for (let i = 0; i < 950; i += 1) {
    const isLeft = rand() < 0.5;
    const x = isLeft ? rand() * (off.width * 0.42) : off.width * (0.58 + rand() * 0.42);
    const y = rand() * off.height;
    const w = 12 + rand() * 88;
    const h = 1 + rand() * 4.5;
    const dark = rand() < 0.48;
    octx.fillStyle = dark
      ? `rgba(0, 0, 0, ${(0.22 + rand() * 0.58).toFixed(2)})`
      : `rgba(255, 255, 255, ${(0.08 + rand() * 0.24).toFixed(2)})`;
    octx.fillRect(x - w / 2, y - h / 2, w, h);
  }

  // Fine vertical distressed scan lines across corners
  for (let i = 0; i < 360; i += 1) {
    const x = rand() * off.width;
    const y = rand() * off.height;
    const rw = 0.8 + rand() * 2.2;
    const rh = 18 + rand() * 84;
    octx.fillStyle = `rgba(0, 0, 0, ${(0.2 + rand() * 0.52).toFixed(2)})`;
    octx.fillRect(x, y, rw, rh);
  }

  return off;
}

function buildRainParticles(count = 155) {
  let seed = 4209;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    len: 32 + rand() * 78,
    speed: 0.78 + rand() * 0.96,
    alpha: 0.16 + rand() * 0.4,
    width: 0.7 + rand() * 1.15,
  }));
}

function drawSeigaihaSwirlWaves(ctx, width, horizonY, height, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, width, height - horizonY);
  ctx.clip();

  ctx.strokeStyle = `rgba(115, 122, 130, ${(alpha * 0.26).toFixed(3)})`;
  ctx.lineWidth = 1.3;

  const stepX = 84;
  const stepY = 32;
  for (let row = 0; row * stepY < height - horizonY + 80; row += 1) {
    const y = horizonY + row * stepY;
    const xShift = (row % 2) * (stepX / 2);
    for (let x = -stepX; x < width + stepX; x += stepX) {
      for (const r of [14, 24, 34]) {
        ctx.beginPath();
        ctx.arc(x + xShift, y, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawMultiLineFluteRibbon(ctx, cx, horizonY, height, shrineScale, sec, alpha) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const startX = cx - 26 * shrineScale;
  const startY = horizonY - 76 * shrineScale;
  const riseSpan = Math.min(height * 0.49, 440);
  const steps = 60;

  // Build centerline spline rising out of the flute with dramatic double S-coil loop
  const centerPts = [];
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const loopEnvelope = Math.sin(u * Math.PI * 0.96);
    const coil =
      Math.sin(u * Math.PI * 3.35 - sec * 2.1) * (58 + u * 64) * loopEnvelope +
      Math.cos(u * Math.PI * 1.4 - sec * 1.2) * 26 * u;
    const px = startX + coil;
    const py = startY - u * riseSpan - Math.sin(u * 5.2 - sec * 1.4) * 10 * (1 - u);
    centerPts.push([px, py, u]);
  }

  // Draw 5 crisp parallel ribbon lines forming the luminous white-cyan silk sheet
  const offsets = [-8, -4, 0, 4, 8];
  for (let l = 0; l < offsets.length; l += 1) {
    const baseOffset = offsets[l];
    ctx.beginPath();
    for (let s = 0; s < centerPts.length; s += 1) {
      const [px, py, u] = centerPts[s];
      const next = centerPts[Math.min(s + 1, centerPts.length - 1)];
      const prev = centerPts[Math.max(s - 1, 0)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const mag = Math.hypot(dx, dy) || 1;
      const nx = -dy / mag;
      const ny = dx / mag;

      // Taper ribbon smoothly at entry from flute
      const widthEnv = Math.min(1, u * 3.6);
      const rx = px + nx * baseOffset * widthEnv;
      const ry = py + ny * baseOffset * widthEnv;
      if (s === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }

    const isCore = l === 2;
    ctx.strokeStyle = isCore
      ? `rgba(240, 254, 255, ${(alpha * 0.94).toFixed(2)})`
      : `rgba(125, 249, 240, ${(alpha * (Math.abs(baseOffset) > 5 ? 0.42 : 0.68)).toFixed(2)})`;
    ctx.lineWidth = isCore ? 2.4 : 1.3;
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = isCore ? 16 : 8;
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
    ctx.strokeStyle = `rgba(94, 234, 212, ${alpha.toFixed(2)})`;
    ctx.lineWidth = Math.max(0.5, 2.5 * (1 - age));
    ctx.beginPath();
    ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(244, 114, 182, ${(alpha * 0.85).toFixed(2)})`;
    ctx.lineWidth = Math.max(0.5, 1.6 * (1 - age));
    ctx.beginPath();
    ctx.arc(r.x, r.y, Math.max(1, radius * 0.68), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  stateRef.current.ripples = nextRipples;
}

/**
 * Pure code (Canvas + SVG + CSS + Web Audio) interactive replica of the Torii Shrine cinema preloader.
 * Customizable via SHRINE_INTRO_CONFIG in ToriiShrineArtwork.jsx.
 */
export function ToriiShrineIntroProvider({ children }) {
  const reducedMotion = usePrefersReducedMotion();
  const [isOpen, setIsOpen] = useState(shouldShowInitialIntro);
  const [runId, setRunId] = useState(0);
  const [appLoaded, setAppLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [audioActive, setAudioActive] = useState(false);
  const [closingFlash, setClosingFlash] = useState(false);

  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const appLoadedRef = useRef(appLoaded);

  useEffect(() => {
    appLoadedRef.current = appLoaded;
  }, [appLoaded]);

  const stateRef = useRef({
    startTime: 0,
    boostOffsetMs: 0,
    ripples: [],
    climaxAudioPlayed: false,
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
    audioRef.current?.stop();
    setAudioActive(false);
    setClosingFlash(true);

    window.setTimeout(() => {
      setIsOpen(false);
      setClosingFlash(false);
    }, 480);
  }, [markSessionDone]);

  const replayIntro = useCallback(() => {
    audioRef.current?.stop();
    audioRef.current = createShrineAudioController();
    audioRef.current.startMelodyLoop();
    setAudioActive(audioRef.current.isActive());

    stateRef.current = {
      startTime: performance.now(),
      boostOffsetMs: 0,
      ripples: [],
      climaxAudioPlayed: false,
      dismissed: false,
    };
    setProgress(0);
    setClosingFlash(false);
    setRunId((n) => n + 1);
    setIsOpen(true);
  }, []);

  // Track real page & font readiness while intro animates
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

  // Keyboard Escape exit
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

  // Simplified reduced-motion entrance
  useEffect(() => {
    if (!isOpen || !reducedMotion) return undefined;
    if (!appLoaded) return undefined;
    const timer = window.setTimeout(() => dismissIntro(), 900);
    return () => window.clearTimeout(timer);
  }, [isOpen, reducedMotion, appLoaded, dismissIntro]);

  // Primary 60fps Programmable Visual Choreography Loop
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

    if (!audioRef.current) {
      audioRef.current = createShrineAudioController();
    }

    const { palette, durationMs } = SHRINE_INTRO_CONFIG;
    const grungeTex = buildWoodblockGrungeTexture();
    const rainDrops = buildRainParticles(155);
    const sparkleMotes = Array.from({ length: 30 }, (_, idx) => ({
      offset: idx * 0.21,
      amp: 16 + (idx % 5) * 9,
      speed: 0.72 + (idx % 4) * 0.24,
      size: 1.4 + (idx % 3) * 1.1,
    }));

    stateRef.current.startTime = performance.now();
    stateRef.current.climaxAudioPlayed = false;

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
      setProgress(p);

      if (p >= 0.8 && !stateRef.current.climaxAudioPlayed && audioRef.current?.isActive()) {
        stateRef.current.climaxAudioPlayed = true;
        audioRef.current.triggerClimaxBloom();
      }

      const cx = width * 0.5;
      const horizonY = height * 0.5;

      const toBlue = smoothstep(0.24, 0.34, p);
      const toPinkStorm = smoothstep(0.52, 0.62, p);
      const toMonoClimax = smoothstep(0.79, 0.86, p);
      const cameraZoomOut = smoothstep(0.8, 0.94, p);
      const shrineScale = lerp(1.0, 0.31, cameraZoomOut);

      // 1. Dynamic Multi-Act Upper Sky & Lower Reflection Fill
      let topSideColor = mixRgb(palette.act1Crimson, palette.act2Sapphire, toBlue);
      topSideColor = mixRgb(topSideColor, palette.act3IndigoSky, toPinkStorm);
      topSideColor = mixRgb(topSideColor, palette.act4MonoSky, toMonoClimax);

      let lakeColor = mixRgb([12, 2, 3], [14, 34, 96], toBlue);
      lakeColor = mixRgb(lakeColor, palette.act3SakuraLake, toPinkStorm);
      lakeColor = mixRgb(lakeColor, palette.act4SilverLake, toMonoClimax);

      // Pitch-black center base + upper gradient
      const skyBase = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyBase.addColorStop(0, '#020203');
      skyBase.addColorStop(
        0.52,
        `rgb(${Math.round(topSideColor[0] * 0.45)}, ${Math.round(topSideColor[1] * 0.45)}, ${Math.round(topSideColor[2] * 0.45)})`
      );
      skyBase.addColorStop(
        1,
        toPinkStorm > 0.2
          ? `rgba(${mixRgb([186, 136, 182], [176, 178, 184], toMonoClimax).join(',')}, 0.88)`
          : '#060304'
      );
      ctx.fillStyle = skyBase;
      ctx.fillRect(0, 0, width, horizonY + 1);

      // Lower luminous lake water reflection
      const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      lakeGrad.addColorStop(0, `rgb(${lakeColor.join(',')})`);
      lakeGrad.addColorStop(
        0.48,
        toPinkStorm > 0.35
          ? `rgb(${mixRgb([252, 160, 210], [244, 245, 248], toMonoClimax).join(',')})`
          : `rgb(${Math.max(0, lakeColor[0] - 8)}, ${Math.max(0, lakeColor[1] - 6)}, ${Math.max(0, lakeColor[2] - 8)})`
      );
      lakeGrad.addColorStop(
        1,
        toPinkStorm > 0.35
          ? `rgb(${mixRgb([255, 224, 240], [255, 255, 255], toMonoClimax).join(',')})`
          : '#030203'
      );
      ctx.fillStyle = lakeGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // 2. High-Contrast Outer Crimson & Sapphire Distressed Ink Flanks (Act 1 -> Act 2 -> Act 3)
      const sideFlankStrength = 1 - smoothstep(0.68, 0.84, p);
      if (sideFlankStrength > 0.01) {
        ctx.save();
        const flankRgb = mixRgb(palette.act1Crimson, palette.act2Sapphire, toBlue);
        const sideTint = mixRgb(flankRgb, [56, 74, 152], toPinkStorm);

        // Left vivid distressed color panel fading smoothly to black center around the Torii gate
        const leftPanel = ctx.createLinearGradient(0, 0, cx * 0.82, 0);
        leftPanel.addColorStop(
          0,
          `rgba(${sideTint.join(',')}, ${(sideFlankStrength * 0.94).toFixed(2)})`
        );
        leftPanel.addColorStop(
          0.55,
          `rgba(${sideTint.join(',')}, ${(sideFlankStrength * 0.72).toFixed(2)})`
        );
        leftPanel.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = leftPanel;
        ctx.fillRect(0, 0, cx * 0.86, toPinkStorm > 0.4 ? horizonY : height);

        // Right vivid distressed color panel
        const rightPanel = ctx.createLinearGradient(width, 0, cx * 1.18, 0);
        rightPanel.addColorStop(
          0,
          `rgba(${sideTint.join(',')}, ${(sideFlankStrength * 0.94).toFixed(2)})`
        );
        rightPanel.addColorStop(
          0.55,
          `rgba(${sideTint.join(',')}, ${(sideFlankStrength * 0.72).toFixed(2)})`
        );
        rightPanel.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rightPanel;
        ctx.fillRect(cx * 1.14, 0, width - cx * 1.14, toPinkStorm > 0.4 ? horizonY : height);

        if (grungeTex) {
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = 0.88;
          ctx.drawImage(grungeTex, 0, 0, width, height);
        }
        ctx.restore();
      }

      // 3. Large Celestial Lunar Eclipse / Luminous Rose Full Moon Centered Behind Torii
      const moonRadius = Math.max(18, Math.min(width, height) * lerp(0.24, 0.16, cameraZoomOut));
      const moonCore = mixRgb([214, 24, 30], [252, 206, 224], smoothstep(0.26, 0.56, p));
      const moonAlpha = (1 - smoothstep(0.84, 0.94, p)) * 0.94;
      if (moonAlpha > 0.01) {
        const halo = ctx.createRadialGradient(
          cx,
          horizonY - 22,
          moonRadius * 0.12,
          cx,
          horizonY - 22,
          moonRadius * 1.35
        );
        halo.addColorStop(
          0,
          toPinkStorm > 0.2
            ? `rgba(255, 244, 250, ${(moonAlpha * 0.96).toFixed(2)})`
            : `rgba(220, 32, 32, ${(moonAlpha * 0.75).toFixed(2)})`
        );
        halo.addColorStop(0.55, `rgba(${moonCore.join(',')}, ${(moonAlpha * 0.65).toFixed(2)})`);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, horizonY - 22, moonRadius * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Monochrome Seigaiha Wave Texture in Lower Water Reflection (Act 4 Climax)
      drawSeigaihaSwirlWaves(ctx, width, horizonY, height, toMonoClimax);

      // 5. Slanted Storm Rain Streaks Across Upper Sky (Act 3 & Act 4)
      const rainStrength = smoothstep(0.54, 0.65, p) * (1 - smoothstep(0.92, 0.99, p));
      if (rainStrength > 0.01) {
        ctx.save();
        ctx.lineCap = 'round';
        const sec = now * 0.001;
        for (let i = 0; i < rainDrops.length; i += 1) {
          const drop = rainDrops[i];
          const progressY = (drop.y + sec * drop.speed * 0.95) % 1;
          const progressX = (drop.x + sec * drop.speed * 0.28) % 1;
          const x1 = progressX * width;
          const y1 = progressY * horizonY;
          ctx.strokeStyle =
            toMonoClimax > 0.5
              ? `rgba(240, 244, 248, ${(drop.alpha * rainStrength * 0.92).toFixed(2)})`
              : `rgba(196, 220, 255, ${(drop.alpha * rainStrength * 0.85).toFixed(2)})`;
          ctx.lineWidth = drop.width;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - drop.len * 0.34, y1 + drop.len);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6. Mirrored Water Shimmer Bands on Lower Half
      if (toPinkStorm > 0.1 || toMonoClimax > 0.1) {
        ctx.save();
        const shimmerAlpha = Math.max(toPinkStorm, toMonoClimax) * 0.22;
        ctx.fillStyle = `rgba(255, 255, 255, ${shimmerAlpha.toFixed(2)})`;
        for (let band = 0; band < 12; band += 1) {
          const ry = horizonY + 14 + band * ((height * 0.45) / 12);
          const rw = 80 + ((band * 73) % 220) + Math.sin(now * 0.002 + band) * 32;
          const rx = cx - rw / 2 + Math.cos(now * 0.0014 + band * 1.4) * 24;
          ctx.fillRect(rx, ry, rw, 1.5);
        }
        ctx.restore();
      }

      // 7. Wide Multi-Strand Glowing Cyan-White Musical Spirit Ribbon Rising From Flute (Acts 1–3)
      const ribbonAlpha = 1 - smoothstep(0.76, 0.86, p);
      if (ribbonAlpha > 0.02) {
        const sec = now * 0.0015;
        drawMultiLineFluteRibbon(ctx, cx, horizonY, height, shrineScale, sec, ribbonAlpha);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const startX = cx - 26 * shrineScale;
        const startY = horizonY - 76 * shrineScale;
        ctx.shadowColor = '#22D3EE';
        ctx.shadowBlur = 10;
        for (let m = 0; m < sparkleMotes.length; m += 1) {
          const mote = sparkleMotes[m];
          const u = (((sec * 0.24 * mote.speed + mote.offset) % 1) + 1) % 1;
          const mx = startX + Math.sin(u * Math.PI * 3.1 - sec * 2 + m) * mote.amp * 2.1;
          const my = startY - u * Math.min(height * 0.46, 380);
          ctx.fillStyle = `rgba(165, 243, 252, ${((1 - u) * ribbonAlpha * 0.88).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(mx, my, mote.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 8. Act 4 Twin Blazing Vertical Crimson Laser Pillars + Solar Flare Behind Shrinking Torii
      const beamIntensity = smoothstep(0.79, 0.87, p);
      if (beamIntensity > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Intense central crimson-white light flare
        const flareR = Math.max(24, Math.min(width, height) * 0.32 * lerp(0.5, 1.4, beamIntensity));
        const flare = ctx.createRadialGradient(cx, horizonY, 8, cx, horizonY, flareR);
        flare.addColorStop(0, `rgba(255, 242, 242, ${(beamIntensity * 0.82).toFixed(2)})`);
        flare.addColorStop(0.35, `rgba(239, 45, 45, ${(beamIntensity * 0.72).toFixed(2)})`);
        flare.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(cx, horizonY, flareR, 0, Math.PI * 2);
        ctx.fill();

        const pillarHalfSpread = Math.min(width, height) * 0.165 * shrineScale;
        const beamW = lerp(18, 92, smoothstep(0.84, 0.94, p));

        for (const sign of [-1, 1]) {
          const bx = cx + sign * pillarHalfSpread;
          const beamGrad = ctx.createLinearGradient(bx - beamW, 0, bx + beamW, 0);
          beamGrad.addColorStop(0, 'rgba(220, 38, 38, 0)');
          beamGrad.addColorStop(0.28, `rgba(239, 68, 68, ${(beamIntensity * 0.58).toFixed(2)})`);
          beamGrad.addColorStop(0.5, `rgba(255, 242, 242, ${(beamIntensity * 0.96).toFixed(2)})`);
          beamGrad.addColorStop(0.72, `rgba(239, 68, 68, ${(beamIntensity * 0.58).toFixed(2)})`);
          beamGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');

          ctx.fillStyle = beamGrad;
          ctx.fillRect(bx - beamW, 0, beamW * 2, height);
        }
        ctx.restore();
      }

      // 9. Interactive Click Shockwave Ripples
      drawClickRipples(ctx, stateRef, now);

      // 10. Climax Optical White-Out Light Explosion (0.89 -> 1.00)
      const whiteFlash = smoothstep(0.89, 0.965, p);
      if (whiteFlash > 0.01) {
        ctx.fillStyle = `rgba(255, 253, 250, ${whiteFlash.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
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

      if (!audioRef.current) {
        audioRef.current = createShrineAudioController();
      }
      audioRef.current.startMelodyLoop();
      setAudioActive(audioRef.current.isActive());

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

  const toggleSound = useCallback(
    (e) => {
      e.stopPropagation();
      if (!audioRef.current) {
        audioRef.current = createShrineAudioController();
      }
      if (audioActive) {
        audioRef.current.stop();
        audioRef.current = createShrineAudioController();
        setAudioActive(false);
      } else {
        audioRef.current.startMelodyLoop();
        setAudioActive(audioRef.current.isActive());
      }
    },
    [audioActive]
  );

  const actNumber = useMemo(() => {
    if (progress < 0.28) return 1;
    if (progress < 0.56) return 2;
    if (progress < 0.8) return 3;
    return 4;
  }, [progress]);

  const zoomOut = smoothstep(0.8, 0.94, progress);
  const shrineScale = reducedMotion ? 1 : lerp(1, 0.31, zoomOut);
  const gridOpacity = reducedMotion
    ? 0.25
    : smoothstep(0.55, 0.64, progress) * (1 - smoothstep(0.8, 0.87, progress));
  const leftTextProgress = clamp01((progress - 0.02) / 0.34);
  const rightTextProgress = clamp01((progress - 0.34) / 0.34);
  const climaxTitleOpacity = reducedMotion
    ? 0
    : smoothstep(0.81, 0.87, progress) * (1 - smoothstep(0.95, 0.99, progress));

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
          className={`fixed inset-0 z-[200] flex cursor-pointer items-center justify-center overflow-hidden bg-[#030203] select-none transition-opacity duration-500 ${
            closingFlash ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
          style={{ fontFamily: '"Noto Serif JP", "Yu Mincho", serif' }}
        >
          {/* Fullscreen Programmable 2D Canvas Engine */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 block h-full w-full"
          />

          {/* Exact Symmetrical Double-Hill Horizon Curves Along 50% Midline */}
          <MirroredHorizonCurves
            scaleY={lerp(1, 0.56, zoomOut)}
            opacity={reducedMotion ? 0.92 : 1 - smoothstep(0.93, 0.98, progress)}
          />

          {/* Towering Monumental Crimson Torii Temple + Shrine Maiden Hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-[4] flex h-screen w-full items-center justify-center"
            style={{
              transform: `scale(${shrineScale.toFixed(3)})`,
              opacity: 1 - smoothstep(0.92, 0.98, progress),
            }}
          >
            <div className="relative flex h-full w-full max-w-[920px] items-center justify-center">
              <MonumentalToriiTemple gridOpacity={gridOpacity} />

              {/* Floating Anime Shrine Maiden Centered Before the Torii Opening */}
              <div
                className="absolute top-[25%] h-[56vh] max-h-[540px] min-h-[260px] w-auto"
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

          {/* Left Scrolling Vertical Japanese Calligraphy (Act 1-2) */}
          {leftTextProgress < 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[7%] top-0 z-[5] sm:left-[15%]"
              style={{
                writingMode: 'vertical-rl',
                textOrientation: 'upright',
                transform: `translateY(${lerp(82, -34, leftTextProgress)}vh)`,
                opacity: reducedMotion
                  ? 0.92
                  : Math.max(0.28, Math.sin(clamp01(leftTextProgress + 0.08) * Math.PI)),
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.96), 0 0 18px rgba(255, 68, 68, 0.42)',
              }}
            >
              <span className="text-xl font-semibold tracking-[0.28em] text-[#FAF6EC] sm:text-2xl md:text-3xl">
                {text.leftScroll}
              </span>
            </div>
          )}

          {/* Right Scrolling Vertical Japanese Calligraphy (Act 2-3) */}
          {rightTextProgress > 0 && rightTextProgress < 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[7%] top-0 z-[5] sm:right-[15%]"
              style={{
                writingMode: 'vertical-rl',
                textOrientation: 'upright',
                transform: `translateY(${lerp(90, -34, rightTextProgress)}vh)`,
                opacity: Math.sin(rightTextProgress * Math.PI),
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.96), 0 0 18px rgba(147, 197, 253, 0.5)',
              }}
            >
              <span className="text-xl font-semibold tracking-[0.28em] text-[#FAF6EC] sm:text-2xl md:text-3xl">
                {text.rightScroll}
              </span>
            </div>
          )}

          {/* Monumental Center Climax Calligraphy During Twin Crimson Light Blast (Act 4) */}
          {climaxTitleOpacity > 0.01 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center"
              style={{
                opacity: climaxTitleOpacity,
                transform: `translateY(${lerp(-18, 6, smoothstep(0.81, 0.94, progress))}vh) scale(${lerp(0.92, 1.08, smoothstep(0.81, 0.94, progress))})`,
              }}
            >
              <div
                style={{
                  writingMode: 'vertical-rl',
                  textOrientation: 'upright',
                  textShadow: '0 0 14px rgba(255, 36, 36, 0.98), 0 0 36px rgba(239, 68, 68, 0.88)',
                }}
                className="text-4xl font-black tracking-[0.22em] text-[#0B0608] sm:text-6xl md:text-7xl"
              >
                {text.climaxTitle}
              </div>
            </div>
          )}

          {/* Subtle Gaming Intelligence Loading Status & Sound / Skip Controls */}
          <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[8] flex flex-col items-center gap-2.5 px-4 sm:bottom-7">
            <div className="w-full max-w-xs overflow-hidden rounded-full border border-white/20 bg-black/60 p-0.5 backdrop-blur-sm">
              <div
                className="h-1 rounded-full bg-gradient-to-r from-[#EF4444] via-[#2DD4BF] to-[#F9A8D4] transition-[width] duration-75"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium tracking-[0.18em] text-[#FAF6EC]/90 uppercase">
              <span className="inline-flex items-center gap-1.5 font-mono drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                <Sparkles className="h-3 w-3 text-[#5EEAD4]" aria-hidden="true" />
                {appLoaded
                  ? `${text.readyPrefix} · ${Math.round(progress * 100)}%`
                  : `${text.loadingPrefix} · ${Math.round(progress * 100)}%`}
              </span>

              <span className="hidden text-white/40 sm:inline">•</span>

              <button
                type="button"
                onClick={toggleSound}
                aria-label={audioActive ? 'Mute shrine flute audio' : 'Play shrine flute audio'}
                className="inline-flex items-center gap-1 rounded border border-white/25 bg-black/65 px-2.5 py-0.5 text-[10px] tracking-wider text-[#FAF6EC] transition hover:border-[#5EEAD4] hover:text-[#5EEAD4]"
              >
                {audioActive ? (
                  <>
                    <Volume2 className="h-3 w-3" aria-hidden="true" />
                    Sound On
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3 w-3" aria-hidden="true" />
                    Click Stage for Sound
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dismissIntro();
                }}
                aria-label="Skip shrine intro"
                className="rounded border border-[#F4C8D2]/45 bg-black/70 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F4C8D2] transition hover:border-[#F4C8D2] hover:bg-[#F4C8D2] hover:text-[#14231B]"
              >
                Skip Intro →
              </button>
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
