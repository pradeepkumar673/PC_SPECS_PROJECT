/**
 * Zero-dependency Web Audio synthesizer for the Torii Shrine Intro.
 * Plays a gentle Japanese Hirajoshi flute phrase + crystalline shimmer chime on user interaction,
 * failing safely in headless or restricted audio environments.
 */

const HIRAJOSHI_FREQS = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33]; // D4, E4, F4, A4, Bb4, D5

export function createShrineAudioController() {
  let ctx = null;
  let masterGain = null;
  let active = false;
  let stepTimer = null;

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.18;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function triggerFluteNote(freq, durationSec = 0.85, level = 0.24) {
    const audio = ensureContext();
    if (!audio || !masterGain) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const harmonic = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const env = audio.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(level, now + 0.08);
    env.gain.exponentialRampToValueAtTime(level * 0.65, now + durationSec * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    harmonic.connect(filter);
    filter.connect(env);
    env.connect(masterGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + durationSec + 0.05);
    harmonic.stop(now + durationSec + 0.05);
  }

  function triggerClickChime() {
    const audio = ensureContext();
    if (!audio || !masterGain) return;
    triggerFluteNote(587.33, 0.7, 0.26);
    setTimeout(() => triggerFluteNote(880.0, 0.9, 0.14), 95);
  }

  function triggerClimaxBloom() {
    const audio = ensureContext();
    if (!audio || !masterGain) return;
    triggerFluteNote(440.0, 1.35, 0.22);
    triggerFluteNote(587.33, 1.45, 0.2);
    triggerFluteNote(880.0, 1.6, 0.14);
  }

  function startMelodyLoop() {
    if (active) {
      triggerClickChime();
      return;
    }
    const audio = ensureContext();
    if (!audio) return;
    active = true;

    const pattern = [0, 3, 4, 3, 2, 0, 5, 3];
    let idx = 0;

    triggerFluteNote(HIRAJOSHI_FREQS[pattern[idx]], 0.9, 0.24);
    idx = (idx + 1) % pattern.length;

    stepTimer = window.setInterval(() => {
      if (!active) return;
      triggerFluteNote(HIRAJOSHI_FREQS[pattern[idx]], 0.92, 0.2);
      idx = (idx + 1) % pattern.length;
    }, 640);
  }

  function stop() {
    active = false;
    if (stepTimer !== null) {
      window.clearInterval(stepTimer);
      stepTimer = null;
    }
    if (ctx && ctx.state !== 'closed') {
      if (masterGain) {
        try {
          const now = ctx.currentTime;
          masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        } catch {
          // Ignore exponential ramp edge errors on closing context
        }
      }
      setTimeout(() => {
        if (ctx && ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }, 280);
    }
  }

  return {
    startMelodyLoop,
    triggerClickChime,
    triggerClimaxBloom,
    stop,
    isActive: () => active,
  };
}
