import { useEffect, useRef } from 'react';
import './sakugaRegistry.js';

/**
 * React adapter for the customized <sakuga-dialog> custom element.
 * Supports Escape dismissal, slotted React body, and confirm/close callbacks.
 */
export function Dialog({
  heading = 'Confirm Action',
  triggerLabel = 'Open Dialog',
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  open = undefined,
  onConfirm,
  onClose,
  children,
}) {
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return undefined;

    const handleClose = (event) => {
      const reason = event?.detail?.reason || 'close';
      if (reason === 'confirm') {
        onConfirm?.();
      }
      onClose?.(reason);
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && el._open) {
        el.close?.('escape');
      }
    };

    el.addEventListener('close', handleClose);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      el.removeEventListener('close', handleClose);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, onConfirm]);

  useEffect(() => {
    const el = elRef.current;
    if (!el || open === undefined) return;
    if (open && !el._open) {
      el.open?.();
    } else if (!open && el._open) {
      el.close?.('controlled');
    }
  }, [open]);

  return (
    <sakuga-dialog
      ref={elRef}
      heading={heading}
      trigger-label={triggerLabel}
      cancel-label={cancelLabel}
      confirm-label={confirmLabel}
    >
      <div className="text-xs leading-relaxed text-[#4f4638]">{children}</div>
    </sakuga-dialog>
  );
}
