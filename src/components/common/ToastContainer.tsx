import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useBreathwise } from '../../context/BreathwiseContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useBreathwise();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const styles =
          toast.variant === 'success'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
            : toast.variant === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-950'
              : toast.variant === 'warning'
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-teal-200 bg-white text-slate-900';

        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error' || toast.variant === 'warning'
              ? AlertCircle
              : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-md ${styles}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-slate-500 hover:bg-black/5 hover:text-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
