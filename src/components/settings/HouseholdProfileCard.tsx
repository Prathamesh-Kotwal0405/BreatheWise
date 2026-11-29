import { SlidersHorizontal } from 'lucide-react';
import type { UserPreferences } from '../../types';
import { Card } from '../common/Card';

interface HouseholdProfileCardProps {
  preferences: UserPreferences;
  onEdit: () => void;
}

/**
 * Summarizes the household profile stored locally with a quick trigger to edit.
 */
export function HouseholdProfileCard({ preferences, onEdit }: HouseholdProfileCardProps) {
  const fields = [
    { label: 'City', value: preferences.city.name },
    { label: 'Family Size', value: String(preferences.familySize) },
    { label: 'Work Routine', value: preferences.workRoutine.toUpperCase() },
    { label: 'Primary Commute', value: preferences.commuteMethod.replace('_', ' ') },
  ];

  return (
    <Card as="section" ariaLabel="Household personalization summary">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-slate-900">Household Profile</h2>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit Preferences</span>
        </button>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        {fields.map((field) => (
          <div key={field.label} className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">{field.label}</dt>
            <dd className="mt-0.5 font-semibold capitalize text-slate-900">{field.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
