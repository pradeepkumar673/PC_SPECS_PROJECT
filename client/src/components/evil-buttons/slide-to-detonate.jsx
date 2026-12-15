"use client";;
import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  forest: {
    // Deep forest recessed track: obsidian-moss surface, antique-gold hairline, crisp inner shadow.
    track: cn(
      "bg-linear-to-b from-[#0E1A13] to-[#132219] border border-[#AA8950]/55",
      "shadow-[inset_0_2px_7px_rgba(0,0,0,0.68),inset_0_0_0_1px_rgba(170,137,80,0.12),0_1px_0_rgba(250,246,236,0.08)]",
      "transition-[border-color,box-shadow] duration-200",
      "data-[state=sliding]:border-[#AA8950]/85",
      "data-[armed=true]:border-[#E9A6B7]/85 data-[armed=true]:shadow-[inset_0_2px_7px_rgba(0,0,0,0.55),0_0_14px_-2px_rgba(233,166,183,0.32)]",
      "data-[state=success]:border-[#E9A6B7] data-[state=success]:shadow-[0_0_20px_-3px_rgba(233,166,183,0.48)]",
    ),
    trail:
      "from-[#AA8950]/20 via-[#AA8950]/55 to-[#E9A6B7]/75 group-data-armed/slide:to-[#F4C8D2]/90 group-data-[state=success]/slide:from-[#294C36]/80 group-data-[state=success]/slide:via-[#AA8950]/65 group-data-[state=success]/slide:to-[#E9A6B7]/85",
    handle: cn(
      "text-[#FAF6EC]",
      // Raised brass-rimmed forest medallion with crisp top specular lip.
      "bg-linear-to-b from-[#2E573E] to-[#1A3123] shadow-[0_0_0_1.5px_rgba(170,137,80,0.88),inset_0_1px_0_rgba(250,246,236,0.28),0_3px_8px_rgba(0,0,0,0.55)]",
      // Armed: blooms into bright sakura-blossom glow.
      "data-armed:bg-linear-to-b data-armed:from-[#F4C8D2] data-armed:to-[#E9A6B7] data-armed:text-[#14231B] data-armed:shadow-[0_0_0_1.5px_#FAF6EC,0_0_18px_2px_rgba(233,166,183,0.58)]",
      // Success: luminous sakura check seal.
      "data-[state=success]:bg-linear-to-b data-[state=success]:from-[#E9A6B7] data-[state=success]:to-[#D88299] data-[state=success]:text-[#14231B] data-[state=success]:shadow-[0_0_0_1.5px_#FAF6EC,0_0_20px_rgba(233,166,183,0.65)]",
      "focus-visible:ring-[#E9A6B7]/85 focus-visible:ring-offset-[#0E1A13]",
    ),
    shimmer: "244 232 206",
  },
  dark: {
    // Recessed track: dark hairline, faint inner ring, soft inner shadow from the top.
    track:
      "bg-[#1c1c1c] shadow-[0_0_0_1px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.05),inset_0_2px_6px_rgb(0_0_0/0.5),0_1px_0_rgb(255_255_255/0.04)]",
    trail:
      "from-white/0 to-white/12 group-data-armed/slide:to-white/20 group-data-[state=success]/slide:to-white/20",
    handle: cn(
      "text-neutral-50/70",
      // Raised handle: graded dark surface, hairline ring, top highlight, soft drop.
      "bg-linear-to-b from-[#3a3a3a] to-[#2a2a2a] shadow-[0_0_0_1px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.06),inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.3),0_4px_10px_-2px_rgb(0_0_0/0.5)]",
      // Armed: the handle lights up with a soft white glow.
      "data-armed:text-neutral-50 data-armed:shadow-[0_0_0_1px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.18),inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.3),0_0_16px_-2px_rgb(255_255_255/0.35)]",
      "data-[state=success]:text-neutral-50",
      "focus-visible:ring-white/40 focus-visible:ring-offset-[#1c1c1c]",
    ),
    shimmer: "250 250 250",
  },
  light: {
    // Recessed track: light hairline, soft inner shadow from the top, white lip below.
    track:
      "bg-neutral-100 shadow-[0_0_0_1px_rgb(0_0_0/0.08),inset_0_1px_3px_rgb(0_0_0/0.08),inset_0_0_0_1px_rgb(0_0_0/0.02),0_1px_0_rgb(255_255_255/0.9)]",
    trail:
      "from-black/0 to-black/8 group-data-armed/slide:to-black/14 group-data-[state=success]/slide:to-black/14",
    handle: cn(
      "text-neutral-500",
      // Raised handle: white face, hairline ring, top highlight, soft drop.
      "bg-linear-to-b from-white to-neutral-50 shadow-[0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_0_rgb(255_255_255),0_1px_2px_rgb(0_0_0/0.1),0_4px_10px_-2px_rgb(0_0_0/0.12)]",
      // Armed: the ring darkens and a soft shadow halo gathers around it.
      "data-armed:text-neutral-900 data-armed:shadow-[0_0_0_1px_rgb(0_0_0/0.22),inset_0_1px_0_rgb(255_255_255),0_1px_2px_rgb(0_0_0/0.12),0_0_14px_-2px_rgb(0_0_0/0.22)]",
      "data-[state=success]:text-neutral-900",
      "focus-visible:ring-black/25 focus-visible:ring-offset-neutral-100",
    ),
    shimmer: "23 23 23",
  },
};

