import type { ImpactActionLog, SimulatorScenario } from '../types';

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'car_to_transit',
    title: 'Replace a 10 km car commute with public transport',
    description: 'Swap a 10 km solo petrol car round-trip for metro or city bus service.',
    unitLabel: 'commutes / week',
    defaultFrequencyPerWeek: 3,
    maxFrequencyPerWeek: 7,
    co2PerUnitKg: 1.4,
    fuelSavedPerUnitLiters: 0.75,
    benefits: [
      'Avoids solo tailpipe CO2 and urban nitrogen oxide emissions',
      'Saves petrol expenses every week',
      'Reduces peak-hour road congestion',
    ],
    formulaExplanation:
      'CO2 avoided = trips × (10 km × (0.19 kg CO2/km car − 0.05 kg CO2/km public transit)) = trips × 1.40 kg CO2',
    assumptions: [
      'Assumes average hatchback petrol car emitting ~0.19 kg CO2/km vs ~0.05 kg CO2/passenger-km on urban bus/metro.',
      'Assumes average urban fuel economy of ~13.3 km/L (0.75 L saved per 10 km car trip avoided).',
      'These are carbon and fuel estimates; individual CO2 changes do not translate directly to a measurable local PM2.5 drop.',
    ],
  },
  {
    id: 'avoid_trip',
    title: 'Avoid an unnecessary vehicle trip',
    description: 'Batch local errands or walk/cycle instead of taking a short 6 km motorized trip.',
    unitLabel: 'trips avoided / week',
    defaultFrequencyPerWeek: 2,
    maxFrequencyPerWeek: 10,
    co2PerUnitKg: 1.14,
    fuelSavedPerUnitLiters: 0.45,
    benefits: [
      'Eliminates high-emission cold-start engine idling',
      'Cuts fuel waste on congested neighborhood streets',
      'Encourages active, community-oriented errands when AQI allows',
    ],
    formulaExplanation: 'CO2 avoided = trips × (6 km × 0.19 kg CO2/km) = trips × 1.14 kg CO2',
    assumptions: [
      'Assumes an average 6 km round-trip errand in a small petrol vehicle (~0.19 kg CO2/km).',
      'Fuel saved estimated at 0.45 L per avoided 6 km trip.',
    ],
  },
  {
    id: 'reduce_electricity',
    title: 'Reduce household electricity consumption',
    description:
      'Save 3 kWh per day by setting AC to 25°C, switching off standby loads, and using timers on geysers.',
    unitLabel: 'days / week',
    defaultFrequencyPerWeek: 5,
    maxFrequencyPerWeek: 7,
    co2PerUnitKg: 2.13,
    fuelSavedPerUnitLiters: 0,
    benefits: [
      'Lowers monthly electricity bills',
      'Reduces thermal power plant fossil-fuel load',
      'Extends appliance lifespan',
    ],
    formulaExplanation: 'CO2 avoided = days × (3 kWh/day × 0.71 kg CO2/kWh) = days × 2.13 kg CO2',
    assumptions: [
      'Uses an illustrative Indian grid emission factor of ~0.71 kg CO2 per kWh.',
      'Assumes 3 kWh/day reduction from heating/cooling optimization and standby elimination.',
    ],
  },
  {
    id: 'reusable_bags',
    title: 'Adopt reusable shopping bags',
    description: 'Replace single-use plastic shopping bags with cloth or jute carry bags.',
    unitLabel: 'shopping trips / week',
    defaultFrequencyPerWeek: 4,
    maxFrequencyPerWeek: 14,
    co2PerUnitKg: 0.12,
    fuelSavedPerUnitLiters: 0,
    benefits: [
      'Prevents ~3 single-use plastic bags per shopping trip from entering waste streams',
      'Reduces risk of plastic waste open-burning smoke',
      'Easy zero-learning-curve family habit',
    ],
    formulaExplanation: 'CO2 avoided = trips × (3 bags × 0.04 kg CO2/bag) = trips × 0.12 kg CO2',
    assumptions: [
      'Assumes 3 single-use HDPE bags avoided per grocery/market trip (~0.04 kg CO2 lifecycle footprint per bag).',
    ],
  },
];

/**
 * Generates baseline 6-day impact logs relative to today for initial charts.
 */
export function createInitialImpactLogs(): ImpactActionLog[] {
  const now = new Date();
  const formatOffsetDate = (daysAgo: number): string => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().slice(0, 10);
  };

  return [
    {
      id: 'seed-1',
      date: formatOffsetDate(6),
      label: 'Took metro instead of car (10 km)',
      category: 'transport',
      co2AvoidedKg: 1.4,
      fuelSavedLiters: 0.75,
    },
    {
      id: 'seed-2',
      date: formatOffsetDate(5),
      label: 'Reduced geyser & AC standby electricity',
      category: 'energy',
      co2AvoidedKg: 2.13,
      fuelSavedLiters: 0,
    },
    {
      id: 'seed-3',
      date: formatOffsetDate(4),
      label: 'Batched grocery errands & used cloth bags',
      category: 'waste',
      co2AvoidedKg: 1.26,
      fuelSavedLiters: 0.45,
    },
    {
      id: 'seed-4',
      date: formatOffsetDate(3),
      label: 'Took bus for office commute',
      category: 'transport',
      co2AvoidedKg: 1.4,
      fuelSavedLiters: 0.75,
    },
    {
      id: 'seed-5',
      date: formatOffsetDate(2),
      label: 'Switched off non-essential lighting & standby plugs',
      category: 'energy',
      co2AvoidedKg: 2.13,
      fuelSavedLiters: 0,
    },
    {
      id: 'seed-6',
      date: formatOffsetDate(1),
      label: 'Completed indoor smog-safe routine',
      category: 'planner',
      co2AvoidedKg: 0.9,
      fuelSavedLiters: 0,
    },
  ];
}
