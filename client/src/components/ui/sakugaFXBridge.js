import './sakugaRegistry.js';

let paletteSynced = false;
let delegationAttached = false;

/**
 * Harmonizes window.SakugaFX palette & CSS variables with our Dark Forest / Warm Parchment /
 * Antique Gold / Blossom Pink visual system while preserving all anime VFX geometry and physics.
 */
export function syncSakugaTheme() {
  if (typeof window === 'undefined' || paletteSynced) return;
  const fx = window.SakugaFX;
  if (!fx) return;

  try {
    if (fx.tune) {
      fx.tune.accent = '#E9A6B7';
      fx.tune.fxScale = 0.92;
      fx.tune.stiffness = 1.08;
    }
    if (fx.P) {
      fx.P.fill = '#FAF6EC';
      fx.P.shade = '#F4C8D2';
      fx.P.shadeDeep = '#AA8950';
      fx.P.line = '#203B2B';
      fx.P.ink = '#14231B';
      fx.P.accent = '#E9A6B7';
      fx.P.sfx = ['#14231B', '#FAF6EC'];
    }
    const root = document.documentElement?.style;
    if (root) {
      root.setProperty('--sk-card', '#FAF6EC');
      root.setProperty('--sk-ink', '#211F1B');
      root.setProperty('--sk-dim', '#5A5244');
      root.setProperty('--sk-soft', '#AA8950');
      root.setProperty('--sk-pri', '#203B2B');
      root.setProperty('--sk-pri-ink', '#FAF6EC');
      root.setProperty('--sk-acc', '#E9A6B7');
      root.setProperty('--sk-track', '#E5D7B9');
      root.setProperty('--sk-btn-line', '#AA8950');
      root.setProperty('--sk-alt-line', '#294C36');
      root.setProperty('--sk-tick', '#AA8950');
      root.setProperty('--sk-fill', '#294C36');
      root.setProperty('--sk-on-pri', '#FAF6EC');
    }
    paletteSynced = true;
  } catch {
    // Graceful no-op in non-DOM test environments
  }
}

