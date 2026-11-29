import { useMemo, useState } from 'react';
import { Leaf } from 'lucide-react';
import { SUSTAINABLE_ALTERNATIVES } from '../data/presets';
import { useBreathwise } from '../context/BreathwiseContext';
import type { SustainableCategory } from '../types';
import { Card } from '../components/common/Card';
import { FilterTabs } from '../components/common/FilterTabs';
import { AlternativeCard } from '../components/sustainable/AlternativeCard';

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
  const { preferences, adoptedAlternativeIds, toggleAdoptedAlternative } = useBreathwise();
  const [selectedCategory, setSelectedCategory] = useState<'all' | SustainableCategory>('all');

  const sortedAndFiltered = useMemo(() => {
    const base =
      selectedCategory === 'all'
        ? SUSTAINABLE_ALTERNATIVES
        : SUSTAINABLE_ALTERNATIVES.filter((item) => item.category === selectedCategory);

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
              Personalized for a household of {preferences.familySize} (
              {preferences.commuteMethod.replace('_', ' ')} commute).
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5">
            <Leaf className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-emerald-800">
                Adopted Habits ({adoptedAlternativeIds.length}/{SUSTAINABLE_ALTERNATIVES.length})
              </p>
              <p data-testid="adopted-co2-potential" className="text-base font-extrabold text-emerald-950">
                ~{adoptedAnnualPotential} kg CO2/year potential
              </p>
            </div>
          </div>
        </div>
      </Card>

      <FilterTabs
        options={CATEGORY_LABELS}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        ariaLabel="Sustainable category filters"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {sortedAndFiltered.map((item) => (
          <AlternativeCard
            key={item.id}
            item={item}
            isAdopted={adoptedAlternativeIds.includes(item.id)}
            isPersonalizedMatch={Boolean(
              item.recommendedFor?.includes(preferences.commuteMethod)
            )}
            onToggleAdopted={toggleAdoptedAlternative}
          />
        ))}
      </div>
    </div>
  );
}
