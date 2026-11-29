import React, { useCallback, useMemo, useState } from 'react';
import { DEFAULT_USER_PREFERENCES } from '../data/presets';
import { useAirQuality } from '../hooks/useAirQuality';
import { useToasts } from '../hooks/useToasts';
import {
  clearAllAppData,
  clearSessionApiKey,
  getConfiguredModel,
  getSessionApiKey,
  getTodayDateKey,
  loadAdoptedAlternatives,
  loadChatHistory,
  loadImpactLogs,
  loadPlannerCompletion,
  loadUserPreferences,
  saveAdoptedAlternatives,
  saveChatHistory,
  saveImpactLogs,
  savePlannerCompletion,
  saveUserPreferences,
  setConfiguredModel,
  setSessionApiKey,
} from '../services/storageService';
import type {
  ChatMessage,
  CityLocation,
  ImpactActionLog,
  PlannerActivity,
  UserPreferences,
} from '../types';
import { BreathwiseContext, type BreathwiseContextValue } from './breathwiseContextValue';

/**
 * Provides persisted preferences, live/cached AQI state, planner progress, impact logs, and chat history.
 */
export function BreathwiseProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadUserPreferences());
  const { airQuality, isLoadingAqi, aqiError, loadAqi } = useAirQuality(preferences.city);
  const { toasts, pushToast, dismissToast } = useToasts();

  const [completedPlannerIds, setCompletedPlannerIds] = useState<string[]>(
    () => loadPlannerCompletion().completedIds
  );
  const [impactLogs, setImpactLogs] = useState<ImpactActionLog[]>(() => loadImpactLogs());
  const [adoptedAlternativeIds, setAdoptedAlternativeIds] = useState<string[]>(() =>
    loadAdoptedAlternatives()
  );
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => loadChatHistory());
  const [hasSessionApiKey, setHasSessionApiKey] = useState<boolean>(() =>
    Boolean(getSessionApiKey())
  );
  const [configuredModel, setConfiguredModelState] = useState<string>(() => getConfiguredModel());
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  const updatePreferences = useCallback(
    (next: UserPreferences) => {
      const cityChanged = next.city.id !== preferences.city.id;
      setPreferences(next);
      saveUserPreferences(next);
      if (cityChanged) {
        void loadAqi(next.city, true);
      }
    },
    [loadAqi, preferences.city.id]
  );

  const selectLocation = useCallback(
    async (location: CityLocation) => {
      const nextPrefs: UserPreferences = { ...preferences, city: location };
      setPreferences(nextPrefs);
      saveUserPreferences(nextPrefs);
      await loadAqi(location, true);
      pushToast(`Switched location to ${location.name}`, 'success');
    },
    [loadAqi, preferences, pushToast]
  );

  const refreshAirQuality = useCallback(async () => {
    await loadAqi(preferences.city, true);
    pushToast(`Updated air quality for ${preferences.city.name}`, 'info');
  }, [loadAqi, preferences.city, pushToast]);

  const togglePlannerActivity = useCallback((activity: PlannerActivity) => {
    const today = getTodayDateKey();
    const plannerLogId = `planner-${today}-${activity.id}`;

    setCompletedPlannerIds((prev) => {
      const alreadyDone = prev.includes(activity.id);
      const nextIds = alreadyDone
        ? prev.filter((id) => id !== activity.id)
        : [...prev, activity.id];
      savePlannerCompletion({ date: today, completedIds: nextIds });

      setImpactLogs((currentLogs) => {
        const updatedLogs = alreadyDone
          ? currentLogs.filter((item) => item.id !== plannerLogId)
          : [
              ...currentLogs,
              {
                id: plannerLogId,
                date: today,
                label: activity.title,
                category: 'planner' as const,
                co2AvoidedKg: activity.estimatedCo2Kg,
                fuelSavedLiters: activity.id === 'afternoon-commute' ? 0.5 : 0,
              },
            ];
        saveImpactLogs(updatedLogs);
        return updatedLogs;
      });

      return nextIds;
    });
  }, []);

  const addImpactLog = useCallback(
    (entry: Omit<ImpactActionLog, 'id'>) => {
      const newEntry: ImpactActionLog = {
        ...entry,
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setImpactLogs((prev) => {
        const next = [newEntry, ...prev];
        saveImpactLogs(next);
        return next;
      });
      pushToast(`Logged "${entry.label}" (+${entry.co2AvoidedKg} kg CO2 avoided)`, 'success');
    },
    [pushToast]
  );

  const toggleAdoptedAlternative = useCallback(
    (alternativeId: string) => {
      setAdoptedAlternativeIds((prev) => {
        const exists = prev.includes(alternativeId);
        const next = exists ? prev.filter((id) => id !== alternativeId) : [...prev, alternativeId];
        saveAdoptedAlternatives(next);
        pushToast(
          exists ? 'Removed from adopted habits' : 'Marked sustainable alternative as adopted',
          'success'
        );
        return next;
      });
    },
    [pushToast]
  );

  const appendChatMessages = useCallback((messages: ChatMessage[]) => {
    setChatHistory((prev) => {
      const next = [...prev, ...messages].slice(-40);
      saveChatHistory(next);
      return next;
    });
  }, []);

  const clearChat = useCallback(() => {
    setChatHistory([]);
    saveChatHistory([]);
    pushToast('Cleared conversation history', 'info');
  }, [pushToast]);

  const updateAiSessionSettings = useCallback(
    (apiKey: string, model: string) => {
      const trimmedKey = apiKey.trim();
      if (trimmedKey) {
        setSessionApiKey(trimmedKey);
        setHasSessionApiKey(true);
      }
      const nextModel = model.trim() || 'openrouter/free';
      setConfiguredModel(nextModel);
      setConfiguredModelState(nextModel);
      pushToast('Updated OpenRouter session configuration', 'success');
    },
    [pushToast]
  );

  const clearAiSessionKey = useCallback(() => {
    clearSessionApiKey();
    setHasSessionApiKey(false);
    pushToast('Cleared session OpenRouter API key', 'info');
  }, [pushToast]);

  const resetAllData = useCallback(() => {
    clearAllAppData();
    setPreferences(DEFAULT_USER_PREFERENCES);
    setCompletedPlannerIds([]);
    setImpactLogs(loadImpactLogs());
    setAdoptedAlternativeIds([]);
    setChatHistory([]);
    setHasSessionApiKey(false);
    setConfiguredModelState('openrouter/free');
    void loadAqi(DEFAULT_USER_PREFERENCES.city, true);
    pushToast('All saved Breathwise data and session credentials cleared', 'info');
  }, [loadAqi, pushToast]);

  const value = useMemo<BreathwiseContextValue>(
    () => ({
      preferences,
      airQuality,
      isLoadingAqi,
      aqiError,
      completedPlannerIds,
      impactLogs,
      adoptedAlternativeIds,
      chatHistory,
      hasSessionApiKey,
      configuredModel,
      toasts,
      isOnboardingOpen,
      setIsOnboardingOpen,
      updatePreferences,
      selectLocation,
      refreshAirQuality,
      togglePlannerActivity,
      addImpactLog,
      toggleAdoptedAlternative,
      appendChatMessages,
      clearChat,
      updateAiSessionSettings,
      clearAiSessionKey,
      resetAllData,
      pushToast,
      dismissToast,
    }),
    [
      preferences,
      airQuality,
      isLoadingAqi,
      aqiError,
      completedPlannerIds,
      impactLogs,
      adoptedAlternativeIds,
      chatHistory,
      hasSessionApiKey,
      configuredModel,
      toasts,
      isOnboardingOpen,
      updatePreferences,
      selectLocation,
      refreshAirQuality,
      togglePlannerActivity,
      addImpactLog,
      toggleAdoptedAlternative,
      appendChatMessages,
      clearChat,
      updateAiSessionSettings,
      clearAiSessionKey,
      resetAllData,
      pushToast,
      dismissToast,
    ]
  );

  return <BreathwiseContext.Provider value={value}>{children}</BreathwiseContext.Provider>;
}
