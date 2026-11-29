import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BreathwiseProvider } from './context/BreathwiseContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Layout } from './components/common/Layout';
import { DashboardSkeleton } from './components/common/LoadingSkeleton';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AssistantPage = lazy(() =>
  import('./pages/AssistantPage').then((m) => ({ default: m.AssistantPage }))
);
const PlannerPage = lazy(() =>
  import('./pages/PlannerPage').then((m) => ({ default: m.PlannerPage }))
);
const IndoorAirPage = lazy(() =>
  import('./pages/IndoorAirPage').then((m) => ({ default: m.IndoorAirPage }))
);
const ImpactPage = lazy(() =>
  import('./pages/ImpactPage').then((m) => ({ default: m.ImpactPage }))
);
const SustainablePage = lazy(() =>
  import('./pages/SustainablePage').then((m) => ({ default: m.SustainablePage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

/**
 * Lazy-loaded route table wrapped in the shared layout and error boundary.
 */
export function AppRoutes() {
  return (
    <Layout>
      <ErrorBoundary>
        <Suspense fallback={<DashboardSkeleton />}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/indoor-air" element={<IndoorAirPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/sustainable" element={<SustainablePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <BreathwiseProvider>
        <AppRoutes />
      </BreathwiseProvider>
    </BrowserRouter>
  );
}
