import type { AirQualityReading } from '../types';
import { formatUpdatedTimestamp, getDataSourceLabel } from './aqiUtils';

/**
 * Formats a concise, shareable community clean-air advisory message
 * without including personal identifiers.
 */
export function buildCommunityShareText(
  airQuality: AirQualityReading,
  headline: string,
  windowGuidance: string
): string {
  const sourceInfo = getDataSourceLabel(airQuality.source);
  return [
    `Breathwise Community Clean-Air Update (${airQuality.location.name})`,
    `• Current AQI: ${airQuality.aqi} (${airQuality.category}) | PM2.5: ${airQuality.pm25} µg/m³ | PM10: ${airQuality.pm10} µg/m³`,
    `• Advisory: ${headline}`,
    `• Windows: ${windowGuidance}`,
    `• Source: ${sourceInfo.label} (${formatUpdatedTimestamp(airQuality.updatedAt)})`,
    `Smarter Choices. Cleaner Air. Healthier Lives.`,
  ].join('\n');
}
