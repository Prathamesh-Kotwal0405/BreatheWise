import type {
  CityLocation,
  ImpactActionLog,
  IndoorGuideItem,
  SimulatorScenario,
  SustainableAlternative,
  UserPreferences,
} from '../types';

export const PRESET_CITIES: CityLocation[] = [
  {
    id: 'delhi-in',
    name: 'New Delhi',
    region: 'Delhi NCR',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.209,
  },
  {
    id: 'gurugram-in',
    name: 'Gurugram',
    region: 'Haryana',
    country: 'India',
    latitude: 28.4595,
    longitude: 77.0266,
  },
  {
    id: 'mumbai-in',
    name: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    latitude: 19.076,
    longitude: 72.8777,
  },
  {
    id: 'bengaluru-in',
    name: 'Bengaluru',
    region: 'Karnataka',
    country: 'India',
    latitude: 12.9716,
    longitude: 77.5946,
  },
  {
    id: 'kolkata-in',
    name: 'Kolkata',
    region: 'West Bengal',
    country: 'India',
    latitude: 22.5726,
    longitude: 88.3639,
  },
  {
    id: 'lucknow-in',
    name: 'Lucknow',
    region: 'Uttar Pradesh',
    country: 'India',
    latitude: 26.8467,
    longitude: 80.9462,
  },
  {
    id: 'pune-in',
    name: 'Pune',
    region: 'Maharashtra',
    country: 'India',
    latitude: 18.5204,
    longitude: 73.8567,
  },
  {
    id: 'hyderabad-in',
    name: 'Hyderabad',
    region: 'Telangana',
    country: 'India',
    latitude: 17.385,
    longitude: 78.4867,
  },
  {
    id: 'chennai-in',
    name: 'Chennai',
    region: 'Tamil Nadu',
    country: 'India',
    latitude: 13.0827,
    longitude: 80.2707,
  },
  {
    id: 'ahmedabad-in',
    name: 'Ahmedabad',
    region: 'Gujarat',
    country: 'India',
    latitude: 23.0225,
    longitude: 72.5714,
  },
];

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  onboardingCompleted: false,
  city: PRESET_CITIES[0],
  familySize: 4,
  hasChildren: true,
  hasElderly: false,
  hasRespiratorySensitivity: false,
  workRoutine: 'hybrid',
  commuteMethod: 'public_transit',
  outdoorFrequency: 'few_times_week',
};

export const DEMO_CITY_BASELINES: Record<
  string,
  { aqi: number; pm25: number; pm10: number; temp: number; humidity: number }
> = {
  'delhi-in': { aqi: 268, pm25: 178, pm10: 254, temp: 16, humidity: 68 },
  'gurugram-in': { aqi: 245, pm25: 158, pm10: 232, temp: 16, humidity: 65 },
  'lucknow-in': { aqi: 215, pm25: 132, pm10: 198, temp: 17, humidity: 70 },
  'kolkata-in': { aqi: 164, pm25: 88, pm10: 146, temp: 22, humidity: 66 },
  'mumbai-in': { aqi: 128, pm25: 58, pm10: 112, temp: 28, humidity: 64 },
  'ahmedabad-in': { aqi: 142, pm25: 66, pm10: 124, temp: 24, humidity: 48 },
  'pune-in': { aqi: 92, pm25: 38, pm10: 76, temp: 24, humidity: 52 },
  'hyderabad-in': { aqi: 84, pm25: 34, pm10: 68, temp: 26, humidity: 54 },
  'chennai-in': { aqi: 68, pm25: 26, pm10: 54, temp: 29, humidity: 72 },
  'bengaluru-in': { aqi: 54, pm25: 20, pm10: 42, temp: 23, humidity: 58 },
};

