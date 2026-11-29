import { useState } from 'react';
import { LocateFixed, MapPin, RefreshCw } from 'lucide-react';
import { PRESET_CITIES } from '../../data/presets';
import { useBreathwise } from '../../hooks/useBreathwise';
import { findNearestPresetOrCustomLocation } from '../../services/airQualityService';
import { LocationSearchBox } from './LocationSearchBox';

/**
 * Location controls for preset city selection, browser geolocation, AQI refresh, and global search.
 */
export function LocationSelector() {
  const { preferences, isLoadingAqi, selectLocation, refreshAirQuality, pushToast } =
    useBreathwise();
  const [isLocating, setIsLocating] = useState(false);

  const handleUseGeolocation = () => {
    if (!('geolocation' in navigator)) {
      pushToast('Browser geolocation is not supported on this device.', 'warning');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const matched = findNearestPresetOrCustomLocation(
          position.coords.latitude,
          position.coords.longitude
        );
        setIsLocating(false);
        void selectLocation(matched);
      },
      () => {
        setIsLocating(false);
        pushToast(
          'Location permission declined or unavailable. Select a city manually.',
          'warning'
        );
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="h-4.5 w-4.5 text-teal-700" aria-hidden="true" />
          <label htmlFor="preset-city-select" className="text-sm font-medium text-slate-700">
            City:
          </label>
          <select
            id="preset-city-select"
            value={preferences.city.id}
            onChange={(e) => {
              const found = PRESET_CITIES.find((c) => c.id === e.target.value);
              if (found) {
                void selectLocation(found);
              }
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
          >
            {PRESET_CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
            {!PRESET_CITIES.some((c) => c.id === preferences.city.id) && (
              <option value={preferences.city.id}>{preferences.city.name}</option>
            )}
          </select>
        </div>

        <button
          type="button"
          onClick={handleUseGeolocation}
          disabled={isLocating}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <LocateFixed className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <span>{isLocating ? 'Locating...' : 'Use My Location'}</span>
        </button>

        <button
          type="button"
          onClick={() => void refreshAirQuality()}
          disabled={isLoadingAqi}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoadingAqi ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Refresh AQI</span>
        </button>
      </div>

      <LocationSearchBox
        selectedCityId={preferences.city.id}
        onSelectCity={(city) => void selectLocation(city)}
      />
    </div>
  );
}
