import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { createShrineAudioController } from './toriiShrineAudio.js';
import { ToriiIntroContext } from './toriiIntroContext.js';

const INTRO_SESSION_KEY = 'gip_torii_intro_done';
const FALLBACK_DURATION_MS = 11400;
const VIDEO_SRC = '/media/shrine-intro.mp4';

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

function canAttemptMp4Playback() {
  if (typeof document === 'undefined' || import.meta.env.MODE === 'test') return false;
  try {
    const probe = document.createElement('video');
    if (typeof probe.canPlayType !== 'function') return false;
    return (
      probe.canPlayType('video/mp4; codecs="avc1.42E01E"') !== '' ||
      probe.canPlayType('video/mp4') !== ''
    );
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

function buildInkGrungeTexture() {
  if (typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = 480;
  off.height = 270;
  const octx = off.getContext('2d');
  if (!octx || typeof octx.fillRect !== 'function') return null;

  octx.clearRect(0, 0, off.width, off.height);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 640; i += 1) {
    const sideBias = rand() < 0.5 ? rand() * 0.36 : 0.64 + rand() * 0.36;
    const x = sideBias * off.width;
    const y = rand() * off.height;
    const w = 8 + rand() * 58;
    const h = 1.2 + rand() * 6.5;
    const alpha = 0.08 + rand() * 0.32;
    octx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
    octx.fillRect(x - w / 2, y - h / 2, w, h);
  }

  for (let i = 0; i < 220; i += 1) {
    const x = rand() * off.width;
    const y = rand() * off.height;
    const rw = 1 + rand() * 3;
    const rh = 12 + rand() * 55;
    octx.fillStyle = `rgba(0, 0, 0, ${(0.18 + rand() * 0.45).toFixed(2)})`;
    octx.fillRect(x, y, rw, rh);
  }

  return off;
}

function buildRainParticles(count = 135) {
  let seed = 4209;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    len: 28 + rand() * 68,
    speed: 0.75 + rand() * 0.95,
    alpha: 0.14 + rand() * 0.38,
    width: 0.6 + rand() * 1.1,
  }));
}

