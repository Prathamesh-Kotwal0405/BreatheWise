import { Activity, Clock, Droplets, Thermometer, Wind } from 'lucide-react';
import type { AirQualityReading } from '../../types';
import {
  formatUpdatedTimestamp,
  getAqiCategoryMeta,
  getDataSourceLabel,
} from '../../utils/aqiUtils';
import { AqiBadge } from '../common/AqiBadge';
import { Card } from '../common/Card';

interface AqiHeroCardProps {
  airQuality: AirQualityReading;
}

/**
 * Displays primary AQI index, severity category, data provenance, and pollutant/weather cards.
 */
export function AqiHeroCard({ airQuality }: AqiHeroCardProps) {
  const categoryMeta = getAqiCategoryMeta(airQuality.category);
  const sourceInfo = getDataSourceLabel(airQuality.source);

  const metrics = [
    {
      label: 'PM2.5',
      value: `${airQuality.pm25}`,
      unit: 'µg/m³',
      icon: Wind,
      iconColor: 'text-teal-700',
    },
    {
      label: 'PM10',
      value: `${airQuality.pm10}`,
      unit: 'µg/m³',
      icon: Activity,
      iconColor: 'text-sky-700',
    },
    {
      label: 'Temperature',
      value: airQuality.temperatureC !== null ? `${airQuality.temperatureC}°C` : 'N/A',
      unit: '',
      icon: Thermometer,
      iconColor: 'text-emerald-700',
    },
    {
      label: 'Humidity',
      value: airQuality.humidityPercent !== null ? `${airQuality.humidityPercent}%` : 'N/A',
      unit: '',
      icon: Droplets,
      iconColor: 'text-sky-700',
    },
  ];

  return (
    <Card
      as="section"
      ariaLabel="Current Air Quality Overview"
      className={`border-2 lg:col-span-2 ${categoryMeta.cardBorderClasses}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">
              {airQuality.location.name}
              {airQuality.location.region ? `, ${airQuality.location.region}` : ''}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${sourceInfo.classes}`}
              title={sourceInfo.detail}
            >
              {sourceInfo.label}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-4">
            <span
              data-testid="current-aqi-value"
              className="text-5xl font-extrabold tracking-tight text-slate-900"
            >
              {airQuality.aqi}
            </span>
            <div className="space-y-1">
              <AqiBadge category={airQuality.category} showRange />
              <p className="text-xs text-slate-600">{categoryMeta.description}</p>
            </div>
          </div>
        </div>

        <div className="text-right text-xs text-slate-600">
          <div className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Updated {formatUpdatedTimestamp(airQuality.updatedAt)}</span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">{airQuality.providerName}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-200/80 bg-white/90 p-3"
            >
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Icon className={`h-3.5 w-3.5 ${metric.iconColor}`} aria-hidden="true" />
                <span>{metric.label}</span>
              </div>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {metric.value}{' '}
                {metric.unit && (
                  <span className="text-xs font-normal text-slate-500">{metric.unit}</span>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
