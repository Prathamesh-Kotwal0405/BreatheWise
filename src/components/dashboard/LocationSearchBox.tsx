import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { searchLocations } from '../../services/airQualityService';
import type { CityLocation } from '../../types';

interface LocationSearchBoxProps {
  selectedCityId: string;
  onSelectCity: (city: CityLocation) => void;
}

/**
 * Debounced city search combobox backed by Open-Meteo Geocoding with preset offline fallback.
 */
export function LocationSearchBox({ selectedCityId, onSelectCity }: LocationSearchBoxProps) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 350);
  const [searchResults, setSearchResults] = useState<CityLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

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

  const isListOpen = showDropdown && query.trim().length >= 2;

  return (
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
          aria-expanded={isListOpen}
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

      {isListOpen && (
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
                aria-selected={city.id === selectedCityId}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setQuery('');
                  setShowDropdown(false);
                  onSelectCity(city);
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
  );
}
