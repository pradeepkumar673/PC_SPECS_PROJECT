import { useCallback, useRef } from 'react';
import { ToastContext } from './toastContext.js';
import './sakugaRegistry.js';

export function ToastProvider({ children, duration = 2.8 }) {
  const toastRef = useRef(null);

  const showToast = useCallback((message) => {
    toastRef.current?.show?.(message);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 left-4 z-50">
        <div className="pointer-events-auto">
          <sakuga-toast ref={toastRef} duration={String(duration)} />
        </div>
      </div>
    </ToastContext.Provider>
  );
}
