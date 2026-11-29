import { Bot, Cpu, Sparkles, Trash2 } from 'lucide-react';
import type { AirQualityReading, UserPreferences } from '../../types';
import { AqiBadge } from '../common/AqiBadge';
import { Card } from '../common/Card';

interface AssistantHeaderCardProps {
  airQuality: AirQualityReading;
  preferences: UserPreferences;
  hasSessionApiKey: boolean;
  configuredModel: string;
  hasHistory: boolean;
  onClearChat: () => void;
}

/**
 * Displays active AQI/household context injected into assistant queries and mode indicator.
 */
export function AssistantHeaderCard({
  airQuality,
  preferences,
  hasSessionApiKey,
  configuredModel,
  hasHistory,
  onClearChat,
}: AssistantHeaderCardProps) {
  return (
    <Card ariaLabel="Assistant context summary">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Context-Aware Clean Air Assistant
              </h2>
              <AqiBadge category={airQuality.category} size="sm" />
            </div>
            <p className="text-xs text-slate-600">
              Using {airQuality.location.name} AQI {airQuality.aqi} (PM2.5: {airQuality.pm25} µg/m³)
              • Family of {preferences.familySize}
              {preferences.hasChildren ? ' • Children' : ''}
              {preferences.hasElderly ? ' • Elderly' : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasSessionApiKey ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>OpenRouter Live ({configuredModel})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rule-Based Assistant Mode</span>
            </span>
          )}
          {hasHistory && (
            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Chat</span>
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
