import { useMemo } from 'react';
import { useBreathwise } from '../context/BreathwiseContext';
import {
  buildCategoryDistributionData,
  buildMonthlyProgressData,
  buildWeeklyChartData,
  calculateImpactSummary,
} from '../utils/impactCalculator';
import { ImpactChartsGrid } from '../components/impact/ImpactChartsGrid';
import { ImpactSummaryCards } from '../components/impact/ImpactSummaryCards';
import { QuickActionForm } from '../components/impact/QuickActionForm';
import { WhatIfSimulator } from '../components/impact/WhatIfSimulator';

export function ImpactPage() {
  const { impactLogs, addImpactLog } = useBreathwise();

  const summary = useMemo(() => calculateImpactSummary(impactLogs), [impactLogs]);
  const weeklyData = useMemo(() => buildWeeklyChartData(impactLogs), [impactLogs]);
  const distributionData = useMemo(
    () => buildCategoryDistributionData(impactLogs),
    [impactLogs]
  );
  const monthlyData = useMemo(() => buildMonthlyProgressData(impactLogs), [impactLogs]);

  return (
    <div className="space-y-6">
      <ImpactSummaryCards summary={summary} />
      <ImpactChartsGrid
        weeklyData={weeklyData}
        distributionData={distributionData}
        monthlyData={monthlyData}
      />
      <WhatIfSimulator />
      <QuickActionForm onAddLog={addImpactLog} />
    </div>
  );
}
