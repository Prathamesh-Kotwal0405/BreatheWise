import React, { useState } from 'react';
import { ChevronDown, ChevronUp, KeyRound, Shield } from 'lucide-react';
import { DEFAULT_OPENROUTER_MODEL } from '../../services/storageService';
import { Card } from '../common/Card';

const RECOMMENDED_FREE_MODELS = [
  'openrouter/free',
  'google/gemma-3-27b-it:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
];

interface DeveloperAiConfigCardProps {
  hasSessionApiKey: boolean;
  configuredModel: string;
  onSaveConfig: (apiKey: string, model: string) => void;
  onClearSessionKey: () => void;
}

/**
 * Collapsible session-only OpenRouter setup for developers and evaluators.
 */
export function DeveloperAiConfigCard({
  hasSessionApiKey,
  configuredModel,
  onSaveConfig,
  onClearSessionKey,
}: DeveloperAiConfigCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [modelInput, setModelInput] = useState(configuredModel || DEFAULT_OPENROUTER_MODEL);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveConfig(apiKeyInput, modelInput);
    setApiKeyInput('');
  };

  return (
    <Card as="section" ariaLabel="Developer GenAI configuration">
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((prev) => !prev)}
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
        {isExpanded ? (
          <ChevronUp className="h-4.5 w-4.5 text-slate-500" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4.5 w-4.5 text-slate-500" aria-hidden="true" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-bold">Browser-Only Security Disclosure</p>
              <p className="mt-0.5">
                A browser-only application cannot securely conceal an API key. Developer-entered
                credentials are kept strictly in{' '}
                <code className="rounded bg-amber-100 px-1">sessionStorage</code> (never{' '}
                <code className="rounded bg-amber-100 px-1">localStorage</code> or the bundle). For
                public production deployment, route requests through a secure serverless proxy.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                    hasSessionApiKey ? '•••••••••••••••• (session key active)' : 'sk-or-v1-...'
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
                  onClick={onClearSessionKey}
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
  );
}
