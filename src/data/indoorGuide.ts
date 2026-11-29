import type { IndoorGuideItem } from '../types';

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
    expectedBenefit:
      'Protects sensitive airways and prevents secondary biological indoor pollutants.',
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
    expectedBenefit:
      'Eliminates avoidable indoor combustion soot and protects children from second-hand smoke.',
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