const HANDLE = 40;
const TRACK_PADDING = 4;
/** Keyboard step as a fraction of the track. */
const KEY_STEP = 0.1;
/** Farthest in px the handle stretches when pulled back past the start. */
const PULL_BACK = 10;

const SNAP_BACK = { type: "spring", stiffness: 520, damping: 34, mass: 0.7 };
const SNAP_END = { type: "spring", stiffness: 700, damping: 40 };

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
    type: "spring",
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

const CheckIcon = ({
  className
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("size-4", className)}
    aria-hidden
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const SlideToDetonate = React.forwardRef((
  {
    children,
    label = "Slide to detonate",
    onConfirm,
    threshold = 0.9,
    resetAfter = 1600,
    resistance = 0.35,
    smoothness = 0.4,
    variant = "dark",
    className,
    disabled,
    onPointerDown,
    onKeyDown,
    onBlur,
    ...props
  },
  ref,
) => {
  const reduceMotion = useReducedMotion();

  const trackRef = React.useRef(null);
  const resetTimeoutRef = React.useRef(null);
  const controlsRef = React.useRef(null);
  // Pointer x at which the handle would sit at the start of the track.
  const originRef = React.useRef(0);
  const armedRef = React.useRef(false);
  const draggingRef = React.useRef(false);

  const [state, setState] = React.useState("idle");
  const [armed, setArmed] = React.useState(false);
  const [range, setRange] = React.useState(0);
  const [percent, setPercent] = React.useState(0);

  const x = useMotionValue(0);
  const progress = useTransform(() => (range > 0 ? clamp01(x.get() / range) : 0));
  const labelOpacity = useTransform(progress, [0, 0.6], [1, 0]);
  const trailWidth = useTransform(() => Math.max(0, x.get()) + HANDLE);
  const trailOpacity = useTransform(progress, [0, 0.15, 1], [0, 0.55, 1]);

  const safeThreshold = clamp01(threshold);
  const isSuccess = state === "success";
  const locked = disabled || isSuccess;
  const labelText = children ?? label;
  const styles = VARIANTS[variant];

  const measure = React.useCallback(() => {
    const node = trackRef.current;
    if (!node) return;
    setRange(Math.max(0, node.clientWidth - HANDLE - TRACK_PADDING * 2));
  }, []);

  React.useEffect(() => {
    measure();
    const node = trackRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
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
    [],
  );

  // Mirror progress into a coarse percentage for aria-valuenow without re-rendering every frame.
  React.useEffect(
    () =>
      progress.on("change", (value) => {
        setPercent((current) => {
          const next = Math.round(value * 100);
          return current === next ? current : next;
        });
      }),
    [progress],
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
    // A tiny tick on phones when the fuse arms.
    if (next) navigator.vibrate?.(8);
  };

  const fire = () => {
    setArmedState(false);
    setState("success");
    moveTo(range, SNAP_END);
    onConfirm?.();
    if (resetAfter > 0) {
      resetTimeoutRef.current = window.setTimeout(() => {
        resetTimeoutRef.current = null;
        setState("idle");
        moveTo(0, SNAP_BACK);
      }, resetAfter);
    }
  };

  const release = () => {
    if (armedRef.current) {
      fire();
    } else {
      setState("idle");
      moveTo(0, SNAP_BACK);
    }
  };

  const handlePointerDown = (event) => {
    onPointerDown?.(event);
    if (locked || range <= 0 || event.defaultPrevented) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    // Start from wherever the handle currently is, mapped back into pointer space.
    const current = clamp01(x.get() / range);
    originRef.current = event.clientX - unresist(current, resistance) * range;
    draggingRef.current = true;
    setState("sliding");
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
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = current + KEY_STEP;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = current - KEY_STEP;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 1;
    if (next === null) return;

    event.preventDefault();
    next = clamp01(next);
    if (next >= safeThreshold) {
      fire();
      return;
    }
    setState(next > 0 ? "sliding" : "idle");
    moveTo(next * range, followSpring(smoothness));
  };

  const handleBlur = (event) => {
    onBlur?.(event);
    // Keyboard progress doesn't linger once focus leaves.
    if (!isSuccess && x.get() !== 0) {
      setArmedState(false);
      setState("idle");
      moveTo(0, SNAP_BACK);
    }
  };

  return (
    <div
      ref={trackRef}
      data-state={state}
      data-armed={armed || undefined}
      className={cn(
        "group/slide relative flex h-12 w-full min-w-0 items-center overflow-hidden rounded-full select-none",
        styles.track,
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      {/* Trail that fills in behind the handle. */}
      <motion.span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1 bottom-1 left-1 rounded-full bg-linear-to-r",
          styles.trail,
        )}
        style={{ width: trailWidth, opacity: trailOpacity }}
      />

      {/* Right-end target notch so the fuse destination reads intuitively at rest. */}
      {!isSuccess && variant === "forest" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 flex items-center gap-1.5 text-[10px] font-semibold tracking-widest text-[#E9A6B7]/75 uppercase transition-opacity duration-200 group-data-[state=sliding]/slide:opacity-40"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#E9A6B7]/80 shadow-[0_0_6px_rgba(233,166,183,0.75)]" />
        </span>
      )}

      {/* Label centered cleanly across the track with silky full-phrase readability. */}
      <span
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center text-xs sm:text-sm font-semibold tracking-wide",
          isSuccess ? "pr-12 pl-4" : "pr-8 pl-12",
        )}
      >
        {isSuccess ? (
          <motion.span
            initial={reduceMotion ? false : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="text-[#FAF6EC] drop-shadow-[0_1px_2px_rgba(14,26,19,0.85)]"
          >
            Blossom Surge Released
          </motion.span>
        ) : (
          <motion.span
            style={{
              opacity: labelOpacity,
              backgroundImage: `linear-gradient(90deg, rgb(${styles.shimmer} / 0.78) 0%, rgb(${styles.shimmer} / 0.78) 32%, rgb(${styles.shimmer} / 1) 50%, rgb(${styles.shimmer} / 0.78) 68%, rgb(${styles.shimmer} / 0.78) 100%)`,
              backgroundSize: "220% 100%",
            }}
            // Smooth continuous shimmer sweep without dimming the surrounding characters.
            animate={
              reduceMotion || disabled
                ? { backgroundPosition: "50% 0" }
                : { backgroundPosition: ["180% 0", "-80% 0"] }
            }
            transition={{ duration: 3.1, ease: "linear", repeat: Infinity }}
            className="bg-clip-text text-transparent"
          >
            {labelText}
          </motion.span>
        )}
      </span>

      {/* Draggable handle. */}
      <motion.button
        ref={ref}
        type="button"
        role="slider"
        aria-label={typeof labelText === "string" ? labelText : "Slide to confirm"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isSuccess ? 100 : percent}
        aria-valuetext={isSuccess ? "Confirmed" : `${percent}%`}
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
          "absolute top-1 left-1 z-10 inline-flex size-10 touch-none items-center justify-center rounded-full outline-none",
          "transition-[color,filter,box-shadow] duration-200 hover:brightness-110",
          "focus-visible:ring-2 focus-visible:ring-offset-2",
          styles.handle,
          locked ? "cursor-default" : "cursor-grab data-[state=sliding]:cursor-grabbing",
          disabled && "cursor-not-allowed",
        )}
        {...props}
      >
        {isSuccess ? <CheckIcon /> : <ChevronsIcon />}
      </motion.button>
    </div>
  );
});

SlideToDetonate.displayName = "SlideToDetonate";

export default SlideToDetonate;
