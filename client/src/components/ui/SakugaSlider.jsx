import { useEffect, useRef } from 'react';
import './sakugaRegistry.js';

/**
 * TypeScript-free React adapter for <sakuga-slider>.
 */
export function SakugaSlider({
  value = 60,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  label = 'Slider',
  disabled = false,
  onChange,
  onInput,
  className = '',
}) {
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    if (String(el.value) !== String(value)) {
      el.value = String(value);
    }
  }, [value]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return undefined;

    const handleChange = () => {
      onChange?.(Number(el.value));
    };
    const handleInput = () => {
      onInput?.(Number(el.value));
    };

    el.addEventListener('change', handleChange);
    el.addEventListener('input', handleInput);
    return () => {
      el.removeEventListener('change', handleChange);
      el.removeEventListener('input', handleInput);
    };
  }, [onChange, onInput]);

  return (
    <div className={`inline-block max-w-full ${className}`}>
      <sakuga-slider
        ref={elRef}
        value={String(value)}
        min={String(min)}
        max={String(max)}
        step={String(step)}
        unit={unit}
        label={label}
        disabled={disabled ? true : undefined}
      />
    </div>
  );
}
