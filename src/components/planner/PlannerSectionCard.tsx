import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import type { PlannerActivity } from '../../types';
import { Card } from '../common/Card';

interface PlannerSectionCardProps {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  activities: PlannerActivity[];
  completedIds: string[];
  onToggle: (activity: PlannerActivity) => void;
}

/**
 * Displays a Morning, Afternoon, or Evening routine block with interactive completion toggles.
 */
export function PlannerSectionCard({
  title,
  subtitle,
  icon: Icon,
  activities,
  completedIds,
  onToggle,
}: PlannerSectionCardProps) {
  return (
    <Card as="section" ariaLabel={title}>
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-600">{subtitle}</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {activities.map((activity) => {
          const isDone = completedIds.includes(activity.id);
          return (
            <div
              key={activity.id}
              className={`rounded-xl border p-3.5 transition-colors ${
                isDone
                  ? 'border-emerald-300 bg-emerald-50/50'
                  : 'border-slate-200 bg-white hover:border-teal-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggle(activity)}
                  aria-pressed={isDone}
                  aria-label={`Mark "${activity.title}" as ${isDone ? 'incomplete' : 'completed'}`}
                  className="mt-0.5 shrink-0 text-teal-700 hover:text-teal-900"
                >
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-400" aria-hidden="true" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                      {activity.categoryLabel}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      ~{activity.estimatedCo2Kg} kg CO2
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-sm font-semibold ${
                      isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                    }`}
                  >
                    {activity.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {activity.description}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                    Why: {activity.reason}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
