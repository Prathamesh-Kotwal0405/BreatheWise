import { Menu, SlidersHorizontal } from 'lucide-react';
import type { AirQualityReading } from '../../types';
import { AqiBadge } from './AqiBadge';

interface AppHeaderProps {
  pageTitle: string;
  airQuality: AirQualityReading;
  onboardingCompleted: boolean;
  onOpenMobileMenu: () => void;
  onOpenPersonalize: () => void;
}

/**
 * Sticky application header displaying the active route title, live AQI pill, and profile trigger.
 */
export function AppHeader({
  pageTitle,
  airQuality,
  onboardingCompleted,
  onOpenMobileMenu,
  onOpenPersonalize,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{pageTitle}</h1>
            <p className="hidden text-xs text-slate-600 sm:block">
              Smarter Choices. Cleaner Air. Healthier Lives.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex">
            <span className="text-xs font-medium text-slate-600">{airQuality.location.name}:</span>
            <span className="text-sm font-bold text-slate-900">AQI {airQuality.aqi}</span>
            <AqiBadge category={airQuality.category} size="sm" />
          </div>
          <button
            type="button"
            onClick={onOpenPersonalize}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{onboardingCompleted ? 'Family Profile' : 'Personalize'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
