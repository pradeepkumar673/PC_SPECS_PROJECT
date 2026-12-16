'use client';
import * as React from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { cn } from '@/lib/utils';
import { syncSakugaTheme } from '../ui/sakugaFXBridge.js';

const VARIANTS = {
  dark: {
    // Recessed track: dark hairline, faint inner ring, soft inner shadow from the top.
    track:
      'bg-[#1c1c1c] shadow-[0_0_0_1px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.05),inset_0_2px_6px_rgb(0_0_0/0.5),0_1px_0_rgb(255_255_255/0.04)]',
    trail:
      'from-white/0 to-white/12 group-data-armed/slide:to-white/20 group-data-[state=success]/slide:to-white/20',
    handle: cn(
      'text-neutral-50/70',
      // Raised handle: graded dark surface, hairline ring, top highlight, soft drop.
      'bg-linear-to-b from-[#3a3a3a] to-[#2a2a2a] shadow-[0_0_0_1px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.06),inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.3),0_4px_10px_-2px_rgb(0_0_0/0.5)]',
      // Armed: the handle lights up with a soft white glow.
      'data-armed:text-neutral-50 data-armed:shadow-[0_0_0_1px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.18),inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.3),0_0_16px_-2px_rgb(255_255_255/0.35)]',
      'data-[state=success]:text-neutral-50',
      'focus-visible:ring-white/40 focus-visible:ring-offset-[#1c1c1c]'
    ),
    shimmer: '250 250 250',
  },
  light: {
    // Recessed track: light hairline, soft inner shadow from the top, white lip below.
    track:
      'bg-neutral-100 shadow-[0_0_0_1px_rgb(0_0_0/0.08),inset_0_1px_3px_rgb(0_0_0/0.08),inset_0_0_0_1px_rgb(0_0_0/0.02),0_1px_0_rgb(255_255_255/0.9)]',
    trail:
      'from-black/0 to-black/8 group-data-armed/slide:to-black/14 group-data-[state=success]/slide:to-black/14',
    handle: cn(
      'text-neutral-500',
      // Raised handle: white face, hairline ring, top highlight, soft drop.
      'bg-linear-to-b from-white to-neutral-50 shadow-[0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_0_rgb(255_255_255),0_1px_2px_rgb(0_0_0/0.1),0_4px_10px_-2px_rgb(0_0_0/0.12)]',
      // Armed: the ring darkens and a soft shadow halo gathers around it.
      'data-armed:text-neutral-900 data-armed:shadow-[0_0_0_1px_rgb(0_0_0/0.22),inset_0_1px_0_rgb(255_255_255),0_1px_2px_rgb(0_0_0/0.12),0_0_14px_-2px_rgb(0_0_0/0.22)]',
      'data-[state=success]:text-neutral-900',
      'focus-visible:ring-black/25 focus-visible:ring-offset-neutral-100'
    ),
    shimmer: '23 23 23',
  },
};

const HANDLE = 40;
const TRACK_PADDING = 4;
/** Keyboard step as a fraction of the track. */
const KEY_STEP = 0.1;
/** Farthest in px the handle stretches when pulled back past the start. */
const PULL_BACK = 10;

const SNAP_BACK = { type: 'spring', stiffness: 520, damping: 34, mass: 0.7 };
const SNAP_END = { type: 'spring', stiffness: 700, damping: 40 };

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** Pointer travel (0-1) to handle travel (0-1); resistance bends the curve so the end is heavier. */
function resist(t, resistance) {
  return Math.pow(t, 1 + resistance * 1.5);
}

function unresist(t, resistance) {
  return Math.pow(t, 1 / (1 + resistance * 1.5));
}

/** Spring that follows the pointer: stiff and critically damped at 0, loose and floaty at 1. */
function followSpring(smoothness) {
  const s = clamp01(smoothness);
  return {
    type: 'spring',
    stiffness: 1400 - s * 1220,
    damping: 70 - s * 46,
    mass: 0.4 + s * 0.4,
  };
}

const ChevronsIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
    aria-hidden
  >
    <path d="m6 17 5-5-5-5" />
    <path d="m13 17 5-5-5-5" />
  </svg>
);

