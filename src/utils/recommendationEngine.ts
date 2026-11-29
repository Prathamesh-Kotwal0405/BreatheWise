import { INDOOR_AIR_GUIDE_ITEMS } from '../data/presets';
import type {
  AqiCategory,
  AqiRecommendationBundle,
  IndoorGuideItem,
  PlannerActivity,
  UserPreferences,
} from '../types';
import { getAqiCategory, isHighPollution, isSevereOrVeryPoor } from './aqiUtils';

interface CategoryAdviceTemplate {
  headline: string;
  summary: string;
  sensitivePrefix: string;
  precautions: string[];
  recommendedActions: string[];
  windowGuidance: string;
  outdoorExerciseGuidance: string;
}

const CATEGORY_ADVICE_TEMPLATES: Record<AqiCategory, CategoryAdviceTemplate> = {
  Good: {
    headline: 'Clean air — great day for outdoor activity and ventilation',
    summary:
      'Air quality is healthy. Take advantage of clean conditions to ventilate your home and enjoy low-emission outdoor routines.',
    sensitivePrefix: 'Safe outdoor conditions for',
    precautions: [
      'Prefer tree-lined parks or residential lanes over heavy diesel traffic corridors.',
      'Stay hydrated during outdoor exercise.',
    ],
    recommendedActions: [
      'Open opposite windows for 20–30 minutes to refresh indoor air.',
      'Walk or cycle for short neighborhood errands instead of driving.',
      'Sun-dry bedding or clean window mesh screens while outdoor dust is low.',
    ],
    windowGuidance: 'Safe to open windows for cross-ventilation today.',
    outdoorExerciseGuidance: 'All outdoor walks, cycling, and children’s play are safe.',
  },
  'Satisfactory/Moderate': {
    headline: 'Acceptable air — monitor hourly spikes near busy roads',
    summary:
      'Air quality is moderate. Most families can continue routine activities, with extra care for sensitive members during rush hour.',
    sensitivePrefix: 'Watch for mild throat or airway irritation during peak traffic hours for',
    precautions: [
      'Avoid exercising right next to congested main roads.',
      'Watch for afternoon or evening AQI increases in winter inversion weather.',
    ],
    recommendedActions: [
      'Ventilate rooms briefly during midday (12 PM – 3 PM) rather than early morning.',
      'Choose metro, bus, or carpooling to avoid adding local tailpipe emissions.',
      'Use wet mopping and kitchen exhaust fans to keep indoor dust low.',
    ],
    windowGuidance:
      'Brief midday ventilation (15 min) is okay; close windows facing busy roads during rush hour.',
    outdoorExerciseGuidance:
      'Moderate outdoor exercise is fine; prefer parks away from busy traffic.',
  },
  Poor: {
    headline: 'Elevated pollution — shift strenuous workouts indoors',
    summary:
      'Particulate pollution is high enough to irritate airways. Reduce outdoor exertion and protect indoor spaces.',
    sensitivePrefix:
      'Extra caution needed — avoid prolonged outdoor play or brisk walks near busy roads for',
    precautions: [
      'Avoid morning or late-evening outdoor jogging; move vigorous exercise indoors.',
      'Wear a well-fitted N95/FFP2 mask when commuting along dusty or congested roads.',
      'Keep children’s outdoor playtime short and away from traffic or construction dust.',
    ],
    recommendedActions: [
      'Keep windows closed during morning and evening haze; avoid opening windows unless AQI drops.',
      'Run kitchen chimney/exhaust whenever cooking and wet-mop floors daily.',
      'Combine essential errands or work remotely if your schedule allows.',
    ],
    windowGuidance:
      'Keep windows mostly closed; do not open windows during high morning/evening haze.',
    outdoorExerciseGuidance:
      'Replace outdoor jogging with indoor yoga, stretching, or bodyweight routines.',
  },
  'Very Poor': {
    headline: 'Very Poor smog — minimize outdoor time & seal indoor air',
    summary:
      'Winter smog and fine particulates pose a significant health burden. Prioritize staying indoors and wearing N95 protection outside.',
    sensitivePrefix:
      'High risk — keep indoors during morning and evening smog peaks and monitor symptoms for',
    precautions: [
      'Cancel outdoor exercise, morning walks, and prolonged outdoor play.',
      'Use a snug N95/FFP2 mask (not a loose cloth mask) for any unavoidable outdoor commute.',
      'Never burn incense, mosquito coils, or tobacco indoors.',
    ],
    recommendedActions: [
      'Keep all exterior windows and balcony doors closed; seal obvious bottom door gaps.',
      'Run a HEPA air purifier in bedrooms overnight if available, and damp-wipe dusty surfaces.',
      'Follow official local health advisories for school or outdoor work updates.',
    ],
    windowGuidance: 'Keep windows closed. Outdoor air will worsen indoor particulate pollution.',
    outdoorExerciseGuidance:
      'Do NOT jog or exercise outdoors. Use gentle indoor mobility and breathing exercises.',
  },
  Severe: {
    headline: 'Severe air emergency — stay indoors & follow official advisories',
    summary:
      'Hazardous smog levels require strict exposure reduction for the entire family, especially children, elders, and anyone with respiratory or heart conditions.',
    sensitivePrefix:
      'Critical precaution — avoid all non-essential outdoor exposure and seek medical help for symptoms in',
    precautions: [
      'Avoid outdoor exposure completely unless travel is strictly essential.',
      'Ensure anyone stepping outside wears a properly sealed N95/FFP2 mask.',
      'Follow state/municipal GRAP or official health advisories regarding schools and travel.',
      'Seek medical guidance immediately if anyone experiences wheezing, chest tightness, or persistent breathlessness.',
    ],
    recommendedActions: [
      'Keep all windows and exterior doors tightly closed; create a designated clean-air bedroom.',
      'Use wet mopping only (no dry sweeping) and run kitchen exhaust during every meal prep.',
      'Work from home if permitted and reschedule non-essential errands.',
    ],
    windowGuidance: 'Strictly keep windows closed until outdoor AQI improves significantly.',
    outdoorExerciseGuidance:
      'Strictly avoid outdoor exercise. Stick to low-intensity indoor stretching only.',
  },
};

