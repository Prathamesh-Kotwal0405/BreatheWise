export type AqiCategory =
  | 'Good'
  | 'Satisfactory/Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export type DataSourceStatus = 'live' | 'forecast' | 'cached' | 'demo';

export interface CityLocation {
  id: string;
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface HourlyAqiPoint {
  time: string;
  label: string;
  aqi: number;
  pm25: number;
  pm10: number;
}

export interface AirQualityReading {
  location: CityLocation;
  aqi: number;
  category: AqiCategory;
  pm25: number;
  pm10: number;
  temperatureC: number | null;
  humidityPercent: number | null;
  source: DataSourceStatus;
  providerName: string;
  updatedAt: string;
  hourlyTrend: HourlyAqiPoint[];
}

export type CommuteMethod =
  | 'car'
  | 'motorbike'
  | 'public_transit'
  | 'bicycle'
  | 'walk'
  | 'work_from_home';

export type WorkRoutine = 'office' | 'wfh' | 'hybrid';

export type OutdoorFrequency = 'daily' | 'few_times_week' | 'rarely';

export interface UserPreferences {
  onboardingCompleted: boolean;
  city: CityLocation;
  familySize: number;
  hasChildren: boolean;
  hasElderly: boolean;
  hasRespiratorySensitivity: boolean;
  workRoutine: WorkRoutine;
  commuteMethod: CommuteMethod;
  outdoorFrequency: OutdoorFrequency;
}

export type PlannerTimeOfDay = 'morning' | 'afternoon' | 'evening';

export interface PlannerActivity {
  id: string;
  timeOfDay: PlannerTimeOfDay;
  categoryLabel: string;
  title: string;
  description: string;
  reason: string;
  estimatedCo2Kg: number;
  priority: 'essential' | 'recommended' | 'optional';
}

export type IndoorTopic =
  | 'ventilation'
  | 'dust'
  | 'cooking'
  | 'humidity'
  | 'purifier'
  | 'smoking'
  | 'sources';

export interface IndoorGuideItem {
  id: string;
  topic: IndoorTopic;
  title: string;
  problem: string;
  solution: string;
  whyItMatters: string;
  expectedBenefit: string;
  effortCost: 'Free / Zero Cost' | 'Low Cost' | 'Moderate Investment';
  aqiDynamicNote: string;
  isWindowVentilation?: boolean;
}

export type SustainableCategory =
  | 'transportation'
  | 'household_energy'
  | 'shopping'
  | 'waste_management'
  | 'food_lifestyle'
  | 'outdoor_activities';

export interface SustainableAlternative {
  id: string;
  category: SustainableCategory;
  existingHabit: string;
  suggestedAlternative: string;
  environmentalBenefit: string;
  practicalImplementation: string;
  estimatedImpactLabel: string;
  annualCo2SavedKg: number;
  recommendedFor?: CommuteMethod[];
}

export interface ImpactActionLog {
  id: string;
  date: string;
  label: string;
  category: 'transport' | 'energy' | 'waste' | 'planner';
  co2AvoidedKg: number;
  fuelSavedLiters: number;
}

export type SimulatorScenarioId =
  | 'car_to_transit'
  | 'avoid_trip'
  | 'reduce_electricity'
  | 'reusable_bags';

export interface SimulatorScenario {
  id: SimulatorScenarioId;
  title: string;
  description: string;
  unitLabel: string;
  defaultFrequencyPerWeek: number;
  maxFrequencyPerWeek: number;
  co2PerUnitKg: number;
  fuelSavedPerUnitLiters: number;
  benefits: string[];
  formulaExplanation: string;
  assumptions: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source?: 'ai' | 'fallback';
  modelUsed?: string;
  error?: string;
}

export interface AqiRecommendationBundle {
  category: AqiCategory;
  headline: string;
  summary: string;
  sensitiveGroupNotice: string;
  precautions: string[];
  recommendedActions: string[];
  windowGuidance: string;
  outdoorExerciseGuidance: string;
}
