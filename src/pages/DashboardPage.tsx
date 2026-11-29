import { Link } from 'react-router-dom';
import { Bot, CalendarCheck2, Share2, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import { getDataSourceLabel } from '../utils/aqiUtils';
import { buildCommunityShareText } from '../utils/communityShare';
import { getAqiRecommendations } from '../utils/recommendationEngine';
import { Card } from '../components/common/Card';
import { DashboardSkeleton } from '../components/common/LoadingSkeleton';
import { AqiHeroCard } from '../components/dashboard/AqiHeroCard';
import { AqiTrendChart } from '../components/dashboard/AqiTrendChart';
import { LocationSelector } from '../components/dashboard/LocationSelector';
import { RecommendationsGrid } from '../components/dashboard/RecommendationsGrid';

export function DashboardPage() {
  const {
    airQuality,
    isLoadingAqi,
    aqiError,
    preferences,
    setIsOnboardingOpen,
    pushToast,
  } = useBreathwise();

  const recommendations = getAqiRecommendations(airQuality.aqi, preferences);
  const sourceInfo = getDataSourceLabel(airQuality.source);

  const handleCopyCommunityCard = async () => {
    const shareText = buildCommunityShareText(
      airQuality,
      recommendations.headline,
      recommendations.windowGuidance
    );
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
      {!preferences.onboardingCompleted && (
        <div
          role="region"
          aria-label="Household onboarding prompt"
          className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 to-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-bold text-teal-950">
              Personalize Breathwise for your family in 30 seconds
            </p>
            <p className="text-xs text-teal-800">
              Tailor smog precautions for children, elders, commute mode, and daily work schedule.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOnboardingOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Set Family Profile</span>
          </button>
        </div>
      )}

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
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <AqiHeroCard airQuality={airQuality} />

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
              <span className="text-xs font-medium text-slate-500">{sourceInfo.detail}</span>
            </div>
            <AqiTrendChart data={airQuality.hourlyTrend} cityName={airQuality.location.name} />
          </Card>

          <RecommendationsGrid recommendations={recommendations} />
        </>
      )}
    </div>
  );
}