function hasVulnerableMembers(prefs: UserPreferences): boolean {
  return prefs.hasChildren || prefs.hasElderly || prefs.hasRespiratorySensitivity;
}

function formatSensitiveGroups(prefs: UserPreferences): string {
  const groups: string[] = [];
  if (prefs.hasChildren) groups.push('children');
  if (prefs.hasElderly) groups.push('elderly family members');
  if (prefs.hasRespiratorySensitivity) groups.push('members with asthma/respiratory sensitivity');
  return groups.length > 0 ? groups.join(', ') : 'sensitive individuals in your household';
}

/**
 * Pure recommendation engine independent of React components.
 * Adapts health precautions, window guidance, and daily actions to AQI severity and household profile.
 */
export function getAqiRecommendations(
  aqi: number,
  preferences: UserPreferences
): AqiRecommendationBundle {
  const category = getAqiCategory(aqi);
  const template = CATEGORY_ADVICE_TEMPLATES[category];
  const sensitive = hasVulnerableMembers(preferences);
  const groupText = formatSensitiveGroups(preferences);

  const precautions =
    category === 'Satisfactory/Moderate' && sensitive
      ? [
          'Limit intense outdoor exertion for sensitive family members during morning/evening traffic peaks.',
          ...template.precautions,
        ]
      : template.precautions;

  const outdoorExerciseGuidance =
    category === 'Satisfactory/Moderate' && sensitive
      ? 'Light outdoor walks are fine; keep intense workouts indoors or in parks.'
      : template.outdoorExerciseGuidance;

  return {
    category,
    headline: template.headline,
    summary: template.summary,
    sensitiveGroupNotice: `${template.sensitivePrefix} ${groupText}.`,
    precautions,
    recommendedActions: template.recommendedActions,
    windowGuidance: template.windowGuidance,
    outdoorExerciseGuidance,
  };
}

