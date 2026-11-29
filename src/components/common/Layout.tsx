import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  CalendarCheck2,
  Home,
  LayoutDashboard,
  Leaf,
  Menu,
  Settings,
  SlidersHorizontal,
  Wind,
  X,
} from 'lucide-react';
import { useBreathwise } from '../../context/BreathwiseContext';
import { AqiBadge } from './AqiBadge';
import { OnboardingModal } from './OnboardingModal';
import { ToastContainer } from './ToastContainer';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/planner', label: 'Daily Planner', icon: CalendarCheck2 },
  { to: '/indoor-air', label: 'Indoor Air Quality', icon: Home },
  { to: '/impact', label: 'Impact Tracker', icon: BarChart3 },
  { to: '/sustainable', label: 'Sustainable Choices', icon: Leaf },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { airQuality, preferences, setIsOnboardingOpen } = useBreathwise();
  const location = useLocation();

  const currentNav = NAV_ITEMS.find((item) => item.to === location.pathname) ?? NAV_ITEMS[0];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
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

          <nav className="flex-1 space-y-1 px-3 py-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-teal-900 ring-1 ring-teal-200'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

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
                {preferences.hasChildren || preferences.hasElderly || preferences.hasRespiratorySensitivity
                  ? 'Sensitive-member precautions active'
                  : 'Standard household precautions'}
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white">
                    <Wind className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-base font-bold text-slate-900">Breathwise</span>
                    <span className="block text-[11px] text-teal-700">
                      Smarter Choices. Cleaner Air.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                          isActive
                            ? 'bg-teal-50 text-teal-900 ring-1 ring-teal-200'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`
                      }
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
              <div className="border-t border-slate-100 p-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsOnboardingOpen(true);
                  }}
                  className="w-full rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-100"
                >
                  Personalize Family Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <div>
                  <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                    {currentNav.label}
                  </h1>
                  <p className="hidden text-xs text-slate-600 sm:block">
                    Smarter Choices. Cleaner Air. Healthier Lives.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex">
                  <span className="text-xs font-medium text-slate-600">
                    {airQuality.location.name}:
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    AQI {airQuality.aqi}
                  </span>
                  <AqiBadge category={airQuality.category} size="sm" />
                </div>
                <button
                  type="button"
                  onClick={() => setIsOnboardingOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{preferences.onboardingCompleted ? 'Family Profile' : 'Personalize'}</span>
                </button>
              </div>
            </div>
          </header>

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
