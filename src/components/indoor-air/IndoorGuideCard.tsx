import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { IndoorGuideItem } from '../../types';
import { Card } from '../common/Card';

const EFFORT_BADGE_MAP: Record<IndoorGuideItem['effortCost'], string> = {
  'Free / Zero Cost': 'bg-emerald-100 text-emerald-900 border-emerald-300',
  'Low Cost': 'bg-teal-100 text-teal-900 border-teal-300',
  'Moderate Investment': 'bg-sky-100 text-sky-900 border-sky-300',
};

/**
 * Displays a single indoor air quality intervention with AQI-aware guidance and cost/effort tier.
 */
export const IndoorGuideCard = React.memo(function IndoorGuideCard({
  item,
}: {
  item: IndoorGuideItem;
}) {
  return (
    <Card as="article" ariaLabel={item.title} className="flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${EFFORT_BADGE_MAP[item.effortCost]}`}
          >
            {item.effortCost}
          </span>
        </div>

        <div className="rounded-xl border border-teal-100 bg-teal-50/60 px-3 py-2 text-xs font-medium text-teal-950">
          <ShieldCheck className="mr-1.5 inline h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
          {item.aqiDynamicNote}
        </div>

        <dl className="space-y-2.5 text-sm">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Identified Problem
            </dt>
            <dd className="mt-0.5 text-slate-700">{item.problem}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-teal-800">
              Recommended Solution
            </dt>
            <dd className="mt-0.5 text-slate-800">{item.solution}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Why It Matters
            </dt>
            <dd className="mt-0.5 text-slate-700">{item.whyItMatters}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-emerald-800">
              Expected Benefit
            </dt>
            <dd className="mt-0.5 font-medium text-emerald-900">{item.expectedBenefit}</dd>
          </div>
        </dl>
      </div>
    </Card>
  );
});
