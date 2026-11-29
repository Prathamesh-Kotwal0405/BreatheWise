import type { AqiRecommendationBundle } from '../../types';
import { Card } from '../common/Card';

interface RecommendationsGridProps {
  recommendations: AqiRecommendationBundle;
}

/**
 * Renders side-by-side health precautions and recommended actions for the current AQI.
 */
export function RecommendationsGrid({ recommendations }: RecommendationsGridProps) {
  const columns = [
    {
      title: 'Health Precautions',
      subtitle: `Tailored to ${recommendations.category} AQI and your household profile`,
      items: recommendations.precautions,
      dotClass: 'bg-amber-500',
      ariaLabel: 'Health precautions',
    },
    {
      title: 'Recommended Actions for Today',
      subtitle: 'Practical steps to reduce exposure and keep indoor air cleaner',
      items: recommendations.recommendedActions,
      dotClass: 'bg-emerald-600',
      ariaLabel: 'Recommended actions',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {columns.map((col) => (
        <Card key={col.title} as="section" ariaLabel={col.ariaLabel}>
          <h2 className="text-base font-bold text-slate-900">{col.title}</h2>
          <p className="mt-1 text-xs text-slate-600">{col.subtitle}</p>
          <ul className="mt-3 space-y-2.5">
            {col.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${col.dotClass}`}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
