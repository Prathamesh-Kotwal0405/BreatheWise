import { useState } from 'react';
import {
  AlertTriangle,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import { Card } from '../components/common/Card';

export function SettingsPage() {
  const {
    preferences,
    airQuality,
    resetAllData,
    setIsOnboardingOpen,
    pushToast,
  } = useBreathwise();

  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const communityShareText = [
    `Breathwise Family & Community Clean-Air Card (${airQuality.location.name})`,
    `• Current AQI: ${airQuality.aqi} (${airQuality.category}) | PM2.5: ${airQuality.pm25} µg/m³`,
    `• Our Household Action: Skipping open waste burning, wet-mopping dust, and choosing low-emission transit.`,
    `• Join us: Smarter Choices. Cleaner Air. Healthier Lives.`,
  ].join('\n');

  const handleCopyCommunityShare = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(communityShareText);
        pushToast('Copied community awareness card to clipboard', 'success');
      }
    } catch {
      pushToast('Clipboard unavailable in this browser', 'warning');
    }
  };

  return (
    <div className="space-y-6">
      {/* Household Profile & Community Awareness Card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card as="section" ariaLabel="Household personalization summary">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Household Profile</h2>
            <button
              type="button"
              onClick={() => setIsOnboardingOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Preferences</span>
            </button>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">City</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{preferences.city.name}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Family Size</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{preferences.familySize}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Work Routine</dt>
              <dd className="mt-0.5 font-semibold uppercase text-slate-900">
                {preferences.workRoutine}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Primary Commute</dt>
              <dd className="mt-0.5 font-semibold capitalize text-slate-900">
                {preferences.commuteMethod.replace('_', ' ')}
              </dd>
            </div>
          </dl>
        </Card>

        <Card as="section" ariaLabel="Community awareness card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Shareable Community Awareness Card
            </h2>
            <button
              type="button"
              onClick={() => void handleCopyCommunityShare()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Card</span>
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Share local air-quality awareness with your apartment RWA, school parent group, or neighbors.
          </p>
          <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 font-sans text-xs leading-relaxed text-slate-800">
            {communityShareText}
          </pre>
        </Card>
      </div>

      {/* Privacy Notice */}
      <Card as="section" ariaLabel="Privacy and browser storage">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Privacy &amp; Local Storage</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Your household preferences, daily planner progress, impact history, and chat history are stored locally in your browser&apos;s <code className="rounded bg-slate-100 px-1">localStorage</code> and are never sent to a Breathwise backend server.
            </p>
          </div>
        </div>
      </Card>

      {/* Clear All Local Data */}
      <Card as="section" ariaLabel="Clear saved browser data">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-600" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Reset Application Data</h2>
              <p className="text-xs text-slate-600">
                Clears your preferences, planner progress, impact logs, adopted alternatives, and chat history from this browser.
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
                  resetAllData();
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
    </div>
  );
}
