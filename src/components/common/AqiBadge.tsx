import React from 'react';
import { AlertTriangle, Info, OctagonAlert, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { AqiCategory } from '../../types';
import { getAqiCategoryMeta } from '../../utils/aqiUtils';

interface AqiBadgeProps {
  category: AqiCategory;
  showRange?: boolean;
  size?: 'sm' | 'md';
}

const ICON_MAP = {
  'shield-check': ShieldCheck,
  info: Info,
  'alert-triangle': AlertTriangle,
  'shield-alert': ShieldAlert,
  'octagon-alert': OctagonAlert,
} as const;

/**
 * Accessible AQI severity badge pairing color with icon, label, and optional numeric range.
 */
export const AqiBadge = React.memo(function AqiBadge({
  category,
  showRange = false,
  size = 'md',
}: AqiBadgeProps) {
  const meta = getAqiCategoryMeta(category);
  const Icon = ICON_MAP[meta.iconName];
  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-xs gap-1' : 'px-3 py-1 text-sm gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold ${meta.badgeClasses} ${sizeClasses}`}
    >
      <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
      <span>{meta.shortLabel}</span>
      {showRange && <span className="opacity-80">({meta.rangeLabel})</span>}
    </span>
  );
});
