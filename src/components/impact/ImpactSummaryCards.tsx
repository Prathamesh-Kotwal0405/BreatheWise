import { Bus, CheckCircle2, Fuel, Leaf } from 'lucide-react';
import type { ImpactSummary } from '../../utils/impactCalculator';
import { Card } from '../common/Card';

/**
 * Displays the four environmental impact summary KPI cards.
 */
export function ImpactSummaryCards({ summary }: { summary: ImpactSummary }) {
  const cards = [
    {
      label: 'Est. CO2 Avoided',
      value: summary.totalCo2AvoidedKg,
      unit: 'kg',
      subtext: `${summary.weeklyCo2Kg} kg this week · ${summary.monthlyCo2Kg} kg this month`,
      icon: Leaf,
      color: 'text-teal-800',
      testId: 'total-co2-avoided',
      ariaLabel: 'Estimated CO2 avoided',
    },
    {
      label: 'Actions Completed',
      value: summary.totalActionsCompleted,
      unit: '',
      subtext: 'Logged across planner and sustainable habits',
      icon: CheckCircle2,
      color: 'text-emerald-800',
      ariaLabel: 'Sustainable actions completed',
    },
    {
      label: 'Est. Fuel Savings',
      value: summary.totalFuelSavedLiters,
      unit: 'L',
      subtext: 'Estimated petrol/diesel saved from low-emission trips',
      icon: Fuel,
      color: 'text-sky-800',
      ariaLabel: 'Estimated fuel savings',
    },
    {
      label: 'Alt. Transport Trips',
      value: summary.alternativeTransportActions,
      unit: '',
      subtext: 'Metro, bus, cycling, or avoided solo drives',
      icon: Bus,
      color: 'text-teal-800',
      ariaLabel: 'Alternative transport usage',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} ariaLabel={item.ariaLabel}>
            <div
              className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wide ${item.color}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </div>
            <p data-testid={item.testId} className="mt-2 text-3xl font-extrabold text-slate-900">
              {item.value}{' '}
              {item.unit && (
                <span className="text-sm font-medium text-slate-500">{item.unit}</span>
              )}
            </p>
            <p className="mt-1 text-xs text-slate-600">{item.subtext}</p>
          </Card>
        );
      })}
    </div>
  );
}
