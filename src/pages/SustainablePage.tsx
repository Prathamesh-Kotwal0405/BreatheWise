import { useMemo, useState } from 'react';
import { Check, Leaf, Sparkles } from 'lucide-react';
import { SUSTAINABLE_ALTERNATIVES } from '../data/presets';
import { useBreathwise } from '../context/BreathwiseContext';
import type { SustainableCategory } from '../types';
import { Card } from '../components/common/Card';

const CATEGORY_LABELS: Array<{ value: 'all' | SustainableCategory; label: string }> = [
  { value: 'all', label: 'All Categories' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'household_energy', label: 'Household Energy' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'waste_management', label: 'Waste Management' },
  { value: 'food_lifestyle', label: 'Food & Lifestyle' },
  { value: 'outdoor_activities', label: 'Outdoor Activities' },
];

export function SustainablePage() {
  const {
    preferences,
    adoptedAlternativeIds,
    toggleAdoptedAlternative,
  } = useBreathwise();
  const [selectedCategory, setSelectedCategory] = useState<'all' | SustainableCategory>('all');

  const sortedAndFiltered = useMemo(() => {
    const base =
      selectedCategory === 'all'
        ? SUSTAINABLE_ALTERNATIVES
        : SUSTAINABLE_ALTERNATIVES.filter((item) => item.category === selectedCategory);

    // Prioritize items matching the user's commute method
    return [...base].sort((a, b) => {
      const aMatch = a.recommendedFor?.includes(preferences.commuteMethod) ? 1 : 0;
      const bMatch = b.recommendedFor?.includes(preferences.commuteMethod) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [preferences.commuteMethod, selectedCategory]);

  const adoptedAnnualPotential = useMemo(() => {
    return SUSTAINABLE_ALTERNATIVES.filter((item) =>
      adoptedAlternativeIds.includes(item.id)
    ).reduce((sum, item) => sum + item.annualCo2SavedKg, 0);
  }, [adoptedAlternativeIds]);

  return (
    <div className="space-y-6">
      <Card as="section" ariaLabel="Adopted sustainable alternatives summary">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Sustainable Everyday Alternatives
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Personalized for a household of {preferences.familySize} ({preferences.commuteMethod.replace('_', ' ')} commute).
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5">
            <Leaf className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-emerald-800">
                Adopted Habits ({adoptedAlternativeIds.length}/{SUSTAINABLE_ALTERNATIVES.length})
              </p>
              <p className="text-base font-extrabold text-emerald-950">
                ~{adoptedAnnualPotential} kg CO2/year potential
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sustainable category filters">
        {CATEGORY_LABELS.map((cat) => {
          const active = selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-teal-700 bg-teal-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Recommendation Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {sortedAndFiltered.map((item) => {
          const isAdopted = adoptedAlternativeIds.includes(item.id);
          const isPersonalizedMatch = item.recommendedFor?.includes(preferences.commuteMethod);

          return (
            <Card
              key={item.id}
              as="article"
              ariaLabel={item.suggestedAlternative}
              className={`flex flex-col justify-between ${
                isAdopted ? 'border-emerald-300 bg-emerald-50/30' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                    {item.category.replace('_', ' ')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isPersonalizedMatch && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-semibold text-teal-900">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Recommended for you
                      </span>
                    )}
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                      {item.estimatedImpactLabel}
                    </span>
                  </div>
                </div>

                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Existing Habit
                    </dt>
                    <dd className="mt-0.5 text-slate-600">{item.existingHabit}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-teal-800">
                      Suggested Alternative
                    </dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {item.suggestedAlternative}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Environmental Benefit
                    </dt>
                    <dd className="mt-0.5 text-slate-700">{item.environmentalBenefit}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Practical Implementation
                    </dt>
                    <dd className="mt-0.5 text-slate-700">{item.practicalImplementation}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => toggleAdoptedAlternative(item.id)}
                  aria-pressed={isAdopted}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    isAdopted
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'border border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100'
                  }`}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{isAdopted ? 'Adopted' : 'Mark as Adopted'}</span>
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
