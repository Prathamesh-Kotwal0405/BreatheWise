import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildDemoAirQualityReading,
  fetchAirQualityForLocation,
} from '../services/airQualityService';
import type { AirQualityReading, CityLocation } from '../types';

/**
 * Manages air quality data fetching, caching status, and offline demo fallback for the active city.
 */
export function useAirQuality(initialCity: CityLocation) {
  const [airQuality, setAirQuality] = useState<AirQualityReading>(() =>
    buildDemoAirQualityReading(initialCity)
  );
  const [isLoadingAqi, setIsLoadingAqi] = useState<boolean>(true);
  const [aqiError, setAqiError] = useState<string | null>(null);
  const initialCityRef = useRef(initialCity);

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
    void loadAqi(initialCityRef.current, false);
  }, [loadAqi]);

  return { airQuality, isLoadingAqi, aqiError, loadAqi };
}
