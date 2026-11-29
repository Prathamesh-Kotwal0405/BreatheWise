import { useCallback, useState } from 'react';

export interface ToastItem {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

/**
 * Manages transient toast notifications with auto-dismissal.
 */
export function useToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, variant: ToastItem['variant'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  return { toasts, pushToast, dismissToast };
}
