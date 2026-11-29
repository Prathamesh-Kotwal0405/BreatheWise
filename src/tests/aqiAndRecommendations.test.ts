import { describe, expect, it } from 'vitest';
import { DEFAULT_USER_PREFERENCES } from '../data/presets';
import { getAqiCategory, isHighPollution, isSevereOrVeryPoor } from '../utils/aqiUtils';
import {
  generateDailyPlannerActivities,
  getAqiRecommendations,
  getIndoorGuideForAqi,
} from '../utils/recommendationEngine';

describe('AQI category calculations', () => {
  it('maps AQI values accurately across all 5 categories', () => {
    expect(getAqiCategory(0)).toBe('Good');
    expect(getAqiCategory(50)).toBe('Good');
    expect(getAqiCategory(51)).toBe('Satisfactory/Moderate');
    expect(getAqiCategory(100)).toBe('Satisfactory/Moderate');
    expect(getAqiCategory(101)).toBe('Poor');
    expect(getAqiCategory(200)).toBe('Poor');
    expect(getAqiCategory(201)).toBe('Very Poor');
    expect(getAqiCategory(300)).toBe('Very Poor');
    expect(getAqiCategory(301)).toBe('Severe');
    expect(getAqiCategory(450)).toBe('Severe');
  });

  it('handles negative and non-finite inputs safely', () => {
    expect(getAqiCategory(-10)).toBe('Good');
    expect(getAqiCategory(Number.NaN)).toBe('Good');
  });

  it('identifies high and severe pollution states correctly', () => {
    expect(isHighPollution('Good')).toBe(false);
    expect(isHighPollution('Satisfactory/Moderate')).toBe(false);
    expect(isHighPollution('Poor')).toBe(true);
    expect(isHighPollution('Very Poor')).toBe(true);
    expect(isHighPollution('Severe')).toBe(true);

    expect(isSevereOrVeryPoor('Poor')).toBe(false);
    expect(isSevereOrVeryPoor('Very Poor')).toBe(true);
    expect(isSevereOrVeryPoor('Severe')).toBe(true);
  });
});

describe('AQI-based recommendation engine', () => {
  it('encourages outdoor movement and ventilation when AQI is Good', () => {
    const rec = getAqiRecommendations(35, DEFAULT_USER_PREFERENCES);
    expect(rec.category).toBe('Good');
    expect(rec.windowGuidance.toLowerCase()).toContain('safe to open windows');
    expect(rec.outdoorExerciseGuidance.toLowerCase()).toContain('safe');
  });

  it('advises indoor exercise and keeping windows closed when AQI is Severe', () => {
    const rec = getAqiRecommendations(340, {
      ...DEFAULT_USER_PREFERENCES,
      hasChildren: true,
      hasElderly: true,
    });
    expect(rec.category).toBe('Severe');
    expect(rec.windowGuidance.toLowerCase()).toContain('keep windows closed');
    expect(rec.outdoorExerciseGuidance.toLowerCase()).toContain('avoid outdoor exercise');
    expect(rec.sensitiveGroupNotice).toContain('children');
    expect(rec.sensitiveGroupNotice).toContain('elderly');
  });

  it('adapts daily planner morning exercise from outdoor walk to indoor yoga in severe smog', () => {
    const goodPlan = generateDailyPlannerActivities(40, DEFAULT_USER_PREFERENCES);
    const severePlan = generateDailyPlannerActivities(320, DEFAULT_USER_PREFERENCES);

    const goodMorning = goodPlan.find((a) => a.id === 'morning-exercise');
    const severeMorning = severePlan.find((a) => a.id === 'morning-exercise');

    expect(goodMorning?.title.toLowerCase()).toContain('walk');
    expect(severeMorning?.title.toLowerCase()).toContain('indoor');
    expect(goodPlan.filter((a) => a.timeOfDay === 'morning')).toHaveLength(3);
    expect(goodPlan.filter((a) => a.timeOfDay === 'afternoon')).toHaveLength(3);
    expect(goodPlan.filter((a) => a.timeOfDay === 'evening')).toHaveLength(3);
  });

  it('never recommends opening windows in Indoor Air Guide when AQI is Poor or Severe', () => {
    const items = getIndoorGuideForAqi(280, DEFAULT_USER_PREFERENCES);
    const ventilation = items.find((i) => i.id === 'ventilation');
    expect(ventilation?.aqiDynamicNote.toLowerCase()).toContain('do not open windows');
  });
});
