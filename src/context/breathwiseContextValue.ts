import { createContext } from 'react';
import type { ToastItem } from '../hooks/useToasts';
import type {
  AirQualityReading,
  ChatMessage,
  CityLocation,
  ImpactActionLog,
  PlannerActivity,
  UserPreferences,
} from '../types';

export interface BreathwiseContextValue {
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

export const BreathwiseContext = createContext<BreathwiseContextValue | null>(null);