const CheckIcon = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('size-4', className)}
    aria-hidden
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const SlideToDetonate = React.forwardRef(
  (
    {
      children,
      label = 'Slide to detonate',
      onConfirm,
      threshold = 0.9,
      resetAfter = 1600,
      resistance = 0.35,
      smoothness = 0.4,
      variant = 'dark',
      className,
      disabled,
      onPointerDown,
      onKeyDown,
      onBlur,
      ...props
    },
    ref
  ) => {
    const reduceMotion = useReducedMotion();

    const trackRef = React.useRef(null);
    const handleNodeRef = React.useRef(null);
    const lastTrailFxRef = React.useRef(0);
    const resetTimeoutRef = React.useRef(null);
    const controlsRef = React.useRef(null);
    // Pointer x at which the handle would sit at the start of the track.
    const originRef = React.useRef(0);
    const armedRef = React.useRef(false);
    const draggingRef = React.useRef(false);

    const assignHandleRef = React.useCallback(
      (node) => {
        handleNodeRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    const emitSlideSakuga = React.useCallback(
      (kind) => {
        if (reduceMotion || typeof window === 'undefined') return;
        syncSakugaTheme();
        const fx = window.SakugaFX;
        const node = handleNodeRef.current;
        if (!fx || fx.calm || !node || typeof node.getBoundingClientRect !== 'function') return;

        const now = performance.now();
        if (kind === 'drag' && now - lastTrailFxRef.current < 75) return;
        lastTrailFxRef.current = now;

        const rect = node.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;
        const cx = rect.left + (window.scrollX || 0) + rect.width / 2;
        const cy = rect.top + (window.scrollY || 0) + rect.height / 2;

        try {
          if (kind === 'drag') {
            fx.puff?.(cx - 10, cy + 2, {
              size: 6,
              n: 2,
              vx: -45,
              vy: -16,
              life: 0.38,
            });
            fx.lines?.(cx - 12, cy, {
              n: 2,
              dir: Math.PI,
              len: 20,
              spread: 5,
              life: 0.22,
            });
          } else if (kind === 'armed') {
            fx.ticks?.(cx, cy - rect.height * 0.52, {
              dir: -Math.PI / 2,
              n: 4,
              r: 4,
              len: 14,
              fan: 0.58,
              life: 0.28,
            });
            fx.kira?.(cx, cy - rect.height * 0.62, { r: 12, life: 0.45 });
          } else if (kind === 'detonate') {
            fx.burst?.(cx, cy, { r: 68, spikes: 16, life: 0.36 });
            fx.shards?.(cx, cy, {
              n: 12,
              speed: 250,
              size: 7.5,
              life: 0.65,
              arc: 6.28,
              grav: 240,
            });
            fx.kira?.(cx, cy, { r: 16, life: 0.55 });
          }
        } catch {
          // Graceful no-op in non-DOM test environments
        }
      },
      [reduceMotion]
    );

    const [state, setState] = React.useState('idle');
    const [armed, setArmed] = React.useState(false);
    const [range, setRange] = React.useState(0);
    const [percent, setPercent] = React.useState(0);

    const x = useMotionValue(0);
    const progress = useTransform(() => (range > 0 ? clamp01(x.get() / range) : 0));
    const labelOpacity = useTransform(progress, [0, 0.6], [1, 0]);
    const trailWidth = useTransform(() => Math.max(0, x.get()) + HANDLE);
    const trailOpacity = useTransform(progress, [0, 0.15, 1], [0, 0.55, 1]);

    const safeThreshold = clamp01(threshold);
    const isSuccess = state === 'success';
    const locked = disabled || isSuccess;
    const labelText = children ?? label;
    const styles = VARIANTS[variant] ?? VARIANTS.dark;

    const measure = React.useCallback(() => {
      const node = trackRef.current;
      if (!node) return;
      setRange(Math.max(0, node.clientWidth - HANDLE - TRACK_PADDING * 2));
    }, []);

    React.useEffect(() => {
      measure();
      const node = trackRef.current;
      if (!node || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }, [measure]);

    React.useEffect(
      () => () => {
        controlsRef.current?.stop();
        if (resetTimeoutRef.current !== null) {
          window.clearTimeout(resetTimeoutRef.current);
        }
      },
      []
    );

    // Mirror progress into a coarse percentage for aria-valuenow without re-rendering every frame.
    React.useEffect(
      () =>
        progress.on('change', (value) => {
          setPercent((current) => {
            const next = Math.round(value * 100);
            return current === next ? current : next;
          });
        }),
      [progress]
    );

    const moveTo = (to, transition) => {
      controlsRef.current?.stop();
      if (!transition || reduceMotion) {
        x.set(to);
        return;
      }
      controlsRef.current = animate(x, to, transition);
    };

    const setArmedState = (next) => {
      if (armedRef.current === next) return;
      armedRef.current = next;
      setArmed(next);
      // A tiny tick on phones + Sakuga arming spark when the fuse arms.
      if (next) {
        navigator.vibrate?.(8);
        emitSlideSakuga('armed');
      }
    };

    const fire = () => {
      setArmedState(false);
      setState('success');
      emitSlideSakuga('detonate');
      moveTo(range, SNAP_END);
      onConfirm?.();
      if (resetAfter > 0) {
        resetTimeoutRef.current = window.setTimeout(() => {
          resetTimeoutRef.current = null;
          setState('idle');
          moveTo(0, SNAP_BACK);
        }, resetAfter);
      }
    };

    const release = () => {
      if (armedRef.current) {
        fire();
      } else {
        setState('idle');
        moveTo(0, SNAP_BACK);
      }
    };

    const handlePointerDown = (event) => {
      onPointerDown?.(event);
      if (locked || range <= 0 || event.defaultPrevented) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      event.currentTarget.setPointerCapture(event.pointerId);
      // Start from wherever the handle currently is, mapped back into pointer space.
      const current = clamp01(x.get() / range);
      originRef.current = event.clientX - unresist(current, resistance) * range;
      draggingRef.current = true;
      setState('sliding');
    };

    const handlePointerMove = (event) => {
      if (!draggingRef.current || range <= 0) return;

      const raw = event.clientX - originRef.current;
      let next;
      if (raw < 0) {
        // Rubber-band a little when pulled back past the start.
        next = -PULL_BACK * (1 - 1 / (1 + -raw / 60));
      } else {
        next = resist(clamp01(raw / range), resistance) * range;
      }

      moveTo(next, smoothness > 0 ? followSpring(smoothness) : null);
      if (next > 6) emitSlideSakuga('drag');
      setArmedState(next / range >= safeThreshold);
    };

    const handlePointerEnd = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      release();
    };

    const handleKeyDown = (event) => {
      onKeyDown?.(event);
      if (locked || range <= 0 || event.defaultPrevented) return;

      const current = clamp01(x.get() / range);
      let next = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = current + KEY_STEP;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = current - KEY_STEP;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = 1;
      if (next === null) return;

      event.preventDefault();
      next = clamp01(next);
      if (next >= safeThreshold) {
        fire();
        return;
      }
      setState(next > 0 ? 'sliding' : 'idle');
      if (next > 0) emitSlideSakuga('drag');
      moveTo(next * range, followSpring(smoothness));
    };

    const handleBlur = (event) => {
      onBlur?.(event);
      // Keyboard progress doesn't linger once focus leaves.
      if (!isSuccess && x.get() !== 0) {
        setArmedState(false);
        setState('idle');
        moveTo(0, SNAP_BACK);
      }
    };

    return (
      <div
        ref={trackRef}
        data-state={state}
        data-armed={armed || undefined}
        className={cn(
          'group/slide relative inline-flex h-12 min-w-72 items-center overflow-hidden rounded-full select-none',
          styles.track,
          disabled && 'cursor-not-allowed opacity-50',
          className
        )}
      >
        {/* Trail that fills in behind the handle. */}
        <motion.span
          aria-hidden
          className={cn(
            'pointer-events-none absolute top-1 bottom-1 left-1 rounded-full bg-linear-to-r',
            styles.trail
          )}
          style={{ width: trailWidth, opacity: trailOpacity }}
        />

        {/* Label centered in the free part of the track, right of the handle. Once detonated only the handle's check remains. */}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center pl-11 text-sm font-medium">
          {isSuccess ? null : (
            <motion.span
              style={{
                opacity: labelOpacity,
                backgroundImage: `linear-gradient(90deg, rgb(${styles.shimmer} / 0.4) 0%, rgb(${styles.shimmer} / 0.4) 40%, rgb(${styles.shimmer} / 0.95) 50%, rgb(${styles.shimmer} / 0.4) 60%, rgb(${styles.shimmer} / 0.4) 100%)`,
                backgroundSize: '250% 100%',
              }}
              // A slow shimmer sweeping toward the end, like "slide to unlock".
              animate={
                reduceMotion || disabled
                  ? { backgroundPosition: '50% 0' }
                  : { backgroundPosition: ['100% 0', '0% 0'] }
              }
              transition={{ duration: 2.6, ease: 'linear', repeat: Infinity }}
              className="bg-clip-text text-transparent"
            >
              {labelText}
            </motion.span>
          )}
        </span>

        {/* Draggable handle. */}
        <motion.button
          ref={assignHandleRef}
          type="button"
          role="slider"
          aria-label={typeof labelText === 'string' ? labelText : 'Slide to confirm'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={isSuccess ? 100 : percent}
          aria-valuetext={isSuccess ? 'Confirmed' : `${percent}%`}
          disabled={disabled}
          data-state={state}
          data-armed={armed || undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onLostPointerCapture={handlePointerEnd}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          style={{ x }}
          className={cn(
            'absolute top-1 left-1 z-10 inline-flex size-10 touch-none items-center justify-center rounded-full outline-none',
            'transition-[color,filter,box-shadow] duration-200 hover:brightness-110',
            'focus-visible:ring-2 focus-visible:ring-offset-2',
            styles.handle,
            locked ? 'cursor-default' : 'cursor-grab data-[state=sliding]:cursor-grabbing',
            disabled && 'cursor-not-allowed'
          )}
          {...props}
        >
          {isSuccess ? <CheckIcon /> : <ChevronsIcon />}
        </motion.button>
      </div>
    );
  }
);

SlideToDetonate.displayName = 'SlideToDetonate';

export default SlideToDetonate;
