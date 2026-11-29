import { useMemo, useState } from 'react';
import { Home, ShieldCheck, Wind } from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import type { IndoorTopic } from '../types';
import { isHighPollution } from '../utils/aqiUtils';
import { getIndoorGuideForAqi } from '../utils/recommendationEngine';
import { AqiBadge } from '../components/common/AqiBadge';
import { Card } from '../components/common/Card';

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
      {/* Live Ventilation Guardrail Banner */}
      <Card
        as="section"
        ariaLabel="Live outdoor to indoor ventilation guidance"
        className={
          highPollution
            ? 'border-amber-300 bg-amber-50/70'
            : 'border-emerald-200 bg-emerald-50/60'
        }
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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
        </div>
      </Card>

      {/* Topic Filter Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter indoor air topics">
        {TOPIC_FILTERS.map((filter) => {
          const active = selectedTopic === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedTopic(filter.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-teal-700 bg-teal-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Guide Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredItems.map((item) => {
          const effortBadge =
            item.effortCost === 'Free / Zero Cost'
              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
              : item.effortCost === 'Low Cost'
                ? 'bg-teal-100 text-teal-900 border-teal-300'
                : 'bg-sky-100 text-sky-900 border-sky-300';

          return (
            <Card key={item.id} as="article" ariaLabel={item.title} className="flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${effortBadge}`}
                  >
                    {item.effortCost}
                  </span>
                </div>

                <div className="rounded-xl border border-teal-100 bg-teal-50/60 px-3 py-2 text-xs font-medium text-teal-950">
                  <ShieldCheck className="mr-1.5 inline h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  {item.aqiDynamicNote}
                </div>

                <dl className="space-y-2.5 text-sm">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Identified Problem
                    </dt>
                    <dd className="mt-0.5 text-slate-700">{item.problem}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-teal-800">
                      Recommended Solution
                    </dt>
                    <dd className="mt-0.5 text-slate-800">{item.solution}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Why It Matters
                    </dt>
                    <dd className="mt-0.5 text-slate-700">{item.whyItMatters}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                      Expected Benefit
                    </dt>
                    <dd className="mt-0.5 font-medium text-emerald-900">{item.expectedBenefit}</dd>
                  </div>
                </dl>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