export const INDOOR_AIR_GUIDE_ITEMS: Omit<IndoorGuideItem, 'aqiDynamicNote'>[] = [
  {
    id: 'ventilation',
    topic: 'ventilation',
    title: 'Smart Timed Ventilation & Draft Sealing',
    problem:
      'Opening windows during high winter smog lets fine PM2.5 particles flood living spaces, while keeping rooms sealed all week traps CO2 and indoor fumes.',
    solution:
      'Check outdoor AQI before opening windows. When outdoor AQI is Good or Satisfactory, cross-ventilate for 15–20 minutes during midday warmth. When AQI exceeds 100, keep windows closed and seal bottom door gaps with rolled cotton towels or weather-strip tape.',
    whyItMatters:
      'PM2.5 penetrates standard window mesh and accumulates indoors within 30 minutes of peak traffic or evening thermal inversion.',
    expectedBenefit: 'Reduces indoor PM2.5 infiltration by 35–60% during smog episodes.',
    effortCost: 'Free / Zero Cost',
    isWindowVentilation: true,
  },
  {
    id: 'dust',
    topic: 'dust',
    title: 'Wet Mopping Instead of Dry Sweeping',
    problem:
      'Dry broom sweeping (jhadu) and feather dusting kick settled fine dust and allergens back into the breathing zone.',
    solution:
      'Switch to damp mopping floors and wiping shelves, window sills, and ceiling fans with a slightly wet microfiber cloth. Place washable coir or rubber mats at entrances and leave outdoor footwear at the door.',
    whyItMatters:
      'Resuspended floor dust carries heavy metals, soot, and allergens right at child breathing height.',
    expectedBenefit: 'Cuts indoor airborne coarse dust (PM10) noticeably within a single day.',
    effortCost: 'Free / Zero Cost',
  },
  {
    id: 'cooking',
    topic: 'cooking',
    title: 'Cooking Smoke & Tadka Exhaust Control',
    problem:
      'High-heat frying, tadka tempering, and unvented gas stoves generate sharp spikes in PM2.5 and nitrogen dioxide (NO2) inside Indian kitchens.',
    solution:
      'Always turn on the kitchen chimney or exhaust fan 2 minutes before lighting the stove and keep it running 10 minutes after cooking. Cover pans with lids while simmering and avoid keeping bedrooms adjacent to open kitchen smoke.',
    whyItMatters:
      'Kitchen PM2.5 levels during frying can temporarily exceed outdoor severe smog levels inside an unventilated home.',
    expectedBenefit: 'Lowers peak indoor kitchen particulate spikes by up to 50–70%.',
    effortCost: 'Low Cost',
  },
  {
    id: 'humidity',
    topic: 'humidity',
    title: 'Balanced Indoor Humidity (40%–60%)',
    problem:
      'Overly dry winter air irritates airways, while excessive dampness in closed winter rooms encourages mold spores and dust mites.',
    solution:
      'Keep indoor relative humidity between 40% and 60%. Fix leaking pipes quickly, avoid drying heavy wet laundry inside unventilated bedrooms, and place a shallow bowl of water near heaters if indoor air becomes too dry.',
    whyItMatters:
      'Healthy airway moisture helps cilia clear trapped particles; mold spores worsen asthma alongside outdoor smog.',
    expectedBenefit: 'Protects sensitive airways and prevents secondary biological indoor pollutants.',
    effortCost: 'Free / Zero Cost',
  },
  {
    id: 'purifier',
    topic: 'purifier',
    title: 'Effective Air Purifier Placement & DIY HEPA Option',
    problem:
      'Running an undersized purifier in an open hallway wastes electricity, while commercial purifiers can be expensive for every room.',
    solution:
      'Prioritize one True HEPA (H13) purifier in the bedroom where children or elders sleep for 8+ hours, with doors closed. Vacuum the pre-filter every 2 weeks. On a tight budget, a taped box-fan + MERV-13/HEPA filter cube offers lower-cost particle filtration.',
    whyItMatters:
      'Clean overnight sleep air gives lungs 8 hours of recovery from daytime particulate exposure.',
    expectedBenefit: 'Can reduce closed-bedroom PM2.5 concentrations by 60–85% overnight.',
    effortCost: 'Moderate Investment',
  },
  {
    id: 'smoking',
    topic: 'smoking',
    title: 'Zero Indoor Tobacco, Incense & Mosquito Coil Smoke',
    problem:
      'Cigarette smoke, burning agarbatti, dhoop, and smoldering mosquito coils release concentrated ultrafine particles and VOCs in enclosed rooms.',
    solution:
      'Enforce a strict zero-smoking policy indoors and on balconies near open windows. Swap burning mosquito coils for plug-in liquid vaporizers, window mesh screens, or bed nets; use unburned essential-oil diffusers sparingly instead of heavy incense during smog days.',
    whyItMatters:
      'One burning mosquito coil or cigarette in a closed bedroom produces particulate concentrations comparable to heavy roadside traffic.',
    expectedBenefit: 'Eliminates avoidable indoor combustion soot and protects children from second-hand smoke.',
    effortCost: 'Free / Zero Cost',
  },
  {
    id: 'sources',
    topic: 'sources',
    title: 'Low-VOC Cleaning & Common Household Sources',
    problem:
      'Scented aerosol sprays, harsh bleach cleaners, synthetic room fresheners, and stored paints emit volatile organic compounds (VOCs) indoors.',
    solution:
      'Use mild soap, baking soda, or diluted vinegar for routine surface cleaning instead of aerosol sprays. Store paints, solvents, and fuels outside living areas, and ensure gas cylinders/stoves have no leaks.',
    whyItMatters:
      'When winter windows stay shut, chemical vapors accumulate and trigger headaches, coughing, and throat irritation.',
    expectedBenefit: 'Significantly reduces indoor chemical irritants with zero extra equipment.',
    effortCost: 'Low Cost',
  },
];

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
    environmentalBenefit: 'Reduces plastic manufacturing emissions and urban landfill/burning waste.',
    practicalImplementation:
      'Keep two compact cotton jhola bags inside every backpack, scooter boot, or car glovebox.',
    estimatedImpactLabel: '~25–45 kg CO2/year + 250+ plastic bags avoided',
    annualCo2SavedKg: 35,
  },
  {
    id: 'alt-local-repair',
    category: 'shopping',
    existingHabit: 'Frequent impulse online orders with single-item express packaging',
    suggestedAlternative: 'Consolidate deliveries, buy local seasonal goods, and repair electronics',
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
    environmentalBenefit: 'Prevents methane emissions from landfills and stops toxic open waste burning.',
    practicalImplementation:
      'Use two color-coded kitchen bins and a breathable terracotta khamba composter on the balcony.',
    estimatedImpactLabel: '~110–160 kg CO2e/year avoided',
    annualCo2SavedKg: 135,
  },
  {
    id: 'alt-zero-burn',
    category: 'waste_management',
    existingHabit: 'Burning dry garden leaves or household cardboard in winter',
    suggestedAlternative: 'Mulch fallen leaves in planters or hand over to municipal dry-waste collection',
    environmentalBenefit: 'Directly prevents dense localized PM2.5, dioxin, and carbon monoxide smoke.',
    practicalImplementation:
      'Coordinate with your RWA/apartment association to create a shared leaf-mulch pit.',
    estimatedImpactLabel: 'High local smoke prevention + ~40 kg CO2/year',
    annualCo2SavedKg: 40,
  },
  {
    id: 'alt-plant-forward',
    category: 'food_lifestyle',
    existingHabit: 'High food waste and frequent packaged/ultra-processed meal deliveries',
    suggestedAlternative: 'Plan weekly home-cooked local meals and adopt 2+ plant-forward days/week',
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
    suggestedAlternative: 'Choose green parks during low-AQI windows or community indoor yoga/stretching',
    environmentalBenefit: 'Reduces personal exposure to roadside exhaust and avoids discretionary car trips.',
    practicalImplementation:
      'Check Breathwise Dashboard before heading out; shift workouts indoors whenever AQI exceeds 150.',
    estimatedImpactLabel: '~60–110 kg CO2/year + lower health exposure',
    annualCo2SavedKg: 85,
  },
];

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'car_to_transit',
    title: 'Replace a 10 km car commute with public transport',
    description:
      'Swap a 10 km solo petrol car round-trip for metro or city bus service.',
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
    description:
      'Batch local errands or walk/cycle instead of taking a short 6 km motorized trip.',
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
    formulaExplanation:
      'CO2 avoided = trips × (6 km × 0.19 kg CO2/km) = trips × 1.14 kg CO2',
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
    formulaExplanation:
      'CO2 avoided = days × (3 kWh/day × 0.71 kg CO2/kWh) = days × 2.13 kg CO2',
    assumptions: [
      'Uses an illustrative Indian grid emission factor of ~0.71 kg CO2 per kWh.',
      'Assumes 3 kWh/day reduction from heating/cooling optimization and standby elimination.',
    ],
  },
  {
    id: 'reusable_bags',
    title: 'Adopt reusable shopping bags',
    description:
      'Replace single-use plastic shopping bags with cloth or jute carry bags.',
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
    formulaExplanation:
      'CO2 avoided = trips × (3 bags × 0.04 kg CO2/bag) = trips × 0.12 kg CO2',
    assumptions: [
      'Assumes 3 single-use HDPE bags avoided per grocery/market trip (~0.04 kg CO2 lifecycle footprint per bag).',
    ],
  },
];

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
