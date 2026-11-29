import { Share2, Wind } from 'lucide-react';
import { useBreathwise } from '../../context/BreathwiseContext';
import { formatUpdatedTimestamp } from '../../utils/aqiUtils';
import { buildCommunityShareText } from '../../utils/communityShare';
import { getAqiRecommendations } from '../../utils/recommendationEngine';
import { AqiBadge } from './AqiBadge';
import { Card } from './Card';

/**
 * Shareable community clean-air awareness card for neighborhood groups, RWAs, and schools.
 */
export function CommunityAwarenessCard() {
  const { airQuality, preferences, pushToast } = useBreathwise();
  const recommendations = getAqiRecommendations(airQuality.aqi, preferences);
  const shareText = buildCommunityShareText(
    airQuality,
    recommendations.headline,
    recommendations.windowGuidance
  );

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Breathwise Clean-Air Update — ${airQuality.location.name}`,
          text: shareText,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        pushToast('Copied community awareness card to clipboard', 'success');
      } else {
        pushToast('Sharing is unavailable in this browser environment', 'info');
      }
    } catch {
      pushToast('Could not copy awareness card to clipboard', 'warning');
    }
  };

  return (
    <Card as="section" ariaLabel="Community awareness card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Shareable Community Awareness Card
          </h2>
          <p className="text-xs text-slate-600">
            Share current air conditions and practical precautions with neighbors, RWAs, or school groups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Share / Copy Card</span>
        </button>
      </div>

      <div className="mt-3 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/80 via-white to-emerald-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-100 pb-2.5">
          <div className="flex items-center gap-2">
            <Wind className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span className="text-sm font-bold text-slate-900">
              {airQuality.location.name} • AQI {airQuality.aqi}
            </span>
          </div>
          <AqiBadge category={airQuality.category} size="sm" />
        </div>

        <p className="mt-2.5 text-xs font-semibold text-slate-900">
          {recommendations.headline}
        </p>
        <p className="mt-1 text-xs text-slate-700">{recommendations.windowGuidance}</p>
        <p className="mt-2 text-[11px] text-slate-500">
          PM2.5: {airQuality.pm25} µg/m³ • PM10: {airQuality.pm10} µg/m³ • Updated{' '}
          {formatUpdatedTimestamp(airQuality.updatedAt)}
        </p>
      </div>
    </Card>
  );
}
