import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import './sakugaRegistry.js';

/**
 * TypeScript-free React adapter for the customized <sakuga-button> custom element.
 */
export const SakugaButton = forwardRef(function SakugaButton(
  { children, variant = 'primary', type = 'button', disabled = false, onClick, className = '' },
  ref
) {
  const elRef = useRef(null);

  useImperativeHandle(ref, () => ({
    done: (holdSeconds = 1.8) => elRef.current?.done?.(holdSeconds),
    impact: () => elRef.current?.impact?.(),
  }));

  useEffect(() => {
    const el = elRef.current;
    if (!el || !onClick) return undefined;
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, [onClick]);

  return (
    <sakuga-button
      ref={elRef}
      variant={variant === 'secondary' ? 'secondary' : undefined}
      type={type}
      disabled={disabled ? true : undefined}
      class={className}
    >
      {children}
    </sakuga-button>
  );
});
