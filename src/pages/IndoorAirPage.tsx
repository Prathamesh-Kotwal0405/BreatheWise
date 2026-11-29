import { useMemo, useState } from 'react';
import { Home, Wind } from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import type { IndoorTopic } from '../types';
import { isHighPollution } from '../utils/aqiUtils';
import { getIndoorGuideForAqi } from '../utils/recommendationEngine';
import { AqiBadge } from '../components/common/AqiBadge';
import { Card } from '../components/common/Card';
import { FilterTabs } from '../components/common/FilterTabs';
import { IndoorGuideCard } from '../components/indoor-air/IndoorGuideCard';

const TOPIC_FILTERS: Array<{ value: 'all' | IndoorTopic; label: string }> = [
  { value: 'all', label: 'All Topics' },
  { value: 'ventilation', label: 'Ventilation' },
  { value: 'dust', label: 'Dust Reduction' },
  { value: 'cooking', label: 'Cooking Smoke' },
  { value: 'humidity', label: 'Humidity' },
  { value: 'purifier', label: 'Air Purifiers' },
  { value: 'smoking', label: 'Smoke-Free Home' },
  { value: 'sources', label: 'Household Sources' },
];

export function IndoorAirPage() {
  const { airQuality, preferences } = useBreathwise();
  const [selectedTopic, setSelectedTopic] = useState<'all' | IndoorTopic>('all');

  const items = useMemo(
    () => getIndoorGuideForAqi(airQuality.aqi, preferences),
    [airQuality.aqi, preferences]
  );

  const filteredItems = useMemo(
    () =>
      selectedTopic === 'all'
        ? items
        : items.filter((item) => item.topic === selectedTopic),
    [items, selectedTopic]
  );

  const highPollution = isHighPollution(airQuality.category);

  return (
    <div className="space-y-6">
      <Card
        as="section"
        ariaLabel="Live outdoor to indoor ventilation guidance"
        className={
          highPollution
            ? 'border-amber-300 bg-amber-50/70'
            : 'border-emerald-200 bg-emerald-50/60'
        }
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-teal-700 shadow-xs">
            {highPollution ? (
              <Home className="h-5 w-5 text-amber-700" aria-hidden="true" />
            ) : (
              <Wind className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                {highPollution
                  ? 'Keep Windows Closed — High Outdoor Pollution'
                  : 'Safe Window Ventilation Window Available'}
              </h2>
              <AqiBadge category={airQuality.category} size="sm" />
            </div>
            <p className="mt-1 text-sm text-slate-700">
              {highPollution
                ? `Outdoor AQI in ${airQuality.location.name} is ${airQuality.aqi} (${airQuality.category}). Keep exterior windows closed and focus on indoor source control and wet dust removal.`
                : `Outdoor AQI in ${airQuality.location.name} is ${airQuality.aqi} (${airQuality.category}). Brief cross-ventilation helps flush indoor CO2 and cooking moisture.`}
            </p>
          </div>
        </div>
      </Card>

      <FilterTabs
        options={TOPIC_FILTERS}
        selected={selectedTopic}
        onSelect={setSelectedTopic}
        ariaLabel="Filter indoor air topics"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredItems.map((item) => (
          <IndoorGuideCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