function pulseSquash(el, strength = 'normal') {
  if (!el || typeof el.animate !== 'function') return;
  const scaleDown = strength === 'hero' ? 'scale(1.06, 0.91)' : 'scale(1.03, 0.95)';
  const scaleRebound = strength === 'hero' ? 'scale(0.97, 1.04)' : 'scale(0.99, 1.02)';
  try {
    el.animate(
      [
        { transform: 'scale(1, 1)' },
        { transform: scaleDown, offset: 0.25 },
        { transform: scaleRebound, offset: 0.65 },
        { transform: 'scale(1, 1)' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  } catch {
    // Web Animations API may be absent in unit-test jsdom
  }
}

/**
 * Triggers real canvas-drawn Sakuga VFX (spiky bursts, crystal shards, smoke puffs,
 * speed wedges, slashes, or sakura star sparkles) anchored cleanly to the target element.
 */
export function fireSakugaEffect(target, kind = 'primary') {
  if (
    typeof window === 'undefined' ||
    !target ||
    typeof target.getBoundingClientRect !== 'function'
  ) {
    return;
  }
  syncSakugaTheme();
  const fx = window.SakugaFX;
  if (!fx || fx.calm) return;

  const rect = target.getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return;
  const cx = rect.left + (window.scrollX || 0) + rect.width / 2;
  const cy = rect.top + (window.scrollY || 0) + rect.height / 2;
  const halfW = rect.width / 2;
  const halfH = rect.height / 2;

  try {
    if (kind === 'press') {
      fx.ticks?.(cx, cy - halfH - 4, {
        dir: -Math.PI / 2,
        n: 3,
        r: 4,
        len: 11,
        fan: 0.55,
        life: 0.24,
      });
      fx.lines?.(cx, cy + halfH + 4, { n: 2, dir: 0, len: 12, spread: 0.14, life: 0.2 });
      return;
    }

    if (kind === 'hero' || kind === 'primary' || kind === 'submit') {
      pulseSquash(target, 'hero');
      fx.burst?.(cx, cy, {
        r: Math.min(72, Math.max(42, rect.width * 0.42)),
        spikes: 13,
        life: 0.36,
      });
      fx.shards?.(cx, cy, { n: 8, speed: 210, size: 7, life: 0.65, arc: 6.28, grav: 260 });
      fx.puff?.(cx - halfW - 4, cy + halfH * 0.4, { size: 9, n: 4, vx: -36, vy: -18, life: 0.52 });
      fx.puff?.(cx + halfW + 4, cy + halfH * 0.4, { size: 9, n: 4, vx: 36, vy: -18, life: 0.52 });
      fx.kira?.(cx + halfW - 6, cy - halfH + 4, { r: 12, life: 0.65 });
      return;
    }

    if (kind === 'destructive' || kind === 'danger') {
      pulseSquash(target, 'hero');
      fx.slash?.(cx - halfW * 0.7, cy - 6, {
        len: Math.max(44, rect.width * 0.8),
        dir: 0.12,
        life: 0.32,
      });
      fx.burst?.(cx, cy, { r: 48, spikes: 11, life: 0.32 });
      fx.shards?.(cx, cy, { n: 7, speed: 230, size: 7, life: 0.55, arc: 6.28, grav: 280 });
      return;
    }

    if (kind === 'toggle' || kind === 'checkbox' || kind === 'radio') {
      pulseSquash(target, 'normal');
      fx.ticks?.(cx, cy - halfH - 2, {
        dir: -Math.PI / 2,
        n: 3,
        r: 4,
        len: 13,
        fan: 0.5,
        life: 0.32,
      });
      fx.kira?.(cx + halfW + 2, cy - halfH, { r: 10, life: 0.55 });
      fx.puff?.(cx, cy, { size: 7, n: 3, vx: 12, vy: -20, life: 0.4 });
      return;
    }

    if (kind === 'header' || kind === 'nav') {
      pulseSquash(target, 'hero');
      const burstRadius = Math.min(60, Math.max(36, rect.width * 0.45));
      fx.burst?.(cx, cy, {
        r: burstRadius,
        spikes: 14,
        life: 0.36,
      });
      fx.shards?.(cx, cy, { n: 7, speed: 205, size: 6.5, life: 0.58, arc: 6.28, grav: 240 });
      fx.puff?.(cx - halfW - 3, cy + halfH * 0.25, {
        size: 7.5,
        n: 4,
        vx: -28,
        vy: -14,
        life: 0.46,
      });
      fx.puff?.(cx + halfW + 3, cy + halfH * 0.25, {
        size: 7.5,
        n: 4,
        vx: 28,
        vy: -14,
        life: 0.46,
      });
      fx.donut?.(cx + 4, cy - halfH - 8, { r: 14, vx: 14, vy: -32, life: 0.65 });
      fx.ticks?.(cx + halfW * 0.45, cy - halfH - 2, {
        dir: -0.95,
        n: 3,
        r: 4,
        len: 14,
        fan: 0.4,
        life: 0.34,
      });
      fx.kira?.(cx + halfW - 4, cy - halfH + 2, { r: 11, life: 0.55 });
      return;
    }

    if (kind === 'tab') {
      pulseSquash(target, 'normal');
      fx.burst?.(cx, cy, { r: 36, spikes: 11, life: 0.28 });
      fx.shards?.(cx, cy, { n: 5, speed: 170, size: 5.5, life: 0.48, arc: 6.28, grav: 220 });
      fx.ticks?.(cx + halfW * 0.4, cy - 4, {
        dir: -0.9,
        n: 3,
        r: 4,
        len: 12,
        fan: 0.38,
        life: 0.32,
      });
      fx.kira?.(cx, cy + halfH, { r: 10, life: 0.48 });
      return;
    }

    if (kind === 'input') {
      fx.pebble?.(cx + halfW - 14, cy, { n: 2, size: 3.5, vx: 22, vy: -35, life: 0.35 });
      fx.kira?.(cx - halfW + 10, cy - halfH, { r: 7, life: 0.35 });
      return;
    }

    // Default interactive control (secondary / outline / CTA link / pagination / card button)
    pulseSquash(target, 'hero');
    fx.burst?.(cx, cy, {
      r: Math.min(62, Math.max(38, rect.width * 0.38)),
      spikes: 13,
      life: 0.34,
    });
    fx.shards?.(cx, cy, { n: 7, speed: 195, size: 6.5, life: 0.58, arc: 6.28, grav: 250 });
    fx.puff?.(cx - halfW - 3, cy + halfH * 0.3, { size: 8, n: 4, vx: -30, vy: -14, life: 0.48 });
    fx.puff?.(cx + halfW + 3, cy + halfH * 0.3, { size: 8, n: 4, vx: 30, vy: -14, life: 0.48 });
    fx.donut?.(cx, cy - halfH - 10, { r: 16, vx: 12, vy: -36, life: 0.7 });
    fx.ticks?.(cx + halfW * 0.35, cy - halfH * 0.2, {
      dir: -1.05,
      n: 3,
      r: 4,
      len: 14,
      fan: 0.42,
      life: 0.38,
    });
    fx.wob?.(cx - halfW - 4, cy, { dir: -1, r: 7, life: 0.26 });
    fx.kira?.(cx + halfW - 4, cy - halfH + 2, { r: 11, life: 0.55 });
  } catch {
    // Ignore benign canvas errors in headless environments
  }
}

/**
 * Triggers the SakugaTooltip manga speech-bubble entrance FX (puffs + speed ticks + hollow sfx)
 * synchronized with header navigation tooltips on hover or focus without the hover ring.
 */
export function fireSakugaTooltipPop(bubbleEl) {
  if (typeof window === 'undefined') {
    return () => {};
  }
  syncSakugaTheme();
  const fx = window.SakugaFX;
  if (!fx || fx.calm) return () => {};

  try {
    const timer = window.setTimeout(() => {
      if (!bubbleEl || typeof bubbleEl.getBoundingClientRect !== 'function') return;
      const c = bubbleEl.getBoundingClientRect();
      if (c.width === 0 && c.height === 0) return;
      const csx = window.scrollX || 0;
      const csy = window.scrollY || 0;
      const cx = c.left + csx + c.width / 2;
      const cy = c.top + csy + c.height / 2;

      fx.puff?.(cx - c.width / 2 - 6, cy - 6, { size: 7, n: 4, vx: -14, vy: -8, life: 0.7 });
      fx.puff?.(cx + c.width / 2 + 8, cy + 8, { size: 7, n: 4, vx: 14, vy: -5, life: 0.7 });
      fx.ticks?.(cx + c.width / 2 - 2, cy - c.height / 2 - 4, {
        dir: -1.0,
        n: 3,
        r: 4,
        len: 14,
        fan: 0.36,
        life: 0.45,
      });
      if (typeof fx.hollow === 'function' && typeof fx.sfx === 'function') {
        fx.sfx('kachi', cx + 4, cy + c.height / 2 + 18, {
          size: 74,
          rot: -0.06,
          life: 0.65,
          ...fx.hollow(),
        });
      }
    }, 105);

    return () => window.clearTimeout(timer);
  } catch {
    return () => {};
  }
}

/**
 * Triggers cheerful sakura sparkles and puff particles when any dropdown drops open.
 */
export function fireSakugaDropdownBurst(menuEl) {
  if (
    typeof window === 'undefined' ||
    !menuEl ||
    typeof menuEl.getBoundingClientRect !== 'function'
  ) {
    return;
  }
  syncSakugaTheme();
  const fx = window.SakugaFX;
  if (!fx || fx.calm) return;

  try {
    const r = menuEl.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    const sx = window.scrollX || 0;
    const sy = window.scrollY || 0;
    fx.kira?.(r.left + sx + 12, r.top + sy + 8, { r: 10, life: 0.55 });
    fx.kira?.(r.right + sx - 12, r.bottom + sy - 10, { r: 10, life: 0.62 });
    fx.puff?.(r.left + sx + r.width / 2, r.bottom + sy + 4, {
      size: 6,
      n: 4,
      vx: 0,
      vy: 16,
      life: 0.55,
    });
  } catch {
    // Non-blocking canvas FX fallback
  }
}

function classifyInteractiveElement(el) {
  if (!el || typeof el.matches !== 'function') return null;

  const variant = el.getAttribute?.('data-sakuga-variant');
  if (variant === 'destructive' || variant === 'danger') return 'destructive';
  if (variant === 'header') return 'header';
  if (variant === 'primary' || el.getAttribute?.('type') === 'submit') return 'primary';
  if (variant) return 'secondary';

  if (el.closest?.('header')) return 'header';

  const role = el.getAttribute?.('role');
  if (role === 'tab') return 'tab';
  if (role === 'switch' || role === 'checkbox' || role === 'radio') return 'toggle';
  if (role === 'slider') return 'primary';

  const tag = el.tagName;
  if (tag === 'INPUT') {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type === 'checkbox' || type === 'radio') return 'toggle';
    return 'input';
  }
  if (tag === 'SELECT') return 'toggle';
  if (tag === 'A') {
    return el.closest('nav') ? 'header' : 'secondary';
  }
  if (tag === 'BUTTON' || role === 'button') {
    const label = (el.textContent || el.getAttribute('aria-label') || '').toLowerCase();
    if (label.includes('delete') || label.includes('remove') || label.includes('reject')) {
      return 'destructive';
    }
    if (
      label.includes('check') ||
      label.includes('estimate') ||
      label.includes('generate') ||
      label.includes('save') ||
      label.includes('confirm') ||
      label.includes('create') ||
      label.includes('submit') ||
      label.includes('details')
    ) {
      return 'primary';
    }
    return 'secondary';
  }
  return null;
}

function isInsideNativeSakugaHost(event) {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
  return path.some((node) => node?.tagName && String(node.tagName).startsWith('SAKUGA-'));
}

/**
 * Installs delegated Sakuga VFX listeners across every clickable/interactive control in the app.
 * Controls inside native <sakuga-*> custom elements are skipped so their built-in shadow VFX never double-fire.
 */
export function attachGlobalSakugaDelegation() {
  if (typeof document === 'undefined' || delegationAttached) return () => {};
  syncSakugaTheme();

  const SELECTOR =
    'button:not(:disabled), a[href], [role="button"]:not([aria-disabled="true"]), [role="tab"], [role="option"], [role="menuitem"], [role="switch"], [role="checkbox"], [role="radio"], [role="slider"], select:not(:disabled)';

  const onPointerDown = (event) => {
    if (isInsideNativeSakugaHost(event)) return;
    const target = event.target?.closest?.(SELECTOR);
    if (!target || target.hasAttribute('data-sakuga-handled')) return;
    fireSakugaEffect(target, 'press');
  };

  const onClick = (event) => {
    if (isInsideNativeSakugaHost(event)) return;
    const target = event.target?.closest?.(SELECTOR);
    if (!target || target.hasAttribute('data-sakuga-handled')) return;
    const kind = classifyInteractiveElement(target);
    if (kind) fireSakugaEffect(target, kind);
  };

  const onKeyDown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (isInsideNativeSakugaHost(event)) return;
    const target = event.target?.closest?.(SELECTOR);
    if (!target || target.hasAttribute('data-sakuga-handled')) return;
    if (event.key === ' ' && target.tagName === 'A') return;
    const kind = classifyInteractiveElement(target);
    if (kind) fireSakugaEffect(target, kind);
  };

  const onChange = (event) => {
    if (isInsideNativeSakugaHost(event)) return;
    const target = event.target?.closest?.('input[type="checkbox"], input[type="radio"], select');
    if (!target) return;
    fireSakugaEffect(target, 'toggle');
  };

  let lastInputFx = 0;
  const onInput = (event) => {
    const now = performance.now();
    if (now - lastInputFx < 110) return;
    lastInputFx = now;
    if (isInsideNativeSakugaHost(event)) return;
    const target = event.target?.closest?.(
      'input:not([type="checkbox"]):not([type="radio"]), textarea'
    );
    if (!target) return;
    fireSakugaEffect(target, 'input');
  };

  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('change', onChange, true);
  document.addEventListener('input', onInput, true);

  delegationAttached = true;

  return () => {
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKeyDown, true);
    document.removeEventListener('change', onChange, true);
    document.removeEventListener('input', onInput, true);
    delegationAttached = false;
  };
}
