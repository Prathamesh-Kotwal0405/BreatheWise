import { Wind, X } from 'lucide-react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { SidebarNav } from './SidebarNav';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPersonalize: () => void;
}

/**
 * Accessible slide-over navigation drawer for mobile viewports.
 */
export function MobileDrawer({ isOpen, onClose, onOpenPersonalize }: MobileDrawerProps) {
  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div className="fixed inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div className="relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-bold text-slate-900">Breathwise</span>
              <span className="block text-[11px] text-teal-700">Smarter Choices. Cleaner Air.</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <SidebarNav onNavigate={onClose} />
        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPersonalize();
            }}
            className="w-full rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-100"
          >
            Personalize Family Profile
          </button>
        </div>
      </div>
    </div>
  );
}
