import React, { useEffect, useState } from 'react';
import { Users, X } from 'lucide-react';
import { PRESET_CITIES } from '../../data/presets';
import { useBreathwise } from '../../context/BreathwiseContext';
import type { CommuteMethod, OutdoorFrequency, UserPreferences, WorkRoutine } from '../../types';

export function OnboardingModal() {
  const {
    preferences,
    isOnboardingOpen,
    setIsOnboardingOpen,
    updatePreferences,
    pushToast,
  } = useBreathwise();

  const [formState, setFormState] = useState<UserPreferences>(preferences);
  const [familySizeInput, setFamilySizeInput] = useState<string>(String(preferences.familySize));
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (isOnboardingOpen) {
      setFormState(preferences);
      setFamilySizeInput(String(preferences.familySize));
      setErrorMsg('');
    }
  }, [isOnboardingOpen, preferences]);

  useEffect(() => {
    if (!isOnboardingOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOnboardingOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOnboardingOpen, setIsOnboardingOpen]);

  if (!isOnboardingOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedSize = Number.parseInt(familySizeInput, 10);
    if (!Number.isFinite(parsedSize) || parsedSize < 1 || parsedSize > 20) {
      setErrorMsg('Please enter a valid household size between 1 and 20.');
      return;
    }

    updatePreferences({
      ...formState,
      familySize: parsedSize,
      onboardingCompleted: true,
    });
    setIsOnboardingOpen(false);
    pushToast('Saved household personalization preferences', 'success');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="onboarding-title" className="text-lg font-bold text-slate-900">
                Personalize Breathwise for Your Family
              </h2>
              <p className="text-xs text-slate-600">
                Stored locally in your browser only. No unnecessary personal details collected.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOnboardingOpen(false)}
            aria-label="Close personalization dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="onboard-city" className="block text-sm font-medium text-slate-800">
                Primary City
              </label>
              <select
                id="onboard-city"
                value={formState.city.id}
                onChange={(e) => {
                  const found = PRESET_CITIES.find((c) => c.id === e.target.value);
                  if (found) {
                    setFormState((prev) => ({ ...prev, city: found }));
                  }
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {PRESET_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name} ({city.region})
                  </option>
                ))}
                {!PRESET_CITIES.some((c) => c.id === formState.city.id) && (
                  <option value={formState.city.id}>{formState.city.name}</option>
                )}
              </select>
            </div>

            <div>
              <label htmlFor="onboard-family-size" className="block text-sm font-medium text-slate-800">
                Household Size
              </label>
              <input
                id="onboard-family-size"
                type="number"
                min={1}
                max={20}
                value={familySizeInput}
                onChange={(e) => setFamilySizeInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <fieldset className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <legend className="px-1 text-sm font-medium text-slate-800">
              Household Air Sensitivity Profile
            </legend>
            <div className="mt-2 space-y-2">
              <label className="flex items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={formState.hasChildren}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, hasChildren: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                <span>Children in the household</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={formState.hasElderly}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, hasElderly: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                <span>Elderly family members (60+)</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={formState.hasRespiratorySensitivity}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      hasRespiratorySensitivity: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
                <span>Asthma, allergy, or respiratory sensitivity</span>
              </label>
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="onboard-work" className="block text-sm font-medium text-slate-800">
                Work Routine
              </label>
              <select
                id="onboard-work"
                value={formState.workRoutine}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    workRoutine: e.target.value as WorkRoutine,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="office">Office / On-site</option>
                <option value="hybrid">Hybrid</option>
                <option value="wfh">Work from Home</option>
              </select>
            </div>

            <div>
              <label htmlFor="onboard-commute" className="block text-sm font-medium text-slate-800">
                Daily Commute
              </label>
              <select
                id="onboard-commute"
                value={formState.commuteMethod}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    commuteMethod: e.target.value as CommuteMethod,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="public_transit">Metro / Bus</option>
                <option value="car">Personal Car</option>
                <option value="motorbike">Two-Wheeler</option>
                <option value="bicycle">Bicycle</option>
                <option value="walk">Walking</option>
                <option value="work_from_home">No Commute (WFH)</option>
              </select>
            </div>

            <div>
              <label htmlFor="onboard-outdoor" className="block text-sm font-medium text-slate-800">
                Outdoor Activity
              </label>
              <select
                id="onboard-outdoor"
                value={formState.outdoorFrequency}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    outdoorFrequency: e.target.value as OutdoorFrequency,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="daily">Daily</option>
                <option value="few_times_week">A few times/week</option>
                <option value="rarely">Rarely</option>
              </select>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm font-medium text-rose-700">
              {errorMsg}
            </p>
          )}

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setIsOnboardingOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
