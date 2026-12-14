import { useEffect, useRef } from 'react';
import './sakugaFXBridge.js';

export { SakugaButton } from './SakugaButton.jsx';
export { SakugaSlider } from './SakugaSlider.jsx';
export { Dialog as SakugaDialog } from './Dialog.jsx';

export function SakugaToggle({
  checked = false,
  disabled = false,
  label = 'Toggle setting',
  onChange,
  className = '',
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const handleChange = () => onChange?.(Boolean(el.checked));
    el.addEventListener('change', handleChange);
    return () => el.removeEventListener('change', handleChange);
  }, [onChange]);

  return (
    <sakuga-toggle
      ref={ref}
      checked={checked ? true : undefined}
      disabled={disabled ? true : undefined}
      label={label}
      class={className}
    />
  );
}

export function SakugaCheckbox({
  checked = false,
  disabled = false,
  children,
  onChange,
  className = '',
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const handleChange = () => onChange?.(Boolean(el.checked));
    el.addEventListener('change', handleChange);
    return () => el.removeEventListener('change', handleChange);
  }, [onChange]);

  return (
    <sakuga-checkbox
      ref={ref}
      checked={checked ? true : undefined}
      disabled={disabled ? true : undefined}
      class={className}
    >
      {children}
    </sakuga-checkbox>
  );
}

export function SakugaRadio({
  checked = false,
  disabled = false,
  name,
  value,
  children,
  onChange,
  className = '',
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const handleChange = () => onChange?.(el.value);
    el.addEventListener('change', handleChange);
    return () => el.removeEventListener('change', handleChange);
  }, [onChange]);

  return (
    <sakuga-radio
      ref={ref}
      checked={checked ? true : undefined}
      disabled={disabled ? true : undefined}
      name={name}
      value={value}
      class={className}
    >
      {children}
    </sakuga-radio>
  );
}

export function SakugaInput({
  value = '',
  placeholder = '',
  label = 'Input',
  onInput,
  className = '',
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const handler = () => onInput?.(el.value);
    el.addEventListener('input', handler);
    return () => el.removeEventListener('input', handler);
  }, [onInput]);

  return (
    <sakuga-input
      ref={ref}
      value={value}
      placeholder={placeholder}
      label={label}
      class={className}
    />
  );
}

export function SakugaProgress({
  value = 0.72,
  label = 'Completion Progress',
  demo = false,
  className = '',
}) {
  return (
    <sakuga-progress
      value={String(Math.min(1, Math.max(0, Number(value) || 0)))}
      label={label}
      demo={demo ? true : undefined}
      class={className}
    />
  );
}

export function SakugaTooltip({
  text = 'Verified hardware provenance.',
  label = 'Help',
  children = '?',
  className = '',
}) {
  return (
    <sakuga-tooltip text={text} label={label} class={className}>
      {children}
    </sakuga-tooltip>
  );
}

export function SakugaCopy({ value = '', label = 'Copy', onCopy, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onCopy) return undefined;
    const handler = (e) => onCopy(e?.detail?.value ?? value);
    el.addEventListener('copy', handler);
    el.addEventListener('sakuga:copy', handler);
    return () => {
      el.removeEventListener('copy', handler);
      el.removeEventListener('sakuga:copy', handler);
    };
  }, [onCopy, value]);

  return <sakuga-copy ref={ref} value={value} label={label} class={className} />;
}

export function SakugaHoldButton({
  label = 'Hold to Confirm',
  doneLabel = 'Confirmed',
  onConfirm,
  className = '',
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onConfirm) return undefined;
    const handler = () => onConfirm();
    el.addEventListener('sakuga:done', handler);
    el.addEventListener('confirm', handler);
    return () => {
      el.removeEventListener('sakuga:done', handler);
      el.removeEventListener('confirm', handler);
    };
  }, [onConfirm]);

  return <sakuga-hold-button ref={ref} label={label} done-label={doneLabel} class={className} />;
}

export function SakugaSegmented({
  options = '1080p,1440p,4K',
  value = 0,
  onChange,
  className = '',
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onChange) return undefined;
    const handler = (e) => onChange(e?.detail);
    el.addEventListener('change', handler);
    return () => el.removeEventListener('change', handler);
  }, [onChange]);

  return <sakuga-segmented ref={ref} options={options} value={String(value)} class={className} />;
}

export function SakugaStepper({ value = 60, min = 30, max = 240, onChange, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onChange) return undefined;
    const handler = () => onChange(el.value);
    el.addEventListener('change', handler);
    return () => el.removeEventListener('change', handler);
  }, [onChange]);

  return (
    <sakuga-stepper
      ref={ref}
      value={String(value)}
      min={String(min)}
      max={String(max)}
      class={className}
    />
  );
}

export function SakugaAgentStatus({ state = 'done', className = '' }) {
  return <sakuga-agent-status state={state} class={className} />;
}

export function SakugaRating({ value = 4, label = 'Confidence Score', onChange, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !onChange) return undefined;
    const handler = () => onChange(el.value);
    el.addEventListener('change', handler);
    return () => el.removeEventListener('change', handler);
  }, [onChange]);

  return <sakuga-rating ref={ref} value={String(value)} label={label} class={className} />;
}

export function SakugaAccordion({ heading = 'Methodology Details', open = false, className = '' }) {
  return <sakuga-accordion heading={heading} open={open ? true : undefined} class={className} />;
}

export function SakugaPopover({ label = 'Quick Actions', className = '' }) {
  return <sakuga-popover label={label} class={className} />;
}