function drawSeigaihaWaves(ctx, width, horizonY, height, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, width, height - horizonY);
  ctx.clip();

  ctx.strokeStyle = `rgba(120, 128, 134, ${(alpha * 0.22).toFixed(3)})`;
  ctx.lineWidth = 1.2;

  const stepX = 88;
  const stepY = 34;
  for (let row = 0; row * stepY < height - horizonY + 80; row += 1) {
    const y = horizonY + row * stepY;
    const xShift = (row % 2) * (stepX / 2);
    for (let x = -stepX; x < width + stepX; x += stepX) {
      for (const r of [16, 28, 40]) {
        ctx.beginPath();
        ctx.arc(x + xShift, y, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    }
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
    const radius = Math.max(1, 14 + age * 155);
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
 * Fallback procedural artwork displayed only if H.264 video cannot decode or reduced-motion is active.
 */
function ShrineMaidenFallbackArtwork() {
  return (
    <svg
      viewBox="0 0 260 320"
      className="h-full w-full overflow-visible drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="kimonoIvory" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="55%" stopColor="#FBE7ED" />
          <stop offset="100%" stopColor="#F3B8C8" />
        </linearGradient>
        <linearGradient id="hakamaShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B191C" />
          <stop offset="100%" stopColor="#09080A" />
        </linearGradient>
        <linearGradient id="jadeFlute" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="55%" stopColor="#ECFEFF" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
      </defs>

      <path
        d="M126,68 C102,74 88,100 84,132 C80,152 72,166 56,178 C78,175 94,164 104,148 L142,140 C150,115 152,82 138,68 Z"
        fill="#131018"
      />
      <path
        d="M112,174 C96,204 82,232 96,262 C110,248 124,230 132,214 C134,238 128,266 122,292 C134,284 146,266 152,240 C162,216 158,186 146,168 Z"
        fill="url(#hakamaShadow)"
      />
      <path
        d="M124,108 C92,126 68,154 64,196 C82,216 118,236 168,252 C188,224 202,196 218,178 C192,150 172,118 144,104 Z"
        fill="url(#kimonoIvory)"
        stroke="#DC98AC"
        strokeWidth="1.2"
      />
      <path
        d="M115,152 C126,158 144,158 156,148 L152,168 C138,174 122,172 112,166 Z"
        fill="#B91C1C"
      />
      <path d="M126,90 L138,90 L139,106 L125,106 Z" fill="#FFF2E8" />
      <ellipse cx="131" cy="79" rx="11" ry="13" fill="#FFF4EC" />
      <path
        d="M118,74 C118,58 134,54 146,64 C150,74 146,88 138,90 C138,78 130,70 120,76 Z"
        fill="#131018"
      />
      <circle cx="132" cy="57" r="6" fill="#F472B6" />
      <rect
        x="68"
        y="86"
        width="74"
        height="4.4"
        rx="2.2"
        transform="rotate(-4 105 88)"
        fill="url(#jadeFlute)"
      />
    </svg>
  );
}

/**
 * Exact Torii Shrine Cinema Preloader (`/media/shrine-intro.mp4`) with live loading synchronization,
 * click-to-unmute & shockwave FX, smooth Act 4 white-out blast transition into the main website,
 * and automatic Canvas/SVG fallback if video codecs are unavailable.
 */
export function ToriiShrineIntroProvider({ children }) {
  const reducedMotion = usePrefersReducedMotion();
  const [isOpen, setIsOpen] = useState(shouldShowInitialIntro);
  const [runId, setRunId] = useState(0);
  const [appLoaded, setAppLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoMode, setVideoMode] = useState(canAttemptMp4Playback);
  const [isMuted, setIsMuted] = useState(true);
  const [audioActive, setAudioActive] = useState(false);
  const [closingFlash, setClosingFlash] = useState(false);

  const videoRef = useRef(null);
  const rippleCanvasRef = useRef(null);
  const fallbackCanvasRef = useRef(null);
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

    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {
        // Ignore pause errors
      }
    }
    audioRef.current?.stop();
    setAudioActive(false);
    setClosingFlash(true);

    window.setTimeout(() => {
      setIsOpen(false);
      setClosingFlash(false);
    }, 480);
  }, [markSessionDone]);

  const replayIntro = useCallback(() => {
    const useMp4 = canAttemptMp4Playback() && !reducedMotion;
    setVideoMode(useMp4);

    audioRef.current?.stop();
    if (!useMp4) {
      audioRef.current = createShrineAudioController();
      audioRef.current.startMelodyLoop();
      setAudioActive(audioRef.current.isActive());
      setIsMuted(false);
    } else {
      // Replay triggered from user click can immediately play video with soundtrack
      setIsMuted(false);
      setAudioActive(true);
    }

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
  }, [reducedMotion]);

  // Track real page / font readiness while the Torii portal animates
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

  // Escape key exits intro cleanly for keyboard accessibility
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

  // Reduced-motion simplified exit
  useEffect(() => {
    if (!isOpen || !reducedMotion) return undefined;
    if (!appLoaded) return undefined;
    const timer = window.setTimeout(() => dismissIntro(), 900);
    return () => window.clearTimeout(timer);
  }, [isOpen, reducedMotion, appLoaded, dismissIntro]);

  // Primary Video Playback Sync & Interactive Ripple Overlay Loop
  useEffect(() => {
    if (!isOpen || reducedMotion || !videoMode) return undefined;

    const video = videoRef.current;
    const canvas = rippleCanvasRef.current;
    if (!video || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let stallTimer = 0;

    const syncSize = () => {
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    window.addEventListener('resize', syncSize);

    video.currentTime = 0;
    video.muted = isMuted;
    video.volume = 0.85;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback safely to muted autoplay if browser blocked unmuted start
        video.muted = true;
        setIsMuted(true);
        setAudioActive(false);
        video.play().catch(() => {
          setVideoMode(false);
        });
      });
    }

    // Safety fallback if Chromium environment stalls without decoding frames
    stallTimer = window.setTimeout(() => {
      if (video.readyState < 2 && video.currentTime === 0) {
        setVideoMode(false);
      }
    }, 1800);

    const tick = (now) => {
      if (video.duration && Number.isFinite(video.duration)) {
        const p = clamp01(video.currentTime / video.duration);
        setProgress(p);

        // Hold seamlessly just before white flash ends until initial bundle/fonts settle
        if (!appLoadedRef.current && p >= 0.86) {
          video.pause();
        } else if (video.paused && !video.ended && !stateRef.current.dismissed) {
          video.play().catch(() => {});
        }
      }

      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        drawClickRipples(ctx, stateRef, now);
      }

      if (!stateRef.current.dismissed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(stallTimer);
      window.removeEventListener('resize', syncSize);
      window.cancelAnimationFrame(rafId);
    };
    // Intentionally keep video restart scoped cleanly to open/runId/mode rather than mute toggles
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, reducedMotion, videoMode, runId]);

  // Fallback Procedural 60fps Canvas & Choreography Loop (only when video mode is unavailable)
  useEffect(() => {
    if (!isOpen || reducedMotion || videoMode) return undefined;

    const canvas = fallbackCanvasRef.current;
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

    const grungeTex = buildInkGrungeTexture();
    const rainDrops = buildRainParticles(135);
    const sparkleMotes = Array.from({ length: 28 }, (_, idx) => ({
      offset: idx * 0.23,
      amp: 14 + (idx % 5) * 9,
      speed: 0.7 + (idx % 4) * 0.25,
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
      let p = elapsed / FALLBACK_DURATION_MS;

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
      const shrineScale = lerp(1.0, 0.34, cameraZoomOut);

      let topColor = mixRgb([12, 3, 5], [13, 36, 98], toBlue);
      topColor = mixRgb(topColor, [30, 34, 86], toPinkStorm);
      topColor = mixRgb(topColor, [24, 24, 26], toMonoClimax);

      let botColor = mixRgb([10, 2, 4], [10, 24, 68], toBlue);
      botColor = mixRgb(botColor, [247, 174, 206], toPinkStorm);
      botColor = mixRgb(botColor, [215, 218, 222], toMonoClimax);

      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#020203');
      skyGrad.addColorStop(0.55, `rgb(${topColor.join(',')})`);
      skyGrad.addColorStop(
        1,
        toPinkStorm > 0.2
          ? `rgba(${mixRgb([180, 120, 165], [160, 162, 168], toMonoClimax).join(',')}, 0.85)`
          : `rgb(${Math.min(255, topColor[0] + 22)}, ${Math.min(255, topColor[1] + 18)}, ${Math.min(255, topColor[2] + 26)})`
      );
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY + 1);

      const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      lakeGrad.addColorStop(0, `rgb(${botColor.join(',')})`);
      lakeGrad.addColorStop(
        0.5,
        toPinkStorm > 0.35
          ? `rgb(${mixRgb([244, 148, 192], [238, 240, 244], toMonoClimax).join(',')})`
          : `rgb(${Math.max(0, botColor[0] - 8)}, ${Math.max(0, botColor[1] - 6)}, ${Math.max(0, botColor[2] - 8)})`
      );
      lakeGrad.addColorStop(
        1,
        toPinkStorm > 0.35
          ? `rgb(${mixRgb([255, 226, 238], [250, 250, 252], toMonoClimax).join(',')})`
          : '#030203'
      );
      ctx.fillStyle = lakeGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      const grungeVisibility = 1 - smoothstep(0.55, 0.72, p);
      if (grungeTex && grungeVisibility > 0.01) {
        ctx.save();
        ctx.globalAlpha = grungeVisibility * 0.72;
        const flankTint = mixRgb([196, 24, 30], [28, 78, 208], toBlue);
        const sideGradL = ctx.createLinearGradient(0, 0, width * 0.42, 0);
        sideGradL.addColorStop(0, `rgba(${flankTint.join(',')}, 0.85)`);
        sideGradL.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sideGradL;
        ctx.fillRect(0, 0, width * 0.44, height);

        const sideGradR = ctx.createLinearGradient(width, 0, width * 0.58, 0);
        sideGradR.addColorStop(0, `rgba(${flankTint.join(',')}, 0.85)`);
        sideGradR.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sideGradR;
        ctx.fillRect(width * 0.56, 0, width * 0.44, height);

        ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(grungeTex, 0, 0, width, height);
        ctx.restore();
      }

      const moonRadius = Math.max(
        12,
        Math.min(width, height) * 0.21 * lerp(1, 0.72, cameraZoomOut)
      );
      const moonColor = mixRgb([198, 24, 32], [249, 178, 206], smoothstep(0.26, 0.44, p));
      const moonAlpha = (1 - smoothstep(0.84, 0.94, p)) * 0.92;
      if (moonAlpha > 0.01) {
        const halo = ctx.createRadialGradient(
          cx,
          horizonY - 12,
          moonRadius * 0.15,
          cx,
          horizonY - 12,
          moonRadius * 1.45
        );
        halo.addColorStop(0, `rgba(255, 244, 248, ${(moonAlpha * 0.92).toFixed(2)})`);
        halo.addColorStop(0.45, `rgba(${moonColor.join(',')}, ${(moonAlpha * 0.65).toFixed(2)})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, horizonY - 12, moonRadius * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }

      drawSeigaihaWaves(ctx, width, horizonY, height, toMonoClimax);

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
              ? `rgba(235, 240, 245, ${(drop.alpha * rainStrength * 0.9).toFixed(2)})`
              : `rgba(186, 214, 255, ${(drop.alpha * rainStrength * 0.85).toFixed(2)})`;
          ctx.lineWidth = drop.width;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - drop.len * 0.34, y1 + drop.len);
          ctx.stroke();
        }
        ctx.restore();
      }

      const ribbonAlpha = 1 - smoothstep(0.76, 0.86, p);
      if (ribbonAlpha > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sec = now * 0.0015;
        const startX = cx - 22 * shrineScale;
        const startY = horizonY - 56 * shrineScale;

        for (let strand = 0; strand < 3; strand += 1) {
          const phase = strand * 0.42;
          ctx.beginPath();
          const steps = 46;
          for (let s = 0; s <= steps; s += 1) {
            const u = s / steps;
            const sway = Math.sin(u * Math.PI * 3.1 - sec * 2.1 + phase) * (48 + u * 52);
            const curlX = startX + sway * Math.sin(u * Math.PI * 0.92) + (strand - 1) * 3.5;
            const curlY = startY - u * Math.min(height * 0.48, 360) - Math.sin(u * 6) * 8;
            if (s === 0) ctx.moveTo(curlX, curlY);
            else ctx.lineTo(curlX, curlY);
          }

          ctx.strokeStyle =
            strand === 1
              ? `rgba(236, 254, 255, ${(ribbonAlpha * 0.9).toFixed(2)})`
              : `rgba(45, 212, 191, ${(ribbonAlpha * 0.42).toFixed(2)})`;
          ctx.lineWidth = strand === 1 ? 3.2 : 8.5;
          ctx.shadowColor = '#22D3EE';
          ctx.shadowBlur = strand === 1 ? 14 : 24;
          ctx.stroke();
        }

        ctx.shadowBlur = 10;
        for (let m = 0; m < sparkleMotes.length; m += 1) {
          const mote = sparkleMotes[m];
          const u = (((sec * 0.25 * mote.speed + mote.offset) % 1) + 1) % 1;
          const mx = startX + Math.sin(u * Math.PI * 3 - sec * 2 + m) * mote.amp * 2.2;
          const my = startY - u * Math.min(height * 0.46, 350);
          ctx.fillStyle = `rgba(165, 243, 252, ${((1 - u) * ribbonAlpha * 0.85).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(mx, my, mote.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const beamIntensity = smoothstep(0.79, 0.87, p);
      if (beamIntensity > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pillarHalfSpread = Math.min(width, height) * 0.145 * shrineScale;
        const beamW = lerp(18, 84, smoothstep(0.84, 0.94, p));

        for (const sign of [-1, 1]) {
          const bx = cx + sign * pillarHalfSpread;
          const beamGrad = ctx.createLinearGradient(bx - beamW, 0, bx + beamW, 0);
          beamGrad.addColorStop(0, 'rgba(220, 38, 38, 0)');
          beamGrad.addColorStop(0.28, `rgba(239, 68, 68, ${(beamIntensity * 0.52).toFixed(2)})`);
          beamGrad.addColorStop(0.5, `rgba(255, 240, 240, ${(beamIntensity * 0.95).toFixed(2)})`);
          beamGrad.addColorStop(0.72, `rgba(239, 68, 68, ${(beamIntensity * 0.52).toFixed(2)})`);
          beamGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');

          ctx.fillStyle = beamGrad;
          ctx.fillRect(bx - beamW, 0, beamW * 2, height);
        }
        ctx.restore();
      }

      drawClickRipples(ctx, stateRef, now);

      const whiteFlash = smoothstep(0.89, 0.96, p);
      if (whiteFlash > 0.01) {
        ctx.fillStyle = `rgba(255, 252, 248, ${whiteFlash.toFixed(3)})`;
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
  }, [isOpen, reducedMotion, videoMode, runId, dismissIntro]);

  const handleStageClick = useCallback(
    (e) => {
      if (e.target.closest('button')) return;

      const now = performance.now();
      stateRef.current.ripples.push({
        x: e.clientX || window.innerWidth / 2,
        y: e.clientY || window.innerHeight / 2,
        t0: now,
      });

      if (videoMode && videoRef.current) {
        const video = videoRef.current;
        if (video.muted) {
          video.muted = false;
          video.volume = 0.85;
          setIsMuted(false);
          setAudioActive(true);
          video.play().catch(() => {});
          return;
        }

        // Second click surges cleanly to Act 4 climax once loaded
        if (video.duration && Number.isFinite(video.duration)) {
          const climaxMark = video.duration * 0.8;
          if (video.currentTime < climaxMark) {
            video.currentTime = climaxMark;
          } else if (appLoadedRef.current) {
            dismissIntro();
          }
        }
        return;
      }

      // Fallback Canvas/SVG audio & stage advancement
      if (!audioRef.current) {
        audioRef.current = createShrineAudioController();
      }
      audioRef.current.startMelodyLoop();
      setIsMuted(false);
      setAudioActive(audioRef.current.isActive());

      const currentElapsed = now - stateRef.current.startTime + stateRef.current.boostOffsetMs;
      const currentP = clamp01(currentElapsed / FALLBACK_DURATION_MS);
      if (currentP < 0.82) {
        const targetProgress = currentP < 0.56 ? 0.58 : 0.82;
        const neededElapsed = targetProgress * FALLBACK_DURATION_MS;
        if (neededElapsed > currentElapsed) {
          stateRef.current.boostOffsetMs += neededElapsed - currentElapsed;
        }
      } else if (appLoadedRef.current) {
        dismissIntro();
      }
    },
    [videoMode, dismissIntro]
  );

  const toggleSound = useCallback(
    (e) => {
      e.stopPropagation();

      if (videoMode && videoRef.current) {
        const nextMuted = !isMuted;
        videoRef.current.muted = nextMuted;
        if (!nextMuted) {
          videoRef.current.volume = 0.85;
          videoRef.current.play().catch(() => {});
        }
        setIsMuted(nextMuted);
        setAudioActive(!nextMuted);
        return;
      }

      if (!audioRef.current) {
        audioRef.current = createShrineAudioController();
      }
      if (audioActive) {
        audioRef.current.stop();
        audioRef.current = createShrineAudioController();
        setIsMuted(true);
        setAudioActive(false);
      } else {
        audioRef.current.startMelodyLoop();
        setIsMuted(false);
        setAudioActive(audioRef.current.isActive());
      }
    },
    [videoMode, isMuted, audioActive]
  );

  const actNumber = useMemo(() => {
    if (progress < 0.28) return 1;
    if (progress < 0.56) return 2;
    if (progress < 0.8) return 3;
    return 4;
  }, [progress]);

  const zoomOut = smoothstep(0.8, 0.94, progress);
  const shrineScale = reducedMotion ? 1 : lerp(1, 0.34, zoomOut);
  const gridOpacity = reducedMotion
    ? 0.25
    : smoothstep(0.55, 0.64, progress) * (1 - smoothstep(0.8, 0.87, progress));
  const leftTextProgress = clamp01((progress - 0.03) / 0.32);
  const rightTextProgress = clamp01((progress - 0.36) / 0.32);
  const climaxTitleOpacity = reducedMotion
    ? 0
    : smoothstep(0.81, 0.87, progress) * (1 - smoothstep(0.95, 0.99, progress));

  const contextValue = useMemo(
    () => ({ isOpen, replayIntro, dismissIntro }),
    [isOpen, replayIntro, dismissIntro]
  );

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
          {/* Ambient Crimson/Obsidian backdrop for portrait video framing */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(196,24,30,0.22),#030203_72%)]"
          />

          {videoMode && !reducedMotion ? (
            <>
              {/* Exact Pixel-Perfect Torii Shrine Intro Cinema Video */}
              <video
                key={runId}
                ref={videoRef}
                data-testid="torii-intro-video"
                src={VIDEO_SRC}
                autoPlay
                muted={isMuted}
                playsInline
                preload="auto"
                onError={() => setVideoMode(false)}
                onEnded={() => dismissIntro()}
                className="pointer-events-none relative z-[1] h-full w-full object-contain md:object-cover"
              />

              {/* Subtle Interactive Click Shockwave Canvas Over Video */}
              <canvas
                ref={rippleCanvasRef}
                className="pointer-events-none fixed inset-0 z-[4] block h-full w-full"
              />

              {/* Screen-reader narrative equivalent while video paints the calligraphy visually */}
              <span className="sr-only">
                平和な森で魔法の笛を見つけた少女 · そこで彼女に秘められた才能が発揮され ·
                光の女神となる
              </span>
            </>
          ) : (
            <>
              {/* Procedural Canvas & Vector Fallback (for JSDOM / reduced-motion / non-MP4 builds) */}
              <canvas
                ref={fallbackCanvasRef}
                className="pointer-events-none absolute inset-0 block h-full w-full"
              />

              <svg
                viewBox="0 0 1440 360"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 z-[2] h-[38vh] w-full -translate-y-1/2"
                style={{
                  opacity: reducedMotion ? 0.92 : 1 - smoothstep(0.93, 0.98, progress),
                  transform: `translateY(-50%) scaleY(${lerp(1, 0.56, zoomOut)})`,
                }}
              >
                <path
                  d="M0,180 C110,176 210,116 335,112 C445,108 530,164 625,176 C680,180 760,180 815,176 C910,164 995,108 1105,112 C1230,116 1330,176 1440,180 C1330,184 1230,244 1105,248 C995,252 910,196 815,184 C760,180 680,180 625,184 C530,196 445,252 335,248 C210,244 110,184 0,180 Z"
                  fill="#070507"
                />
              </svg>

              {gridOpacity > 0.01 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center"
                  style={{ opacity: gridOpacity }}
                >
                  <div className="relative h-[86vh] w-[min(92vw,760px)]">
                    {[12, 18, 24, 30].map((topPct, idx) => (
                      <div
                        key={topPct}
                        className="absolute inset-x-[12%] h-[1.5px] bg-gradient-to-r from-transparent via-[#FFE4EE] to-transparent shadow-[0_0_12px_rgba(249,168,212,0.9)]"
                        style={{
                          top: `${topPct}%`,
                          insetInline: `${8 + idx * 4}%`,
                        }}
                      />
                    ))}
                    {[6, 10, 14].map((offsetPct) => (
                      <div key={`pair-${offsetPct}`}>
                        <div
                          className="absolute inset-y-[10%] w-[1.5px] bg-gradient-to-b from-transparent via-[#FFE4EE] to-transparent shadow-[0_0_12px_rgba(249,168,212,0.85)]"
                          style={{ left: `${offsetPct}%` }}
                        />
                        <div
                          className="absolute inset-y-[10%] w-[1.5px] bg-gradient-to-b from-transparent via-[#FFE4EE] to-transparent shadow-[0_0_12px_rgba(249,168,212,0.85)]"
                          style={{ right: `${offsetPct}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none relative z-[4] flex items-center justify-center"
                style={{
                  transform: `scale(${shrineScale.toFixed(3)})`,
                  opacity: 1 - smoothstep(0.92, 0.98, progress),
                }}
              >
                <div className="relative flex flex-col items-center">
                  <svg
                    viewBox="0 0 420 520"
                    className="h-[88vh] max-h-[820px] min-h-[380px] w-auto overflow-visible"
                  >
                    <defs>
                      <filter id="toriiCrimsonGlow" x="-40%" y="-40%" width="180%" height="180%">
                        <feDropShadow
                          dx="0"
                          dy="0"
                          stdDeviation="6"
                          floodColor="#FF2424"
                          floodOpacity="0.95"
                        />
                        <feDropShadow
                          dx="0"
                          dy="0"
                          stdDeviation="16"
                          floodColor="#DC2626"
                          floodOpacity="0.68"
                        />
                      </filter>
                    </defs>

                    <g filter="url(#toriiCrimsonGlow)">
                      <rect
                        x="94"
                        y="112"
                        width="24"
                        height="400"
                        fill="#0A0405"
                        stroke="#FF2A2A"
                        strokeWidth="2.6"
                      />
                      <rect
                        x="302"
                        y="112"
                        width="24"
                        height="400"
                        fill="#0A0405"
                        stroke="#FF2A2A"
                        strokeWidth="2.6"
                      />
                      <rect
                        x="60"
                        y="142"
                        width="300"
                        height="18"
                        rx="2"
                        fill="#0A0405"
                        stroke="#FF2A2A"
                        strokeWidth="2.4"
                      />
                      <rect
                        x="198"
                        y="94"
                        width="24"
                        height="48"
                        fill="#0A0405"
                        stroke="#FF2A2A"
                        strokeWidth="2.2"
                      />
                      <path
                        d="M12,48 L72,82 L348,82 L408,48 L384,96 Q210,118 36,96 Z"
                        fill="#0A0405"
                        stroke="#FF2A2A"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                    </g>
                  </svg>

                  <div
                    className="absolute top-[28%] h-[42%] w-[46%]"
                    style={{
                      animation: reducedMotion
                        ? undefined
                        : 'shrineMaidenFloat 4.2s ease-in-out infinite',
                    }}
                  >
                    <ShrineMaidenFallbackArtwork />
                  </div>
                </div>
              </div>

              {leftTextProgress < 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[7%] top-0 z-[5] sm:left-[15%]"
                  style={{
                    writingMode: 'vertical-rl',
                    textOrientation: 'upright',
                    transform: `translateY(${lerp(82, -32, leftTextProgress)}vh)`,
                    opacity: reducedMotion
                      ? 0.92
                      : Math.max(0.28, Math.sin(clamp01(leftTextProgress + 0.08) * Math.PI)),
                    textShadow: '0 2px 12px rgba(0, 0, 0, 0.96), 0 0 18px rgba(255, 68, 68, 0.42)',
                  }}
                >
                  <span className="text-xl font-semibold tracking-[0.28em] text-[#FAF6EC] sm:text-2xl md:text-3xl">
                    平和な森で魔法の笛を見つけた少女
                  </span>
                </div>
              )}

              {rightTextProgress > 0 && rightTextProgress < 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[7%] top-0 z-[5] sm:right-[15%]"
                  style={{
                    writingMode: 'vertical-rl',
                    textOrientation: 'upright',
                    transform: `translateY(${lerp(92, -32, rightTextProgress)}vh)`,
                    opacity: Math.sin(rightTextProgress * Math.PI),
                    textShadow: '0 2px 12px rgba(0, 0, 0, 0.96), 0 0 18px rgba(147, 197, 253, 0.5)',
                  }}
                >
                  <span className="text-xl font-semibold tracking-[0.28em] text-[#FAF6EC] sm:text-2xl md:text-3xl">
                    そこで彼女に秘められた才能が発揮され
                  </span>
                </div>
              )}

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
                      textShadow:
                        '0 0 14px rgba(255, 36, 36, 0.98), 0 0 34px rgba(239, 68, 68, 0.88)',
                    }}
                    className="text-4xl font-black tracking-[0.22em] text-[#0B0608] sm:text-6xl md:text-7xl"
                  >
                    光の女神となる
                  </div>
                </div>
              )}
            </>
          )}

          {/* White-Out Optical Blast Curtain During Exit */}
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-[7] bg-white transition-opacity duration-500 ${
              closingFlash || (videoMode && progress >= 0.94) ? 'opacity-100' : 'opacity-0'
            }`}
          />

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
                  ? `Awakening Codex · ${Math.round(progress * 100)}%`
                  : `Loading World · ${Math.round(progress * 100)}%`}
              </span>

              <span className="hidden text-white/40 sm:inline">•</span>

              <button
                type="button"
                onClick={toggleSound}
                aria-label={
                  audioActive || (videoMode && !isMuted)
                    ? 'Mute shrine flute audio'
                    : 'Play shrine flute audio'
                }
                className="inline-flex items-center gap-1 rounded border border-white/25 bg-black/65 px-2.5 py-0.5 text-[10px] tracking-wider text-[#FAF6EC] transition hover:border-[#5EEAD4] hover:text-[#5EEAD4]"
              >
                {audioActive || (videoMode && !isMuted) ? (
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
