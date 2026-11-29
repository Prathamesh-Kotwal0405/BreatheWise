import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_USER_PREFERENCES } from '../data/presets';
import {
  buildDemoAirQualityReading,
  fetchAirQualityForLocation,
} from '../services/airQualityService';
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
  AirQualityReading,
  ChatMessage,
  CityLocation,
  ImpactActionLog,
  PlannerActivity,
  UserPreferences,
} from '../types';

export interface ToastItem {
  id: string;
  message: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface BreathwiseContextValue {
  preferences: UserPreferences;
  airQuality: AirQualityReading;
  isLoadingAqi: boolean;
  aqiError: string | null;
  completedPlannerIds: string[];
  impactLogs: ImpactActionLog[];
  adoptedAlternativeIds: string[];
  chatHistory: ChatMessage[];
  hasSessionApiKey: boolean;
  configuredModel: string;
  toasts: ToastItem[];
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  updatePreferences: (next: UserPreferences) => void;
  selectLocation: (location: CityLocation) => Promise<void>;
  refreshAirQuality: () => Promise<void>;
  togglePlannerActivity: (activity: PlannerActivity) => void;
  addImpactLog: (entry: Omit<ImpactActionLog, 'id'>) => void;
  toggleAdoptedAlternative: (alternativeId: string) => void;
  appendChatMessages: (messages: ChatMessage[]) => void;
  clearChat: () => void;
  updateAiSessionSettings: (apiKey: string, model: string) => void;
  clearAiSessionKey: () => void;
  resetAllData: () => void;
  pushToast: (message: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
}

const BreathwiseContext = createContext<BreathwiseContextValue | null>(null);

export function BreathwiseProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadUserPreferences());
  const [airQuality, setAirQuality] = useState<AirQualityReading>(() =>
    buildDemoAirQualityReading(loadUserPreferences().city)
  );
  const [isLoadingAqi, setIsLoadingAqi] = useState<boolean>(true);
  const [aqiError, setAqiError] = useState<string | null>(null);
  const [completedPlannerIds, setCompletedPlannerIds] = useState<string[]>(
    () => loadPlannerCompletion().completedIds
  );
  const [impactLogs, setImpactLogs] = useState<ImpactActionLog[]>(() => loadImpactLogs());
  const [adoptedAlternativeIds, setAdoptedAlternativeIds] = useState<string[]>(() =>
    loadAdoptedAlternatives()
  );
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => loadChatHistory());
  const [hasSessionApiKey, setHasSessionApiKey] = useState<boolean>(
    () => Boolean(getSessionApiKey())
  );
  const [configuredModel, setConfiguredModelState] = useState<string>(() => getConfiguredModel());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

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

  const loadAqi = useCallback(async (city: CityLocation, forceRefresh = false) => {
    setIsLoadingAqi(true);
    setAqiError(null);
    try {
      const reading = await fetchAirQualityForLocation(city, { forceRefresh });
      setAirQuality(reading);
    } catch {
      setAqiError('Could not fetch live forecast; showing offline demo baseline.');
      setAirQuality(buildDemoAirQualityReading(city));
    } finally {
      setIsLoadingAqi(false);
    }
  }, []);

  useEffect(() => {
    void loadAqi(preferences.city, false);
    // Intentionally run on initial mount for saved city
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      const nextPrefs: UserPreferences = {
        ...preferences,
        city: location,
      };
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

  const togglePlannerActivity = useCallback(
    (activity: PlannerActivity) => {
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
    },
    []
  );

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
        const next = exists
          ? prev.filter((id) => id !== alternativeId)
          : [...prev, alternativeId];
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
    const resetLogs = loadImpactLogs();
    setImpactLogs(resetLogs);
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

export function useBreathwise(): BreathwiseContextValue {
  const ctx = useContext(BreathwiseContext);
  if (!ctx) {
    throw new Error('useBreathwise must be used inside a BreathwiseProvider');
  }
  return ctx;
}
