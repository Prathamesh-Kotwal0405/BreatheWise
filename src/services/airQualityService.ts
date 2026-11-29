import { DEMO_CITY_BASELINES, PRESET_CITIES } from '../data/presets';
import type { AirQualityReading, CityLocation, HourlyAqiPoint } from '../types';
import { getAqiCategory } from '../utils/aqiUtils';
import { loadCachedAqi, saveCachedAqi } from './storageService';

const AIR_QUALITY_ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const WEATHER_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';

const CACHE_TTL_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

interface OpenMeteoAirQualityResponse {
  current?: {
    time?: string;
    pm2_5?: number;
    pm10?: number;
    us_aqi?: number;
  };
  hourly?: {
    time?: string[];
    pm2_5?: Array<number | null>;
    pm10?: Array<number | null>;
    us_aqi?: Array<number | null>;
  };
}

interface OpenMeteoWeatherResponse {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
  };
}

interface OpenMeteoGeocodingResponse {
  results?: Array<{
    id?: number;
    name?: string;
    admin1?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
  }>;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function formatHourLabel(isoTime: string): string {
  const parsed = new Date(isoTime);
  if (Number.isNaN(parsed.getTime())) {
    return isoTime.slice(11, 16) || isoTime;
  }
  return parsed.toLocaleTimeString(undefined, { hour: 'numeric', hour12: true });
}

export function buildDemoAirQualityReading(location: CityLocation): AirQualityReading {
  const baseline = DEMO_CITY_BASELINES[location.id] ?? {
    aqi: 138,
    pm25: 62,
    pm10: 118,
    temp: 21,
    humidity: 58,
  };

  const now = new Date();
  const hourlyTrend: HourlyAqiPoint[] = [];
  const curve = [-18, -12, -4, 8, 16, 10, 0, -8, -14, -6, 6, 12];

  for (let i = 0; i < 12; i += 1) {
    const pointTime = new Date(now.getTime() - (11 - i) * 60 * 60 * 1000);
    const delta = curve[i] ?? 0;
    const pointAqi = Math.max(12, Math.round(baseline.aqi + delta));
    const pointPm25 = Math.max(4, Math.round(baseline.pm25 + delta * 0.6));
    const pointPm10 = Math.max(8, Math.round(baseline.pm10 + delta * 0.8));

    hourlyTrend.push({
      time: pointTime.toISOString(),
      label: formatHourLabel(pointTime.toISOString()),
      aqi: pointAqi,
      pm25: pointPm25,
      pm10: pointPm10,
    });
  }

  return {
    location,
    aqi: baseline.aqi,
    category: getAqiCategory(baseline.aqi),
    pm25: baseline.pm25,
    pm10: baseline.pm10,
    temperatureC: baseline.temp,
    humidityPercent: baseline.humidity,
    source: 'demo',
    providerName: 'Breathwise Offline Demo Baseline',
    updatedAt: now.toISOString(),
    hourlyTrend,
  };
}

export async function fetchAirQualityForLocation(
  location: CityLocation,
  options?: { forceRefresh?: boolean }
): Promise<AirQualityReading> {
  const forceRefresh = options?.forceRefresh ?? false;
  const cached = loadCachedAqi(location.id);

  if (!forceRefresh && cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return {
      ...cached.reading,
      source: 'cached',
    };
  }

  const lat = location.latitude.toFixed(4);
  const lon = location.longitude.toFixed(4);

  const aqiUrl = `${AIR_QUALITY_ENDPOINT}?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(
    lon
  )}&current=pm2_5,pm10,us_aqi&hourly=pm2_5,pm10,us_aqi&forecast_days=1&timezone=auto`;

  const weatherUrl = `${WEATHER_ENDPOINT}?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(
    lon
  )}&current=temperature_2m,relative_humidity_2m&timezone=auto`;

  try {
    const [aqiRes, weatherRes] = await Promise.allSettled([
      fetchJsonWithTimeout<OpenMeteoAirQualityResponse>(aqiUrl),
      fetchJsonWithTimeout<OpenMeteoWeatherResponse>(weatherUrl),
    ]);

    if (aqiRes.status !== 'fulfilled' || !aqiRes.value.current) {
      throw new Error('AQI forecast unavailable');
    }

    const currentAqi = aqiRes.value.current;
    const aqiValue = Math.max(0, Math.round(currentAqi.us_aqi ?? 0));
    const pm25Value = Math.max(0, Math.round((currentAqi.pm2_5 ?? 0) * 10) / 10);
    const pm10Value = Math.max(0, Math.round((currentAqi.pm10 ?? 0) * 10) / 10);

    const hourly = aqiRes.value.hourly;
    const hourlyTrend: HourlyAqiPoint[] = [];
    if (hourly?.time && Array.isArray(hourly.time)) {
      const limit = Math.min(24, hourly.time.length);
      for (let i = 0; i < limit; i += 2) {
        const timeStr = hourly.time[i];
        const hAqi = Math.max(0, Math.round(hourly.us_aqi?.[i] ?? aqiValue));
        const hPm25 = Math.max(0, Math.round((hourly.pm2_5?.[i] ?? pm25Value) * 10) / 10);
        const hPm10 = Math.max(0, Math.round((hourly.pm10?.[i] ?? pm10Value) * 10) / 10);
        hourlyTrend.push({
          time: timeStr,
          label: formatHourLabel(timeStr),
          aqi: hAqi,
          pm25: hPm25,
          pm10: hPm10,
        });
      }
    }

    let temperatureC: number | null = null;
    let humidityPercent: number | null = null;
    if (weatherRes.status === 'fulfilled' && weatherRes.value.current) {
      if (typeof weatherRes.value.current.temperature_2m === 'number') {
        temperatureC = Math.round(weatherRes.value.current.temperature_2m * 10) / 10;
      }
      if (typeof weatherRes.value.current.relative_humidity_2m === 'number') {
        humidityPercent = Math.round(weatherRes.value.current.relative_humidity_2m);
      }
    }

    const reading: AirQualityReading = {
      location,
      aqi: aqiValue,
      category: getAqiCategory(aqiValue),
      pm25: pm25Value,
      pm10: pm10Value,
      temperatureC,
      humidityPercent,
      source: 'forecast',
      providerName: 'Open-Meteo Air Quality (CAMS Forecast)',
      updatedAt: new Date().toISOString(),
      hourlyTrend:
        hourlyTrend.length > 0
          ? hourlyTrend
          : buildDemoAirQualityReading(location).hourlyTrend,
    };

    saveCachedAqi(reading);
    return reading;
  } catch {
    if (cached) {
      return {
        ...cached.reading,
        source: 'cached',
      };
    }
    return buildDemoAirQualityReading(location);
  }
}

export async function searchLocations(query: string): Promise<CityLocation[]> {
  const sanitized = query.trim().slice(0, 80);
  if (sanitized.length < 2) {
    return PRESET_CITIES;
  }

  const presetMatches = PRESET_CITIES.filter(
    (city) =>
      city.name.toLowerCase().includes(sanitized.toLowerCase()) ||
      city.region.toLowerCase().includes(sanitized.toLowerCase())
  );

  try {
    const url = `${GEOCODING_ENDPOINT}?name=${encodeURIComponent(
      sanitized
    )}&count=6&language=en&format=json`;
    const data = await fetchJsonWithTimeout<OpenMeteoGeocodingResponse>(url);

    if (!data.results || data.results.length === 0) {
      return presetMatches;
    }

    const remoteCities: CityLocation[] = data.results
      .filter(
        (item) =>
          typeof item.name === 'string' &&
          typeof item.latitude === 'number' &&
          typeof item.longitude === 'number'
      )
      .map((item) => ({
        id: `geo-${item.id ?? `${item.latitude}-${item.longitude}`}`,
        name: item.name ?? 'Unknown',
        region: item.admin1 ?? '',
        country: item.country ?? '',
        latitude: item.latitude ?? 0,
        longitude: item.longitude ?? 0,
      }));

    return remoteCities.length > 0 ? remoteCities : presetMatches;
  } catch {
    return presetMatches;
  }
}

export function findNearestPresetOrCustomLocation(
  latitude: number,
  longitude: number
): CityLocation {
  let nearest: CityLocation | null = null;
  let minDist = Number.POSITIVE_INFINITY;

  for (const city of PRESET_CITIES) {
    const dLat = city.latitude - latitude;
    const dLon = city.longitude - longitude;
    const dist = dLat * dLat + dLon * dLon;
    if (dist < minDist) {
      minDist = dist;
      nearest = city;
    }
  }

  // Within ~0.35 degrees (~35km), display the matched city name; otherwise custom coordinates
  if (nearest && minDist <= 0.12) {
    return nearest;
  }

  return {
    id: `gps-${latitude.toFixed(2)}-${longitude.toFixed(2)}`,
    name: `My Location (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`,
    region: 'Browser Geolocation',
    country: '',
    latitude,
    longitude,
  };
}
