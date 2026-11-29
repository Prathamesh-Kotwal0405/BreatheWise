import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import { DEFAULT_OPENROUTER_MODEL } from '../services/storageService';
import { Card } from '../components/common/Card';
import { CommunityAwarenessCard } from '../components/common/CommunityAwarenessCard';

const RECOMMENDED_FREE_MODELS = [
  'openrouter/free',
  'google/gemma-3-27b-it:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
];

export function SettingsPage() {
  const {
    preferences,
    hasSessionApiKey,
    configuredModel,
    updateAiSessionSettings,
    clearAiSessionKey,
    resetAllData,
    setIsOnboardingOpen,
  } = useBreathwise();

  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [showDeveloperPanel, setShowDeveloperPanel] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [modelInput, setModelInput] = useState(configuredModel || DEFAULT_OPENROUTER_MODEL);

  const handleSaveAiConfig = (event: React.FormEvent) => {
    event.preventDefault();
    updateAiSessionSettings(apiKeyInput, modelInput);
    setApiKeyInput('');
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

        <CommunityAwarenessCard />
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
              Your household preferences, daily planner progress, impact history, and chat history
              are stored locally in your browser&apos;s{' '}
              <code className="rounded bg-slate-100 px-1">localStorage</code> and are never sent to
              a Breathwise backend server.
            </p>
          </div>
        </div>
      </Card>

      {/* Collapsible Developer GenAI Setup */}
      <Card as="section" ariaLabel="Developer GenAI configuration">
        <button
          type="button"
          aria-expanded={showDeveloperPanel}
          onClick={() => setShowDeveloperPanel((prev) => !prev)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Developer GenAI Setup (Optional · Session Only)
              </h2>
              <p className="text-xs text-slate-600">
                {hasSessionApiKey
                  ? `Session key active (${configuredModel})`
                  : 'Optional OpenRouter configuration for local developer testing'}
              </p>
            </div>
          </div>
          {showDeveloperPanel ? (
            <ChevronUp className="h-4.5 w-4.5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4.5 w-4.5 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {showDeveloperPanel && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-bold">Browser-Only Security Disclosure</p>
                <p className="mt-0.5">
                  A browser-only application cannot securely conceal an API key. Developer-entered
                  credentials are kept strictly in{' '}
                  <code className="rounded bg-amber-100 px-1">sessionStorage</code> (never{' '}
                  <code className="rounded bg-amber-100 px-1">localStorage</code> or the bundle).
                  For public production deployment, route requests through a secure serverless
                  proxy.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveAiConfig} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="openrouter-api-key"
                    className="block text-sm font-medium text-slate-800"
                  >
                    OpenRouter API Key
                  </label>
                  <input
                    id="openrouter-api-key"
                    type="password"
                    autoComplete="off"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder={
                      hasSessionApiKey
                        ? '•••••••••••••••• (session key active)'
                        : 'sk-or-v1-...'
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="openrouter-model"
                    className="block text-sm font-medium text-slate-800"
                  >
                    OpenRouter Model
                  </label>
                  <input
                    id="openrouter-model"
                    type="text"
                    list="openrouter-free-models"
                    value={modelInput}
                    onChange={(e) => setModelInput(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                  <datalist id="openrouter-free-models">
                    {RECOMMENDED_FREE_MODELS.map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Save Session Configuration
                </button>
                {hasSessionApiKey && (
                  <button
                    type="button"
                    onClick={clearAiSessionKey}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Clear Session Key
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </Card>

      {/* Clear All Local Data */}
      <Card as="section" ariaLabel="Clear saved browser data">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-600" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Reset Application Data</h2>
              <p className="text-xs text-slate-600">
                Clears your preferences, planner progress, impact logs, adopted alternatives, and
                chat history from this browser.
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
