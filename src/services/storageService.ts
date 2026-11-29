import { createInitialImpactLogs, DEFAULT_USER_PREFERENCES } from '../data/presets';
import type { AirQualityReading, ChatMessage, ImpactActionLog, UserPreferences } from '../types';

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

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T | null;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}

function readSessionString(key: string): string {
  try {
    return window.sessionStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function writeSessionString(key: string, value: string): void {
  try {
    const trimmed = value.trim();
    if (!trimmed) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, trimmed);
    }
  } catch {
    // Ignore sessionStorage restrictions gracefully
  }
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Loads persisted user preferences with validation and safe defaults. */
export function loadUserPreferences(): UserPreferences {
  const parsed = readLocalJson<Partial<UserPreferences>>(STORAGE_KEYS.preferences, {});
  const hasValidCity =
    parsed.city &&
    typeof parsed.city.name === 'string' &&
    typeof parsed.city.latitude === 'number' &&
    typeof parsed.city.longitude === 'number';

  const hasValidFamilySize =
    typeof parsed.familySize === 'number' && parsed.familySize >= 1 && parsed.familySize <= 20;

  return {
    ...DEFAULT_USER_PREFERENCES,
    ...parsed,
    city: hasValidCity ? parsed.city! : DEFAULT_USER_PREFERENCES.city,
    familySize: hasValidFamilySize ? parsed.familySize! : DEFAULT_USER_PREFERENCES.familySize,
  };
}

export function saveUserPreferences(prefs: UserPreferences): void {
  writeLocalJson(STORAGE_KEYS.preferences, prefs);
}

export interface PlannerCompletionState {
  date: string;
  completedIds: string[];
}

export function loadPlannerCompletion(): PlannerCompletionState {
  const today = getTodayDateKey();
  const parsed = readLocalJson<Partial<PlannerCompletionState>>(STORAGE_KEYS.plannerCompleted, {});
  if (parsed.date === today && Array.isArray(parsed.completedIds)) {
    return {
      date: today,
      completedIds: parsed.completedIds.filter((id): id is string => typeof id === 'string'),
    };
  }
  return { date: today, completedIds: [] };
}

export function savePlannerCompletion(state: PlannerCompletionState): void {
  writeLocalJson(STORAGE_KEYS.plannerCompleted, state);
}

export function loadImpactLogs(): ImpactActionLog[] {
  const parsed = readLocalJson<unknown>(STORAGE_KEYS.impactLogs, null);
  if (!Array.isArray(parsed)) {
    const initial = createInitialImpactLogs();
    saveImpactLogs(initial);
    return initial;
  }

  return parsed.filter(
    (item): item is ImpactActionLog =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as ImpactActionLog).id === 'string' &&
      typeof (item as ImpactActionLog).label === 'string' &&
      typeof (item as ImpactActionLog).co2AvoidedKg === 'number'
  );
}

export function saveImpactLogs(logs: ImpactActionLog[]): void {
  writeLocalJson(STORAGE_KEYS.impactLogs, logs);
}

export function loadAdoptedAlternatives(): string[] {
  const parsed = readLocalJson<unknown>(STORAGE_KEYS.adoptedAlternatives, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((id): id is string => typeof id === 'string');
}

export function saveAdoptedAlternatives(ids: string[]): void {
  writeLocalJson(STORAGE_KEYS.adoptedAlternatives, ids);
}

export function loadChatHistory(): ChatMessage[] {
  const parsed = readLocalJson<unknown>(STORAGE_KEYS.chatHistory, []);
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
}

export function saveChatHistory(messages: ChatMessage[]): void {
  writeLocalJson(STORAGE_KEYS.chatHistory, messages.slice(-40));
}

export interface CachedAqiEntry {
  cachedAt: number;
  reading: AirQualityReading;
}

export function loadCachedAqi(locationId: string): CachedAqiEntry | null {
  const cacheMap = readLocalJson<Record<string, CachedAqiEntry>>(STORAGE_KEYS.aqiCache, {});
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
}

export function saveCachedAqi(reading: AirQualityReading): void {
  const cacheMap = readLocalJson<Record<string, CachedAqiEntry>>(STORAGE_KEYS.aqiCache, {});
  cacheMap[reading.location.id] = { cachedAt: Date.now(), reading };
  writeLocalJson(STORAGE_KEYS.aqiCache, cacheMap);
}

/** SessionStorage ONLY for temporary developer-entered AI API credentials. */
export function getSessionApiKey(): string {
  return readSessionString(SESSION_KEYS.openRouterApiKey);
}

export function setSessionApiKey(apiKey: string): void {
  writeSessionString(SESSION_KEYS.openRouterApiKey, apiKey);
}

export function clearSessionApiKey(): void {
  writeSessionString(SESSION_KEYS.openRouterApiKey, '');
}

export function getConfiguredModel(): string {
  const sessionModel = readSessionString(SESSION_KEYS.openRouterModel);
  if (sessionModel) return sessionModel;

  const envModel = import.meta.env?.VITE_OPENROUTER_MODEL;
  if (typeof envModel === 'string' && envModel.trim()) {
    return envModel.trim();
  }
  return DEFAULT_OPENROUTER_MODEL;
}

export function setConfiguredModel(model: string): void {
  writeSessionString(SESSION_KEYS.openRouterModel, model);
}

export function clearAllAppData(): void {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
    Object.values(SESSION_KEYS).forEach((key) => window.sessionStorage.removeItem(key));
  } catch {
    // Ignore storage removal errors gracefully
  }
}
