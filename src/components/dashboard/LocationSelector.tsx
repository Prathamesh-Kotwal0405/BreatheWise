import { useEffect, useState } from 'react';
import { LocateFixed, MapPin, RefreshCw, Search } from 'lucide-react';
import { PRESET_CITIES } from '../../data/presets';
import { useBreathwise } from '../../context/BreathwiseContext';
import { useDebounce } from '../../hooks/useDebounce';
import {
  findNearestPresetOrCustomLocation,
  searchLocations,
} from '../../services/airQualityService';
import type { CityLocation } from '../../types';

export function LocationSelector() {
  const {
    preferences,
    isLoadingAqi,
    selectLocation,
    refreshAirQuality,
    pushToast,
  } = useBreathwise();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 350);
  const [searchResults, setSearchResults] = useState<CityLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    let active = true;
    if (debouncedQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    void searchLocations(debouncedQuery).then((results) => {
      if (active) {
        setSearchResults(results);
        setIsSearching(false);
      }
    });

    return () => {
      active = false;
    };
  }, [debouncedQuery]);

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

      {/* Debounced Location Search */}
      <div className="relative w-full lg:w-72">
        <label htmlFor="location-search-input" className="sr-only">
          Search any city for air quality
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="location-search-input"
            type="search"
            role="combobox"
            aria-expanded={showDropdown && query.trim().length >= 2}
            aria-controls="location-search-listbox"
            value={query}
            onFocus={() => setShowDropdown(true)}
            onBlur={() => {
              window.setTimeout(() => setShowDropdown(false), 180);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setShowDropdown(false);
              }
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            placeholder="Search any city (e.g., Jaipur)..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        {showDropdown && query.trim().length >= 2 && (
          <div
            id="location-search-listbox"
            role="listbox"
            aria-label="City search results"
            className="absolute right-0 left-0 z-20 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
          >
            {isSearching ? (
              <p className="px-3 py-2 text-xs text-slate-500">Searching locations...</p>
            ) : searchResults.length === 0 ? (
              <p className="px-3 py-2 text-xs text-slate-500">
                No matching cities found. Try another spelling.
              </p>
            ) : (
              searchResults.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  role="option"
                  aria-selected={city.id === preferences.city.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery('');
                    setShowDropdown(false);
                    void selectLocation(city);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50"
                >
                  <span className="font-medium text-slate-900">{city.name}</span>
                  <span className="text-xs text-slate-500">
                    {[city.region, city.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
