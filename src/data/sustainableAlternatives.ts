import type { SustainableAlternative } from '../types';

export const SUSTAINABLE_ALTERNATIVES: SustainableAlternative[] = [
  {
    id: 'alt-metro-bus',
    category: 'transportation',
    existingHabit: 'Solo petrol/diesel car commute (10 km round-trip daily)',
    suggestedAlternative: 'Switch 3–5 days/week to metro, city bus, or carpooling',
    environmentalBenefit: 'Cuts per-passenger tailpipe CO2, NOx, and urban road congestion.',
    practicalImplementation:
      'Pair metro or AC bus routes with a short walk or shared e-rickshaw for first/last-mile connectivity.',
    estimatedImpactLabel: '~240–400 kg CO2/year avoided',
    annualCo2SavedKg: 320,
    recommendedFor: ['car', 'motorbike'],
  },
  {
    id: 'alt-cycle-errands',
    category: 'transportation',
    existingHabit: 'Using a two-wheeler or car for short 1–3 km neighborhood errands',
    suggestedAlternative: 'Combine errands into one trip, walk (when AQI ≤ 100), or cycle',
    environmentalBenefit: 'Eliminates cold-start engine emissions, which burn fuel inefficiently.',
    practicalImplementation:
      'Keep a cloth tote near the door and batch grocery, pharmacy, and parcel pickups twice a week.',
    estimatedImpactLabel: '~75–120 kg CO2/year avoided',
    annualCo2SavedKg: 95,
    recommendedFor: ['car', 'motorbike'],
  },
  {
    id: 'alt-ac-thermostat',
    category: 'household_energy',
    existingHabit: 'Cooling rooms to 18–20°C or leaving geysers & appliances on standby',
    suggestedAlternative: 'Set AC to 24–26°C with ceiling fans, and switch off standby plugs',
    environmentalBenefit: 'Lowers peak grid electricity demand from coal-heavy power plants.',
    practicalImplementation:
      'Use smart power strips for TV/router setups and run water heaters on a 15-minute morning timer.',
    estimatedImpactLabel: '~180–260 kg CO2/year avoided',
    annualCo2SavedKg: 210,
  },
  {
    id: 'alt-led-solar',
    category: 'household_energy',
    existingHabit: 'Inefficient incandescent/CFL bulbs and afternoon indoor lighting',
    suggestedAlternative: 'Upgrade to BEE 5-star LED bulbs and maximize natural daylight',
    environmentalBenefit: 'Reduces household lighting electricity use by up to 75%.',
    practicalImplementation:
      'Replace the highest-use kitchen and living room bulbs first and dust light fixtures monthly.',
    estimatedImpactLabel: '~65–100 kg CO2/year avoided',
    annualCo2SavedKg: 80,
  },
  {
    id: 'alt-reusable-kit',
    category: 'shopping',
    existingHabit: 'Single-use plastic carry bags, bottled water, and disposable takeaway cups',
    suggestedAlternative: 'Carry foldable cloth bags, steel water bottles, and reusable tiffins',
    environmentalBenefit:
      'Reduces plastic manufacturing emissions and urban landfill/burning waste.',
    practicalImplementation:
      'Keep two compact cotton jhola bags inside every backpack, scooter boot, or car glovebox.',
    estimatedImpactLabel: '~25–45 kg CO2/year + 250+ plastic bags avoided',
    annualCo2SavedKg: 35,
  },
  {
    id: 'alt-local-repair',
    category: 'shopping',
    existingHabit: 'Frequent impulse online orders with single-item express packaging',
    suggestedAlternative:
      'Consolidate deliveries, buy local seasonal goods, and repair electronics',
    environmentalBenefit: 'Cuts last-mile delivery van emissions and cardboard/polybag waste.',
    practicalImplementation:
      'Wait 48 hours before checkout so household items arrive in one consolidated weekly shipment.',
    estimatedImpactLabel: '~50–90 kg CO2/year avoided',
    annualCo2SavedKg: 65,
  },
  {
    id: 'alt-compost-segregate',
    category: 'waste_management',
    existingHabit: 'Mixing wet kitchen scraps with dry recyclables in one bin',
    suggestedAlternative: 'Separate wet/dry waste at source and compost kitchen peels',
    environmentalBenefit:
      'Prevents methane emissions from landfills and stops toxic open waste burning.',
    practicalImplementation:
      'Use two color-coded kitchen bins and a breathable terracotta khamba composter on the balcony.',
    estimatedImpactLabel: '~110–160 kg CO2e/year avoided',
    annualCo2SavedKg: 135,
  },
  {
    id: 'alt-zero-burn',
    category: 'waste_management',
    existingHabit: 'Burning dry garden leaves or household cardboard in winter',
    suggestedAlternative:
      'Mulch fallen leaves in planters or hand over to municipal dry-waste collection',
    environmentalBenefit:
      'Directly prevents dense localized PM2.5, dioxin, and carbon monoxide smoke.',
    practicalImplementation:
      'Coordinate with your RWA/apartment association to create a shared leaf-mulch pit.',
    estimatedImpactLabel: 'High local smoke prevention + ~40 kg CO2/year',
    annualCo2SavedKg: 40,
  },
  {
    id: 'alt-plant-forward',
    category: 'food_lifestyle',
    existingHabit: 'High food waste and frequent packaged/ultra-processed meal deliveries',
    suggestedAlternative:
      'Plan weekly home-cooked local meals and adopt 2+ plant-forward days/week',
    environmentalBenefit: 'Lowers agricultural methane, cold-chain energy, and delivery packaging.',
    practicalImplementation:
      'Batch-cook dals, millets, and seasonal sabzis using a pressure cooker to save fuel too.',
    estimatedImpactLabel: '~150–250 kg CO2/year avoided',
    annualCo2SavedKg: 190,
  },
  {
    id: 'alt-aqi-aware-outdoors',
    category: 'outdoor_activities',
    existingHabit: 'Driving to distant malls or jogging along busy main roads during peak traffic',
    suggestedAlternative:
      'Choose green parks during low-AQI windows or community indoor yoga/stretching',
    environmentalBenefit:
      'Reduces personal exposure to roadside exhaust and avoids discretionary car trips.',
    practicalImplementation:
      'Check Breathwise Dashboard before heading out; shift workouts indoors whenever AQI exceeds 150.',
    estimatedImpactLabel: '~60–110 kg CO2/year + lower health exposure',
    annualCo2SavedKg: 85,
  },
];
