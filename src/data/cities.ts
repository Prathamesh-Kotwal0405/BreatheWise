import type { CityLocation, UserPreferences } from '../types';

export const PRESET_CITIES: CityLocation[] = [
  {
    id: 'delhi-in',
    name: 'New Delhi',
    region: 'Delhi NCR',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.209,
  },
  {
    id: 'gurugram-in',
    name: 'Gurugram',
    region: 'Haryana',
    country: 'India',
    latitude: 28.4595,
    longitude: 77.0266,
  },
  {
    id: 'mumbai-in',
    name: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    latitude: 19.076,
    longitude: 72.8777,
  },
  {
    id: 'bengaluru-in',
    name: 'Bengaluru',
    region: 'Karnataka',
    country: 'India',
    latitude: 12.9716,
    longitude: 77.5946,
  },
  {
    id: 'kolkata-in',
    name: 'Kolkata',
    region: 'West Bengal',
    country: 'India',
    latitude: 22.5726,
    longitude: 88.3639,
  },
  {
    id: 'lucknow-in',
    name: 'Lucknow',
    region: 'Uttar Pradesh',
    country: 'India',
    latitude: 26.8467,
    longitude: 80.9462,
  },
  {
    id: 'pune-in',
    name: 'Pune',
    region: 'Maharashtra',
    country: 'India',
    latitude: 18.5204,
    longitude: 73.8567,
  },
  {
    id: 'hyderabad-in',
    name: 'Hyderabad',
    region: 'Telangana',
    country: 'India',
    latitude: 17.385,
    longitude: 78.4867,
  },
  {
    id: 'chennai-in',
    name: 'Chennai',
    region: 'Tamil Nadu',
    country: 'India',
    latitude: 13.0827,
    longitude: 80.2707,
  },
  {
    id: 'ahmedabad-in',
    name: 'Ahmedabad',
    region: 'Gujarat',
    country: 'India',
    latitude: 23.0225,
    longitude: 72.5714,
  },
];

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  onboardingCompleted: false,
  city: PRESET_CITIES[0],
  familySize: 4,
  hasChildren: true,
  hasElderly: false,
  hasRespiratorySensitivity: false,
  workRoutine: 'hybrid',
  commuteMethod: 'public_transit',
  outdoorFrequency: 'few_times_week',
};

export const DEMO_CITY_BASELINES: Record<
  string,
  { aqi: number; pm25: number; pm10: number; temp: number; humidity: number }
> = {
  'delhi-in': { aqi: 268, pm25: 178, pm10: 254, temp: 16, humidity: 68 },
  'gurugram-in': { aqi: 245, pm25: 158, pm10: 232, temp: 16, humidity: 65 },
  'lucknow-in': { aqi: 215, pm25: 132, pm10: 198, temp: 17, humidity: 70 },
  'kolkata-in': { aqi: 164, pm25: 88, pm10: 146, temp: 22, humidity: 66 },
  'mumbai-in': { aqi: 128, pm25: 58, pm10: 112, temp: 28, humidity: 64 },
  'ahmedabad-in': { aqi: 142, pm25: 66, pm10: 124, temp: 24, humidity: 48 },
  'pune-in': { aqi: 92, pm25: 38, pm10: 76, temp: 24, humidity: 52 },
  'hyderabad-in': { aqi: 84, pm25: 34, pm10: 68, temp: 26, humidity: 54 },
  'chennai-in': { aqi: 68, pm25: 26, pm10: 54, temp: 29, humidity: 72 },
  'bengaluru-in': { aqi: 54, pm25: 20, pm10: 42, temp: 23, humidity: 58 },
};
