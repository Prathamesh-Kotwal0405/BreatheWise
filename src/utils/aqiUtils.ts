import type { AqiCategory } from '../types';

export interface AqiCategoryMeta {
  category: AqiCategory;
  rangeLabel: string;
  shortLabel: string;
  badgeClasses: string;
  cardBorderClasses: string;
  accentTextClasses: string;
  barColorHex: string;
  iconName: 'shield-check' | 'info' | 'alert-triangle' | 'shield-alert' | 'octagon-alert';
  description: string;
}

/**
 * Maps numeric AQI (0–500+) to the five Breathwise air quality severity categories.
 * Scale:
 * - 0–50: Good
 * - 51–100: Satisfactory/Moderate
 * - 101–200: Poor
 * - 201–300: Very Poor
 * - 301+: Severe
 */
export function getAqiCategory(aqi: number): AqiCategory {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, Math.round(aqi)) : 0;
  if (safeAqi <= 50) return 'Good';
  if (safeAqi <= 100) return 'Satisfactory/Moderate';
  if (safeAqi <= 200) return 'Poor';
  if (safeAqi <= 300) return 'Very Poor';
  return 'Severe';
}

export function getAqiCategoryMeta(category: AqiCategory): AqiCategoryMeta {
  switch (category) {
    case 'Good':
      return {
        category,
        rangeLabel: '0–50',
        shortLabel: 'Good',
        badgeClasses: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        cardBorderClasses: 'border-emerald-200 bg-emerald-50/40',
        accentTextClasses: 'text-emerald-700',
        barColorHex: '#059669',
        iconName: 'shield-check',
        description: 'Clean air with minimal health risk for most households.',
      };
    case 'Satisfactory/Moderate':
      return {
        category,
        rangeLabel: '51–100',
        shortLabel: 'Satisfactory / Moderate',
        badgeClasses: 'bg-teal-100 text-teal-900 border-teal-300',
        cardBorderClasses: 'border-teal-200 bg-teal-50/40',
        accentTextClasses: 'text-teal-700',
        barColorHex: '#0d9488',
        iconName: 'info',
        description:
          'Acceptable air quality; unusually sensitive individuals should monitor symptoms.',
      };
    case 'Poor':
      return {
        category,
        rangeLabel: '101–200',
        shortLabel: 'Poor',
        badgeClasses: 'bg-amber-100 text-amber-950 border-amber-300',
        cardBorderClasses: 'border-amber-200 bg-amber-50/40',
        accentTextClasses: 'text-amber-800',
        barColorHex: '#d97706',
        iconName: 'alert-triangle',
        description:
          'Elevated particulate pollution; limit prolonged outdoor exertion, especially for children and elders.',
      };
    case 'Very Poor':
      return {
        category,
        rangeLabel: '201–300',
        shortLabel: 'Very Poor',
        badgeClasses: 'bg-orange-100 text-orange-950 border-orange-300',
        cardBorderClasses: 'border-orange-200 bg-orange-50/40',
        accentTextClasses: 'text-orange-800',
        barColorHex: '#ea580c',
        iconName: 'shield-alert',
        description:
          'High smog risk; shift exercise indoors, seal drafts, and wear a well-fitted N95/FFP2 mask outdoors.',
      };
    case 'Severe':
      return {
        category,
        rangeLabel: '301+',
        shortLabel: 'Severe',
        badgeClasses: 'bg-rose-100 text-rose-950 border-rose-300',
        cardBorderClasses: 'border-rose-300 bg-rose-50/50',
        accentTextClasses: 'text-rose-800',
        barColorHex: '#e11d48',
        iconName: 'octagon-alert',
        description:
          'Hazardous winter smog conditions; stay indoors as much as possible and follow local health advisories.',
      };
  }
}

export function isHighPollution(category: AqiCategory): boolean {
  return category === 'Poor' || category === 'Very Poor' || category === 'Severe';
}

export function isSevereOrVeryPoor(category: AqiCategory): boolean {
  return category === 'Very Poor' || category === 'Severe';
}

export function formatUpdatedTimestamp(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return 'Unknown time';
  }
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getDataSourceLabel(source: 'live' | 'forecast' | 'cached' | 'demo'): {
  label: string;
  detail: string;
  classes: string;
} {
  switch (source) {
    case 'live':
      return {
        label: 'Live Data',
        detail: 'Real-time station measurement',
        classes: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      };
    case 'forecast':
      return {
        label: 'Forecast Model',
        detail: 'Open-Meteo CAMS atmospheric model',
        classes: 'bg-sky-100 text-sky-900 border-sky-300',
      };
    case 'cached':
      return {
        label: 'Cached',
        detail: 'Recently fetched snapshot stored locally',
        classes: 'bg-slate-100 text-slate-800 border-slate-300',
      };
    case 'demo':
      return {
        label: 'Demo Data',
        detail: 'Simulated baseline shown while external AQI API is unavailable',
        classes: 'bg-amber-100 text-amber-900 border-amber-300',
      };
  }
}
