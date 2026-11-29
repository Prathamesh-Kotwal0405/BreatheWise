import { useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Leaf,
  Moon,
  Sun,
  Sunrise,
} from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import type { PlannerActivity, PlannerTimeOfDay } from '../types';
import { generateDailyPlannerActivities } from '../utils/recommendationEngine';
import { AqiBadge } from '../components/common/AqiBadge';
import { Card } from '../components/common/Card';

const SECTIONS: Array<{
  key: PlannerTimeOfDay;
  title: string;
  subtitle: string;
  icon: typeof Sunrise;
}> = [
  {
    key: 'morning',
    title: 'Morning Routine',
    subtitle: 'Exercise guidance, ventilation check, and morning indoor prep',
    icon: Sunrise,
  },
  {
    key: 'afternoon',
    title: 'Afternoon Routine',
    subtitle: 'Commuting choices, energy saving, and daytime indoor care',
    icon: Sun,
  },
  {
    key: 'evening',
    title: 'Evening Routine',
    subtitle: 'Household pollution reduction, sustainable habits, and next-day prep',
    icon: Moon,
  },
];

export function PlannerPage() {
  const {
    airQuality,
    preferences,
    completedPlannerIds,
    togglePlannerActivity,
  } = useBreathwise();

  const activities = useMemo(
    () => generateDailyPlannerActivities(airQuality.aqi, preferences),
    [airQuality.aqi, preferences]
  );

  const completedCount = activities.filter((item) =>
    completedPlannerIds.includes(item.id)
  ).length;
  const totalCount = activities.length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const co2CompletedKg = useMemo(() => {
    const sum = activities
      .filter((item) => completedPlannerIds.includes(item.id))
      .reduce((acc, item) => acc + item.estimatedCo2Kg, 0);
    return Math.round(sum * 100) / 100;
  }, [activities, completedPlannerIds]);

  const totalPotentialCo2Kg = useMemo(() => {
    const sum = activities.reduce((acc, item) => acc + item.estimatedCo2Kg, 0);
    return Math.round(sum * 100) / 100;
  }, [activities]);

  const grouped = useMemo(() => {
    const map: Record<PlannerTimeOfDay, PlannerActivity[]> = {
      morning: [],
      afternoon: [],
      evening: [],
    };
    for (const act of activities) {
      map[act.timeOfDay].push(act);
    }
    return map;
  }, [activities]);

  return (
    <div className="space-y-6">
      {/* Progress Summary */}
      <Card as="section" ariaLabel="Daily routine progress">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                Personalized Clean-Air Daily Plan
              </h2>
              <AqiBadge category={airQuality.category} size="sm" />
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Adapted for {airQuality.location.name} (AQI {airQuality.aqi}) and your{' '}
              {preferences.workRoutine.toUpperCase()} schedule.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2.5">
              <p className="text-xs font-medium text-teal-800">Daily Completion</p>
              <p data-testid="planner-completion-pct" className="text-xl font-extrabold text-teal-950">
                {completionPct}%{' '}
                <span className="text-xs font-medium text-teal-700">
                  ({completedCount}/{totalCount})
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5">
              <div className="flex items-center gap-1 text-xs font-medium text-emerald-800">
                <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Est. CO2 Avoided Today</span>
              </div>
              <p className="text-xl font-extrabold text-emerald-950">
                {co2CompletedKg} kg{' '}
                <span className="text-xs font-medium text-emerald-700">
                  / {totalPotentialCo2Kg} kg
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily planner completion progress"
            className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Morning / Afternoon / Evening Sections */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {SECTIONS.map((section) => {
          const Icon = section.icon;
          const items = grouped[section.key];

          return (
            <Card key={section.key} as="section" ariaLabel={section.title}>
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{section.title}</h3>
                  <p className="text-xs text-slate-600">{section.subtitle}</p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {items.map((activity) => {
                  const isDone = completedPlannerIds.includes(activity.id);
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
                          onClick={() => togglePlannerActivity(activity)}
                          aria-pressed={isDone}
                          aria-label={`Mark "${activity.title}" as ${
                            isDone ? 'incomplete' : 'completed'
                          }`}
                          className="mt-0.5 shrink-0 text-teal-700 hover:text-teal-900"
                        >
                          {isDone ? (
                            <CheckCircle2
                              className="h-5 w-5 text-emerald-600"
                              aria-hidden="true"
                            />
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
        })}
      </div>
    </div>
  );
}
