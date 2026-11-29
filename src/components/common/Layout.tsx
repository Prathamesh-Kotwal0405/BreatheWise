import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SlidersHorizontal, Wind } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation';
import { useBreathwise } from '../../hooks/useBreathwise';
import { AppHeader } from './AppHeader';
import { MobileDrawer } from './MobileDrawer';
import { OnboardingModal } from './OnboardingModal';
import { SidebarNav } from './SidebarNav';
import { ToastContainer } from './ToastContainer';

/**
 * Application shell providing a responsive sidebar, mobile drawer, sticky header,
 * and accessible skip-to-content navigation.
 */
export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { airQuality, preferences, setIsOnboardingOpen } = useBreathwise();
  const location = useLocation();

  const currentNav = NAV_ITEMS.find((item) => item.to === location.pathname) ?? NAV_ITEMS[0];
  const hasSensitiveMember =
    preferences.hasChildren || preferences.hasElderly || preferences.hasRespiratorySensitivity;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        <aside
          aria-label="Primary navigation"
          className="hidden w-68 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex"
        >
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-xs">
                <Wind className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="block text-lg font-bold tracking-tight text-slate-900">
                  Breathwise
                </span>
                <span className="block text-xs font-medium text-teal-700">
                  Clean Air &amp; Sustainable Living
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Smarter Choices. Cleaner Air. Healthier Lives.
            </p>
          </div>

          <SidebarNav />

          <div className="border-t border-slate-100 p-4">
            <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                  Household Profile
                </span>
                <button
                  type="button"
                  onClick={() => setIsOnboardingOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                {preferences.city.name} • Family of {preferences.familySize}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                {hasSensitiveMember
                  ? 'Sensitive-member precautions active'
                  : 'Standard household precautions'}
              </p>
            </div>
          </div>
        </aside>

        <MobileDrawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onOpenPersonalize={() => setIsOnboardingOpen(true)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader
            pageTitle={currentNav.label}
            airQuality={airQuality}
            onboardingCompleted={preferences.onboardingCompleted}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenPersonalize={() => setIsOnboardingOpen(true)}
          />

          <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>

      <OnboardingModal />
      <ToastContainer />
    </div>
  );
}
