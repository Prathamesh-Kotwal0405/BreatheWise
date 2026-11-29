import { useMemo } from 'react';
import { Leaf, Moon, Sun, Sunrise } from 'lucide-react';
import { useBreathwise } from '../hooks/useBreathwise';
import type { PlannerActivity, PlannerTimeOfDay } from '../types';
import { generateDailyPlannerActivities } from '../utils/recommendationEngine';
import { AqiBadge } from '../components/common/AqiBadge';
import { Card } from '../components/common/Card';
import { PlannerSectionCard } from '../components/planner/PlannerSectionCard';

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
  const { airQuality, preferences, completedPlannerIds, togglePlannerActivity } = useBreathwise();

  const activities = useMemo(
    () => generateDailyPlannerActivities(airQuality.aqi, preferences),
    [airQuality.aqi, preferences]
  );

  const completedCount = activities.filter((item) => completedPlannerIds.includes(item.id)).length;
  const completionPct =
    activities.length > 0 ? Math.round((completedCount / activities.length) * 100) : 0;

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
              <p
                data-testid="planner-completion-pct"
                className="text-xl font-extrabold text-teal-950"
              >
                {completionPct}%{' '}
                <span className="text-xs font-medium text-teal-700">
                  ({completedCount}/{activities.length})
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {SECTIONS.map((section) => (
          <PlannerSectionCard
            key={section.key}
            title={section.title}
            subtitle={section.subtitle}
            icon={section.icon}
            activities={grouped[section.key]}
            completedIds={completedPlannerIds}
            onToggle={togglePlannerActivity}
          />
        ))}
      </div>
    </div>
  );
}
