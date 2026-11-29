import { describe, expect, it, vi } from 'vitest';
import { PRESET_CITIES } from '../data/presets';
import {
  fetchAirQualityForLocation,
  findNearestPresetOrCustomLocation,
  searchLocations,
} from '../services/airQualityService';

describe('Air Quality Service (Open-Meteo, caching, geolocation, demo fallback)', () => {
  it('fetches Open-Meteo forecast and serves cached snapshot within TTL', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('air-quality-api.open-meteo.com')) {
        return new Response(
          JSON.stringify({
            current: { pm2_5: 72.4, pm10: 130.2, us_aqi: 162 },
            hourly: {
              time: ['2026-11-29T08:00', '2026-11-29T10:00'],
              pm2_5: [72.4, 64.1],
              pm10: [130.2, 118.0],
              us_aqi: [162, 150],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          current: { temperature_2m: 20.5, relative_humidity_2m: 55 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const first = await fetchAirQualityForLocation(PRESET_CITIES[0], { forceRefresh: true });
    expect(first.source).toBe('forecast');
    expect(first.aqi).toBe(162);
    expect(first.category).toBe('Poor');
    expect(first.temperatureC).toBe(20.5);
    expect(first.humidityPercent).toBe(55);
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    const second = await fetchAirQualityForLocation(PRESET_CITIES[0]);
    expect(second.source).toBe('cached');
    expect(second.aqi).toBe(162);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('falls back to clearly labeled demo baseline when external API fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network offline'));

    const reading = await fetchAirQualityForLocation(PRESET_CITIES[3], { forceRefresh: true });
    expect(reading.source).toBe('demo');
    expect(reading.location.id).toBe('bengaluru-in');
    expect(reading.hourlyTrend.length).toBeGreaterThan(0);
  });

  it('searches locations remotely and falls back to preset matches offline', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          results: [
            {
              id: 1269515,
              name: 'Jaipur',
              admin1: 'Rajasthan',
              country: 'India',
              latitude: 26.9124,
              longitude: 75.7873,
            },
          ],
        }),
        { status: 200 }
      )
    );

    const remoteResults = await searchLocations('Jaipur');
    expect(remoteResults[0]?.name).toBe('Jaipur');

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Offline'));
    const offlineMatches = await searchLocations('Delhi');
    expect(offlineMatches.some((c) => c.name === 'New Delhi')).toBe(true);
  });

  it('matches nearby coordinates to preset cities and creates custom label for distant coordinates', () => {
    const nearDelhi = findNearestPresetOrCustomLocation(28.62, 77.21);
    expect(nearDelhi.id).toBe('delhi-in');

    const distant = findNearestPresetOrCustomLocation(10.0, 76.2);
    expect(distant.id).toContain('gps-');
    expect(distant.region).toBe('Browser Geolocation');
  });
});
