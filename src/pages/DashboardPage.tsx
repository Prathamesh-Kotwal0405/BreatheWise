import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bot,
  CalendarCheck2,
  Clock,
  Droplets,
  Share2,
  ShieldAlert,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import {
  formatUpdatedTimestamp,
  getAqiCategoryMeta,
  getDataSourceLabel,
} from '../utils/aqiUtils';
import { getAqiRecommendations } from '../utils/recommendationEngine';
import { AqiBadge } from '../components/common/AqiBadge';
import { Card } from '../components/common/Card';
import { DashboardSkeleton } from '../components/common/LoadingSkeleton';
import { AqiTrendChart } from '../components/dashboard/AqiTrendChart';
import { LocationSelector } from '../components/dashboard/LocationSelector';

export function DashboardPage() {
  const { airQuality, isLoadingAqi, aqiError, preferences, pushToast } = useBreathwise();

  const categoryMeta = useMemo(
    () => getAqiCategoryMeta(airQuality.category),
    [airQuality.category]
  );

  const recommendations = useMemo(
    () => getAqiRecommendations(airQuality.aqi, preferences),
    [airQuality.aqi, preferences]
  );

  const sourceInfo = getDataSourceLabel(airQuality.source);

  const handleCopyCommunityCard = async () => {
    const shareText = [
      `Breathwise Clean-Air Update for ${airQuality.location.name}:`,
      `AQI: ${airQuality.aqi} (${airQuality.category}) | PM2.5: ${airQuality.pm25} µg/m³ | PM10: ${airQuality.pm10} µg/m³`,
      `Guidance: ${recommendations.headline}`,
      `Window rule: ${recommendations.windowGuidance}`,
      `Source: ${sourceInfo.label} (${formatUpdatedTimestamp(airQuality.updatedAt)})`,
    ].join('\n');

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        pushToast('Copied community air-quality advisory card to clipboard', 'success');
      } else {
        pushToast('Clipboard unavailable in this browser environment', 'info');
      }
    } catch {
      pushToast('Could not copy to clipboard', 'warning');
    }
  };

  return (
    <div className="space-y-6">
      <Card ariaLabel="Location and refresh controls">
        <LocationSelector />
      </Card>

      {aqiError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {aqiError}
        </div>
      )}

      {isLoadingAqi ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* Primary AQI Hero + Weather/Pollutant Cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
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
                <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Wind className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span>PM2.5</span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {airQuality.pm25}{' '}
                    <span className="text-xs font-normal text-slate-500">µg/m³</span>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Activity className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                    <span>PM10</span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {airQuality.pm10}{' '}
                    <span className="text-xs font-normal text-slate-500">µg/m³</span>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Thermometer className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Temperature</span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {airQuality.temperatureC !== null ? `${airQuality.temperatureC}°C` : 'N/A'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Droplets className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                    <span>Humidity</span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {airQuality.humidityPercent !== null
                      ? `${airQuality.humidityPercent}%`
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Family Exposure & Quick Actions */}
            <Card as="section" ariaLabel="Personalized Family Advisory">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-teal-700" aria-hidden="true" />
                  <h2 className="text-base font-bold text-slate-900">Family Advisory</h2>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyCommunityCard()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Share</span>
                </button>
              </div>

              <p className="mt-2.5 text-sm font-semibold text-slate-900">
                {recommendations.headline}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {recommendations.sensitiveGroupNotice}
              </p>

              <div className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <p>
                  <span className="font-semibold text-slate-800">Windows: </span>
                  <span className="text-slate-700">{recommendations.windowGuidance}</span>
                </p>
                <p>
                  <span className="font-semibold text-slate-800">Outdoor exercise: </span>
                  <span className="text-slate-700">{recommendations.outdoorExerciseGuidance}</span>
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/assistant"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <Bot className="h-4 w-4" aria-hidden="true" />
                  <span>Ask Breathwise AI</span>
                </Link>
                <Link
                  to="/planner"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                >
                  <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                  <span>Today&apos;s Plan</span>
                </Link>
              </div>
            </Card>
          </div>

          {/* Air Quality Trend Chart */}
          <Card as="section" ariaLabel="Air quality trend chart">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  24-Hour Air Quality &amp; PM2.5 Trend
                </h2>
                <p className="text-xs text-slate-600">
                  Track daily smog peaks (typically morning and late evening in winter) to time commutes and indoor routines.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {sourceInfo.detail}
              </span>
            </div>
            <AqiTrendChart data={airQuality.hourlyTrend} cityName={airQuality.location.name} />
          </Card>

          {/* Precautions & Recommended Actions */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card as="section" ariaLabel="Health precautions">
              <h2 className="text-base font-bold text-slate-900">Health Precautions</h2>
              <p className="mt-1 text-xs text-slate-600">
                Tailored to {airQuality.category} AQI and your household profile
              </p>
              <ul className="mt-3 space-y-2.5">
                {recommendations.precautions.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card as="section" ariaLabel="Recommended actions">
              <h2 className="text-base font-bold text-slate-900">
                Recommended Actions for Today
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Practical steps to reduce exposure and keep indoor air cleaner
              </p>
              <ul className="mt-3 space-y-2.5">
                {recommendations.recommendedActions.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
