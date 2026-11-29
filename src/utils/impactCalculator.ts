import { SIMULATOR_SCENARIOS } from '../data/presets';
import type {
  ImpactActionLog,
  SimulatorScenario,
  SimulatorScenarioId,
} from '../types';

export interface ImpactSummary {
  totalCo2AvoidedKg: number;
  totalFuelSavedLiters: number;
  totalActionsCompleted: number;
  alternativeTransportActions: number;
  weeklyCo2Kg: number;
  monthlyCo2Kg: number;
}

export interface SimulatorResult {
  scenario: SimulatorScenario;
  frequencyPerWeek: number;
  weeklyCo2Kg: number;
  monthlyCo2Kg: number;
  annualCo2Kg: number;
  weeklyFuelLiters: number;
  annualFuelLiters: number;
}

export function calculateImpactSummary(logs: ImpactActionLog[]): ImpactSummary {
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);

  let totalCo2AvoidedKg = 0;
  let totalFuelSavedLiters = 0;
  let alternativeTransportActions = 0;
  let weeklyCo2Kg = 0;
  let monthlyCo2Kg = 0;

  for (const log of logs) {
    const co2 = Number.isFinite(log.co2AvoidedKg) ? Math.max(0, log.co2AvoidedKg) : 0;
    const fuel = Number.isFinite(log.fuelSavedLiters) ? Math.max(0, log.fuelSavedLiters) : 0;

    totalCo2AvoidedKg += co2;
    totalFuelSavedLiters += fuel;
    if (log.category === 'transport') {
      alternativeTransportActions += 1;
    }

    const logDate = new Date(`${log.date}T12:00:00`);
    if (!Number.isNaN(logDate.getTime())) {
      if (logDate >= sevenDaysAgo) {
        weeklyCo2Kg += co2;
      }
      if (logDate >= thirtyDaysAgo) {
        monthlyCo2Kg += co2;
      }
    }
  }

  return {
    totalCo2AvoidedKg: roundToTwo(totalCo2AvoidedKg),
    totalFuelSavedLiters: roundToTwo(totalFuelSavedLiters),
    totalActionsCompleted: logs.length,
    alternativeTransportActions,
    weeklyCo2Kg: roundToTwo(weeklyCo2Kg),
    monthlyCo2Kg: roundToTwo(monthlyCo2Kg),
  };
}

export function calculateSimulatorImpact(
  scenarioId: SimulatorScenarioId,
  frequencyPerWeek: number
): SimulatorResult {
  const scenario =
    SIMULATOR_SCENARIOS.find((item) => item.id === scenarioId) ?? SIMULATOR_SCENARIOS[0];
  const safeFreq = Math.max(
    0,
    Math.min(scenario.maxFrequencyPerWeek, Math.round(frequencyPerWeek))
  );

  const weeklyCo2Kg = roundToTwo(safeFreq * scenario.co2PerUnitKg);
  const monthlyCo2Kg = roundToTwo(weeklyCo2Kg * 4.33);
  const annualCo2Kg = roundToTwo(weeklyCo2Kg * 52);
  const weeklyFuelLiters = roundToTwo(safeFreq * scenario.fuelSavedPerUnitLiters);
  const annualFuelLiters = roundToTwo(weeklyFuelLiters * 52);

  return {
    scenario,
    frequencyPerWeek: safeFreq,
    weeklyCo2Kg,
    monthlyCo2Kg,
    annualCo2Kg,
    weeklyFuelLiters,
    annualFuelLiters,
  };
}

export function buildWeeklyChartData(
  logs: ImpactActionLog[]
): Array<{ day: string; co2Kg: number; actions: number }> {
  const days: Array<{ dateKey: string; day: string; co2Kg: number; actions: number }> = [];
  const today = new Date();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const dateKey = d.toISOString().slice(0, 10);
    const day = d.toLocaleDateString(undefined, { weekday: 'short' });
    days.push({ dateKey, day, co2Kg: 0, actions: 0 });
  }

  for (const log of logs) {
    const bucket = days.find((item) => item.dateKey === log.date);
    if (bucket) {
      bucket.co2Kg = roundToTwo(bucket.co2Kg + log.co2AvoidedKg);
      bucket.actions += 1;
    }
  }

  return days.map(({ day, co2Kg, actions }) => ({ day, co2Kg, actions }));
}

export function buildCategoryDistributionData(
  logs: ImpactActionLog[]
): Array<{ name: string; count: number; co2Kg: number }> {
  const labels: Record<ImpactActionLog['category'], string> = {
    transport: 'Alternative Transport',
    energy: 'Energy Saving',
    waste: 'Waste & Shopping',
    planner: 'Daily Routine',
  };

  const buckets: Record<ImpactActionLog['category'], { count: number; co2Kg: number }> = {
    transport: { count: 0, co2Kg: 0 },
    energy: { count: 0, co2Kg: 0 },
    waste: { count: 0, co2Kg: 0 },
    planner: { count: 0, co2Kg: 0 },
  };

  for (const log of logs) {
    buckets[log.category].count += 1;
    buckets[log.category].co2Kg = roundToTwo(buckets[log.category].co2Kg + log.co2AvoidedKg);
  }

  return (Object.keys(buckets) as ImpactActionLog['category'][]).map((key) => ({
    name: labels[key],
    count: buckets[key].count,
    co2Kg: buckets[key].co2Kg,
  }));
}

export function buildMonthlyProgressData(
  logs: ImpactActionLog[]
): Array<{ week: string; co2Kg: number }> {
  const today = new Date();
  const weeks = [
    { label: 'Week 1 (3 wks ago)', minDays: 21, maxDays: 28, co2Kg: 0 },
    { label: 'Week 2 (2 wks ago)', minDays: 14, maxDays: 21, co2Kg: 0 },
    { label: 'Week 3 (Last wk)', minDays: 7, maxDays: 14, co2Kg: 0 },
    { label: 'Week 4 (This wk)', minDays: 0, maxDays: 7, co2Kg: 0 },
  ];

  for (const log of logs) {
    const logDate = new Date(`${log.date}T12:00:00`);
    if (Number.isNaN(logDate.getTime())) continue;
    const diffDays = Math.floor((today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
    for (const week of weeks) {
      if (diffDays >= week.minDays && diffDays < week.maxDays) {
        week.co2Kg = roundToTwo(week.co2Kg + log.co2AvoidedKg);
        break;
      }
    }
  }

  return weeks.map(({ label, co2Kg }) => ({ week: label, co2Kg }));
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}
