import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { SustainableAlternative } from '../../types';
import { Card } from '../common/Card';

interface AlternativeCardProps {
  item: SustainableAlternative;
  isAdopted: boolean;
  isPersonalizedMatch: boolean;
  onToggleAdopted: (id: string) => void;
}

/**
 * Displays a sustainable lifestyle alternative with habit comparison and adoption state.
 */
export const AlternativeCard = React.memo(function AlternativeCard({
  item,
  isAdopted,
  isPersonalizedMatch,
  onToggleAdopted,
}: AlternativeCardProps) {
  return (
    <Card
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
            <dd className="mt-0.5 font-semibold text-slate-900">{item.suggestedAlternative}</dd>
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
          onClick={() => onToggleAdopted(item.id)}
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
});
