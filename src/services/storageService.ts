import {
  createInitialImpactLogs,
  DEFAULT_USER_PREFERENCES,
} from '../data/presets';
import type {
  AirQualityReading,
  ChatMessage,
  ImpactActionLog,
  UserPreferences,
} from '../types';

const STORAGE_KEYS = {
  preferences: 'breathwise:preferences:v1',
  plannerCompleted: 'breathwise:planner_completed:v1',
  impactLogs: 'breathwise:impact_logs:v1',
  adoptedAlternatives: 'breathwise:adopted_alternatives:v1',
  chatHistory: 'breathwise:chat_history:v1',
  aqiCache: 'breathwise:aqi_cache:v1',
} as const;

const SESSION_KEYS = {
  openRouterApiKey: 'breathwise:session:openrouter_api_key',
  openRouterModel: 'breathwise:session:openrouter_model',
} as const;

export const DEFAULT_OPENROUTER_MODEL = 'openrouter/free';

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeSetLocal(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}

export function loadUserPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    const parsed = safeParseJson<Partial<UserPreferences>>(raw, {});
    return {
      ...DEFAULT_USER_PREFERENCES,
      ...parsed,
      city:
        parsed.city &&
        typeof parsed.city.name === 'string' &&
        typeof parsed.city.latitude === 'number' &&
        typeof parsed.city.longitude === 'number'
          ? parsed.city
          : DEFAULT_USER_PREFERENCES.city,
      familySize:
        typeof parsed.familySize === 'number' && parsed.familySize >= 1 && parsed.familySize <= 20
          ? parsed.familySize
          : DEFAULT_USER_PREFERENCES.familySize,
    };
  } catch {
    return DEFAULT_USER_PREFERENCES;
  }
}

export function saveUserPreferences(prefs: UserPreferences): void {
  safeSetLocal(STORAGE_KEYS.preferences, prefs);
}

export interface PlannerCompletionState {
  date: string;
  completedIds: string[];
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function loadPlannerCompletion(): PlannerCompletionState {
  const today = getTodayDateKey();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.plannerCompleted);
    const parsed = safeParseJson<Partial<PlannerCompletionState>>(raw, {});
    if (parsed.date === today && Array.isArray(parsed.completedIds)) {
      return {
        date: today,
        completedIds: parsed.completedIds.filter((id): id is string => typeof id === 'string'),
      };
    }
    return { date: today, completedIds: [] };
  } catch {
    return { date: today, completedIds: [] };
  }
}

export function savePlannerCompletion(state: PlannerCompletionState): void {
  safeSetLocal(STORAGE_KEYS.plannerCompleted, state);
}

export function loadImpactLogs(): ImpactActionLog[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.impactLogs);
    if (!raw) {
      const initial = createInitialImpactLogs();
      saveImpactLogs(initial);
      return initial;
    }
    const parsed = safeParseJson<unknown>(raw, null);
    if (!Array.isArray(parsed)) {
      return createInitialImpactLogs();
    }
    return parsed.filter(
      (item): item is ImpactActionLog =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ImpactActionLog).id === 'string' &&
        typeof (item as ImpactActionLog).label === 'string' &&
        typeof (item as ImpactActionLog).co2AvoidedKg === 'number'
    );
  } catch {
    return createInitialImpactLogs();
  }
}

export function saveImpactLogs(logs: ImpactActionLog[]): void {
  safeSetLocal(STORAGE_KEYS.impactLogs, logs);
}

export function loadAdoptedAlternatives(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.adoptedAlternatives);
    const parsed = safeParseJson<unknown>(raw, []);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function saveAdoptedAlternatives(ids: string[]): void {
  safeSetLocal(STORAGE_KEYS.adoptedAlternatives, ids);
}

export function loadChatHistory(): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.chatHistory);
    const parsed = safeParseJson<unknown>(raw, []);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (msg): msg is ChatMessage =>
          Boolean(msg) &&
          typeof msg === 'object' &&
          typeof (msg as ChatMessage).id === 'string' &&
          typeof (msg as ChatMessage).content === 'string' &&
          ((msg as ChatMessage).role === 'user' || (msg as ChatMessage).role === 'assistant')
      )
      .slice(-40);
  } catch {
    return [];
  }
}

export function saveChatHistory(messages: ChatMessage[]): void {
  safeSetLocal(STORAGE_KEYS.chatHistory, messages.slice(-40));
}

export interface CachedAqiEntry {
  cachedAt: number;
  reading: AirQualityReading;
}

export function loadCachedAqi(locationId: string): CachedAqiEntry | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.aqiCache);
    const cacheMap = safeParseJson<Record<string, CachedAqiEntry>>(raw, {});
    const entry = cacheMap[locationId];
    if (
      entry &&
      typeof entry.cachedAt === 'number' &&
      entry.reading &&
      typeof entry.reading.aqi === 'number'
    ) {
      return entry;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCachedAqi(reading: AirQualityReading): void {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.aqiCache);
    const cacheMap = safeParseJson<Record<string, CachedAqiEntry>>(raw, {});
    cacheMap[reading.location.id] = {
      cachedAt: Date.now(),
      reading,
    };
    safeSetLocal(STORAGE_KEYS.aqiCache, cacheMap);
  } catch {
    // Ignore storage issues
  }
}

/**
 * SessionStorage ONLY for developer-entered AI API credentials.
 */
export function getSessionApiKey(): string {
  try {
    return window.sessionStorage.getItem(SESSION_KEYS.openRouterApiKey) ?? '';
  } catch {
    return '';
  }
}

export function setSessionApiKey(apiKey: string): void {
  try {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      window.sessionStorage.removeItem(SESSION_KEYS.openRouterApiKey);
    } else {
      window.sessionStorage.setItem(SESSION_KEYS.openRouterApiKey, trimmed);
    }
  } catch {
    // Ignore sessionStorage failures
  }
}

export function clearSessionApiKey(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEYS.openRouterApiKey);
  } catch {
    // Ignore
  }
}

export function getConfiguredModel(): string {
  try {
    const sessionModel = window.sessionStorage.getItem(SESSION_KEYS.openRouterModel);
    if (sessionModel && sessionModel.trim()) {
      return sessionModel.trim();
    }
  } catch {
    // Ignore
  }
  const envModel = import.meta.env?.VITE_OPENROUTER_MODEL;
  if (typeof envModel === 'string' && envModel.trim()) {
    return envModel.trim();
  }
  return DEFAULT_OPENROUTER_MODEL;
}

export function setConfiguredModel(model: string): void {
  try {
    const trimmed = model.trim();
    if (!trimmed) {
      window.sessionStorage.removeItem(SESSION_KEYS.openRouterModel);
    } else {
      window.sessionStorage.setItem(SESSION_KEYS.openRouterModel, trimmed);
    }
  } catch {
    // Ignore
  }
}

export function clearAllAppData(): void {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
    Object.values(SESSION_KEYS).forEach((key) => {
      window.sessionStorage.removeItem(key);
    });
  } catch {
    // Ignore
  }
}