function buildMorningActivities(
  aqi: number,
  category: AqiCategory,
  preferences: UserPreferences
): PlannerActivity[] {
  const highPollution = isHighPollution(category);
  const severeOrVeryPoor = isSevereOrVeryPoor(category);
  const sensitive = hasVulnerableMembers(preferences);

  return [
    {
      id: 'morning-exercise',
      timeOfDay: 'morning',
      categoryLabel: 'Exercise Guidance',
      title: highPollution
        ? '20-min indoor yoga, pranayama, or mobility flow'
        : '30-min morning walk or light outdoor stretch',
      description: highPollution
        ? `At AQI ${aqi} (${category}), early morning temperature inversion traps smog near ground level. Exercise indoors with windows closed.`
        : `AQI ${aqi} (${category}) supports comfortable morning outdoor movement${
            sensitive ? ' — keep pace moderate for sensitive family members' : ''
          }.`,
      reason: highPollution
        ? 'Heavy outdoor breathing during smog increases inhaled PM2.5 dose dramatically.'
        : 'Morning movement in cleaner air boosts cardiovascular and lung resilience.',
      estimatedCo2Kg: 0.2,
      priority: 'essential',
    },
    {
      id: 'morning-ventilation',
      timeOfDay: 'morning',
      categoryLabel: 'Ventilation & Air Prep',
      title: highPollution
        ? 'Keep windows closed & check door draft seals'
        : 'Cross-ventilate bedrooms for 15–20 minutes',
      description: highPollution
        ? 'Keep exterior windows shut through morning haze. Place a damp cloth or draft stopper under main entrance gaps.'
        : 'Open opposite windows briefly to flush overnight CO2 build-up.',
      reason: highPollution
        ? 'Prevents cold morning smog from entering bedrooms and living areas.'
        : 'Fresh air exchange prevents stale indoor air and moisture build-up.',
      estimatedCo2Kg: 0.1,
      priority: 'essential',
    },
    {
      id: 'morning-indoor-alt',
      timeOfDay: 'morning',
      categoryLabel: 'Indoor Alternative',
      title: severeOrVeryPoor
        ? 'Prepare N95 masks & nasal hydration before stepping out'
        : 'Wet-wipe kitchen & high-touch surfaces before breakfast',
      description: severeOrVeryPoor
        ? 'Pack well-fitted N95/FFP2 masks for school or office travel and verify kitchen exhaust fan works before cooking.'
        : 'Damp-wipe tabletops and turn on kitchen exhaust before preparing hot breakfast or tea.',
      reason: 'Proactive indoor hygiene limits morning particulate spikes from dust and cooking.',
      estimatedCo2Kg: 0.15,
      priority: 'recommended',
    },
  ];
}

function buildAfternoonActivities(
  category: AqiCategory,
  preferences: UserPreferences
): PlannerActivity[] {
  const highPollution = isHighPollution(category);
  const isDriver = preferences.commuteMethod === 'car' || preferences.commuteMethod === 'motorbike';

  const commuteTitle =
    preferences.workRoutine === 'wfh'
      ? 'Work remotely & batch errands into one low-emission trip'
      : isDriver
        ? 'Swap solo vehicle commute for metro, bus, or carpool'
        : 'Continue low-emission transit & avoid peak roadside waiting';

  const commuteDesc =
    preferences.workRoutine === 'wfh'
      ? 'Avoid mid-day solo vehicle runs; combine groceries and pharmacy pickups into one planned trip.'
      : isDriver
        ? 'Replacing even one 10 km car/motorbike round-trip cuts emissions and fuel cost.'
        : 'Wait away from idling diesel buses and wear a mask if AQI exceeds 100.';

  return [
    {
      id: 'afternoon-commute',
      timeOfDay: 'afternoon',
      categoryLabel: 'Commute & Errands',
      title: commuteTitle,
      description: commuteDesc,
      reason: 'Transport exhaust is a major driver of urban winter PM2.5 and NO2.',
      estimatedCo2Kg: isDriver ? 1.4 : 0.7,
      priority: 'essential',
    },
    {
      id: 'afternoon-energy',
      timeOfDay: 'afternoon',
      categoryLabel: 'Energy Saving',
      title: 'Use natural daylight & turn off idle chargers/heaters',
      description:
        'Open curtains (with glass closed if smoggy) for natural light and warmth, and unplug standby electronics.',
      reason: 'Lowering daytime electricity load reduces fossil-fuel power generation demand.',
      estimatedCo2Kg: 0.9,
      priority: 'recommended',
    },
    {
      id: 'afternoon-indoor',
      timeOfDay: 'afternoon',
      categoryLabel: 'Indoor Air Care',
      title: highPollution
        ? 'Damp-mop floors instead of dry sweeping'
        : 'Quick midday ventilation & indoor plant leaf wipe',
      description: highPollution
        ? 'Wet mopping traps settled soot and PM10 dust without kicking particles back into indoor air.'
        : 'Open windows briefly during warm afternoon hours when dispersion is highest, and wipe dust off indoor leaves.',
      reason: 'Keeping settled dust off floors protects children and elders moving around at home.',
      estimatedCo2Kg: 0.25,
      priority: 'recommended',
    },
  ];
}

