import { useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Card } from '../common/Card';

/**
 * Two-step confirmation card for clearing all browser-persisted Breathwise data.
 */
export function ResetDataCard({ onResetAll }: { onResetAll: () => void }) {
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  return (
    <Card as="section" ariaLabel="Clear saved browser data">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-600" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Reset Application Data</h2>
            <p className="text-xs text-slate-600">
              Clears your preferences, planner progress, impact logs, adopted alternatives, and chat
              history from this browser.
            </p>
          </div>
        </div>

        {!confirmClearAll ? (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear All Data</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmClearAll(false);
              }}
              className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearAll(false)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}