function buildEveningActivities(category: AqiCategory): PlannerActivity[] {
  const severeOrVeryPoor = isSevereOrVeryPoor(category);

  return [
    {
      id: 'evening-household',
      timeOfDay: 'evening',
      categoryLabel: 'Household Pollution Reduction',
      title: 'Run kitchen chimney/exhaust & keep indoor air smoke-free',
      description:
        'Cover pots during dinner prep, keep exhaust running 10 minutes post-cooking, and avoid burning incense or mosquito coils indoors.',
      reason:
        'Evening winter air traps smoke quickly; avoiding indoor combustion prevents severe bedroom PM2.5 buildup.',
      estimatedCo2Kg: 0.35,
      priority: 'essential',
    },
    {
      id: 'evening-sustainable',
      timeOfDay: 'evening',
      categoryLabel: 'Sustainable Habit',
      title: 'Segregate wet/dry waste & prep reusable bags for tomorrow',
      description:
        'Separate kitchen peels from dry recyclables (never burn waste) and place cloth bags and steel bottles by the door.',
      reason:
        'Source segregation prevents landfill methane and reduces neighborhood waste burning.',
      estimatedCo2Kg: 0.45,
      priority: 'recommended',
    },
    {
      id: 'evening-prep',
      timeOfDay: 'evening',
      categoryLabel: 'Next-Day Preparation',
      title: severeOrVeryPoor
        ? 'Set up clean-air bedroom & review morning AQI forecast'
        : 'Plan tomorrow’s commute and outdoor window',
      description: severeOrVeryPoor
        ? 'Close bedroom doors, turn on HEPA purifier if available, and check tomorrow’s AQI trend before planning morning travel.'
        : 'Check tomorrow’s hourly AQI forecast and set clothes/masks ready for a low-emission morning.',
      reason:
        'Clean overnight air supports recovery, while advance planning avoids rushed high-emission choices.',
      estimatedCo2Kg: 0.2,
      priority: 'essential',
    },
  ];
}

/**
 * Generates an AQI-adapted personalized daily routine divided into Morning, Afternoon, and Evening.
 */
export function generateDailyPlannerActivities(
  aqi: number,
  preferences: UserPreferences
): PlannerActivity[] {
  const category = getAqiCategory(aqi);
  return [
    ...buildMorningActivities(aqi, category, preferences),
    ...buildAfternoonActivities(category, preferences),
    ...buildEveningActivities(category),
  ];
}

/**
 * Enriches static indoor air guide items with live AQI-aware guidance,
 * ensuring windows are never recommended to be opened when outdoor AQI is Poor or worse.
 */
export function getIndoorGuideForAqi(aqi: number, preferences: UserPreferences): IndoorGuideItem[] {
  const category = getAqiCategory(aqi);
  const highPollution = isHighPollution(category);
  const sensitive = hasVulnerableMembers(preferences);

  return INDOOR_AIR_GUIDE_ITEMS.map((item) => {
    if (item.isWindowVentilation) {
      const windowMessages: Record<AqiCategory, string> = {
        Good: `Current AQI is ${aqi} (Good): Opening windows for 20 minutes of cross-ventilation is safe right now.`,
        'Satisfactory/Moderate': `Current AQI is ${aqi} (Satisfactory/Moderate): Brief midday ventilation is okay; keep roadside windows closed during traffic peaks.`,
        Poor: `Current AQI is ${aqi} (Poor): DO NOT open windows right now. Keep exterior doors and windows closed to block outdoor smog.`,
        'Very Poor': `Current AQI is ${aqi} (Very Poor): DO NOT open windows right now. Keep exterior doors and windows closed to block outdoor smog.`,
        Severe: `Current AQI is ${aqi} (Severe): DO NOT open windows right now. Keep exterior doors and windows closed to block outdoor smog.`,
      };
      return { ...item, aqiDynamicNote: windowMessages[category] };
    }

    if (item.topic === 'purifier') {
      return {
        ...item,
        aqiDynamicNote: highPollution
          ? `At AQI ${aqi} (${category}), prioritize running filtration in bedrooms overnight${
              sensitive ? ' especially for children/elders' : ''
            }.`
          : `At AQI ${aqi} (${category}), clean your pre-filter now so it is ready if smog rises.`,
      };
    }

    return {
      ...item,
      aqiDynamicNote: highPollution
        ? `High priority at AQI ${aqi} (${category}): keeping indoor sources near zero is critical when windows stay shut.`
        : `Good baseline habit at AQI ${aqi} (${category}) to keep indoor air healthier year-round.`,
    };
  });
}
