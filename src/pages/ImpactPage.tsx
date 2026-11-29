import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Bus,
  Calculator,
  CheckCircle2,
  Fuel,
  Info,
  Leaf,
  Plus,
} from 'lucide-react';
import { SIMULATOR_SCENARIOS } from '../data/presets';
import { useBreathwise } from '../context/BreathwiseContext';
import { getTodayDateKey } from '../services/storageService';
import type { ImpactActionLog, SimulatorScenarioId } from '../types';
import {
  buildCategoryDistributionData,
  buildMonthlyProgressData,
  buildWeeklyChartData,
  calculateImpactSummary,
  calculateSimulatorImpact,
} from '../utils/impactCalculator';
import { Card } from '../components/common/Card';

const PIE_COLORS = ['#0d9488', '#059669', '#0284c7', '#64748b'];

export function ImpactPage() {
  const { impactLogs, addImpactLog } = useBreathwise();

  const [selectedScenarioId, setSelectedScenarioId] =
    useState<SimulatorScenarioId>('car_to_transit');
  const [frequencyPerWeek, setFrequencyPerWeek] = useState<number>(3);

  const [quickLabel, setQuickLabel] = useState('');
  const [quickCategory, setQuickCategory] = useState<ImpactActionLog['category']>('transport');
  const [quickCo2, setQuickCo2] = useState('1.4');
  const [quickFuel, setQuickFuel] = useState('0.75');
  const [quickFormError, setQuickFormError] = useState('');

  const summary = useMemo(() => calculateImpactSummary(impactLogs), [impactLogs]);
  const weeklyData = useMemo(() => buildWeeklyChartData(impactLogs), [impactLogs]);
  const distributionData = useMemo(
    () => buildCategoryDistributionData(impactLogs),
    [impactLogs]
  );
  const monthlyData = useMemo(() => buildMonthlyProgressData(impactLogs), [impactLogs]);

  const simulatorResult = useMemo(
    () => calculateSimulatorImpact(selectedScenarioId, frequencyPerWeek),
    [selectedScenarioId, frequencyPerWeek]
  );

  const handleSelectScenario = (id: SimulatorScenarioId) => {
    setSelectedScenarioId(id);
    const found = SIMULATOR_SCENARIOS.find((s) => s.id === id);
    if (found) {
      setFrequencyPerWeek(found.defaultFrequencyPerWeek);
    }
  };

  const handleLogQuickAction = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanLabel = quickLabel.trim();
    const co2Num = Number.parseFloat(quickCo2);
    const fuelNum = Number.parseFloat(quickFuel || '0');

    if (!cleanLabel) {
      setQuickFormError('Please enter a short description of the sustainable action.');
      return;
    }
    if (!Number.isFinite(co2Num) || co2Num <= 0 || co2Num > 100) {
      setQuickFormError('Please enter an estimated CO2 amount between 0.1 and 100 kg.');
      return;
    }
    if (!Number.isFinite(fuelNum) || fuelNum < 0 || fuelNum > 50) {
      setQuickFormError('Please enter fuel saved between 0 and 50 liters.');
      return;
    }

    setQuickFormError('');
    addImpactLog({
      date: getTodayDateKey(),
      label: cleanLabel.slice(0, 100),
      category: quickCategory,
      co2AvoidedKg: Math.round(co2Num * 100) / 100,
      fuelSavedLiters: Number.isFinite(fuelNum) && fuelNum >= 0 ? Math.round(fuelNum * 100) / 100 : 0,
    });
    setQuickLabel('');
  };

  return (
    <div className="space-y-6">
      {/* KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card ariaLabel="Estimated CO2 avoided">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
            <Leaf className="h-4 w-4" aria-hidden="true" />
            <span>Est. CO2 Avoided</span>
          </div>
          <p data-testid="total-co2-avoided" className="mt-2 text-3xl font-extrabold text-slate-900">
            {summary.totalCo2AvoidedKg}{' '}
            <span className="text-sm font-medium text-slate-500">kg</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {summary.weeklyCo2Kg} kg this week · {summary.monthlyCo2Kg} kg this month
          </p>
        </Card>

        <Card ariaLabel="Sustainable actions completed">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Actions Completed</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {summary.totalActionsCompleted}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Logged across planner and sustainable habits
          </p>
        </Card>

        <Card ariaLabel="Estimated fuel savings">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-800">
            <Fuel className="h-4 w-4" aria-hidden="true" />
            <span>Est. Fuel Savings</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {summary.totalFuelSavedLiters}{' '}
            <span className="text-sm font-medium text-slate-500">L</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Estimated petrol/diesel saved from low-emission trips
          </p>
        </Card>

        <Card ariaLabel="Alternative transport usage">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
            <Bus className="h-4 w-4" aria-hidden="true" />
            <span>Alt. Transport Trips</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {summary.alternativeTransportActions}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Metro, bus, cycling, or avoided solo drives
          </p>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card as="section" ariaLabel="Weekly environmental impact chart">
          <h2 className="text-base font-bold text-slate-900">Weekly Environmental Impact</h2>
          <p className="mt-0.5 text-xs text-slate-600">Estimated kg CO2 avoided over the past 7 days</p>
          <div
            role="img"
            aria-label="Bar chart showing estimated kg of CO2 avoided across the past 7 days"
            className="mt-4 h-56 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="co2Kg" name="Est. kg CO2" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card as="section" ariaLabel="Sustainable action distribution chart">
          <h2 className="text-base font-bold text-slate-900">Action Distribution</h2>
          <p className="mt-0.5 text-xs text-slate-600">Share of completed actions by category</p>
          <div
            role="img"
            aria-label="Pie chart showing distribution of sustainable actions across categories"
            className="mt-4 h-56 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {distributionData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
            {distributionData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                <span className="truncate">
                  {item.name} ({item.count})
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card as="section" ariaLabel="Monthly progress chart">
          <h2 className="text-base font-bold text-slate-900">Monthly Progress</h2>
          <p className="mt-0.5 text-xs text-slate-600">Weekly estimated CO2 avoided over 4 weeks</p>
          <div
            role="img"
            aria-label="Area chart showing 4-week monthly progress of estimated CO2 avoided"
            className="mt-4 h-56 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="co2Kg"
                  name="Est. kg CO2"
                  stroke="#059669"
                  fill="#a7f3d0"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Interactive "What If I Change?" Simulator */}
      <Card as="section" ariaLabel="What If I Change interactive simulator">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              &ldquo;What If I Change?&rdquo; Impact Simulator
            </h2>
            <p className="text-xs text-slate-600">
              Explore transparent CO2 and fuel savings estimates for everyday habit shifts.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wide text-slate-600">
                1. Choose a sustainable change
              </legend>
              <div className="mt-2 space-y-2">
                {SIMULATOR_SCENARIOS.map((scenario) => {
                  const selected = scenario.id === selectedScenarioId;
                  return (
                    <button
                      key={scenario.id}
                      type="button"
                      onClick={() => handleSelectScenario(scenario.id)}
                      aria-pressed={selected}
                      className={`w-full rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <p className="text-sm font-semibold text-slate-900">{scenario.title}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{scenario.description}</p>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="simulator-frequency"
                className="flex items-center justify-between text-sm font-medium text-slate-800"
              >
                <span>2. Frequency ({simulatorResult.scenario.unitLabel})</span>
                <span className="font-bold text-teal-800">
                  {simulatorResult.frequencyPerWeek} / week
                </span>
              </label>
              <input
                id="simulator-frequency"
                type="range"
                min={1}
                max={simulatorResult.scenario.maxFrequencyPerWeek}
                value={simulatorResult.frequencyPerWeek}
                onChange={(e) => setFrequencyPerWeek(Number.parseInt(e.target.value, 10))}
                className="mt-2 w-full accent-teal-700"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-teal-50/40 p-5">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-semibold text-teal-900">
                Estimate (Transparent Model)
              </span>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white p-3 shadow-2xs">
                  <p className="text-xs text-slate-600">Weekly CO2 Avoided</p>
                  <p
                    data-testid="sim-weekly-co2"
                    className="mt-1 text-xl font-extrabold text-teal-900"
                  >
                    {simulatorResult.weeklyCo2Kg} kg
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 shadow-2xs">
                  <p className="text-xs text-slate-600">Annual CO2 Avoided</p>
                  <p className="mt-1 text-xl font-extrabold text-emerald-900">
                    {simulatorResult.annualCo2Kg} kg
                  </p>
                </div>
                <div className="col-span-2 rounded-xl bg-white p-3 shadow-2xs sm:col-span-1">
                  <p className="text-xs text-slate-600">Annual Fuel Saved</p>
                  <p className="mt-1 text-xl font-extrabold text-sky-900">
                    {simulatorResult.scenario.fuelSavedPerUnitLiters > 0
                      ? `${simulatorResult.annualFuelLiters} L`
                      : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">Expected Environmental Benefits:</p>
                <ul className="list-disc space-y-1 pl-4">
                  {simulatorResult.scenario.benefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>

                <p className="pt-2 font-semibold text-slate-900">Transparent Formula:</p>
                <p className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-800">
                  {simulatorResult.scenario.formulaExplanation}
                </p>

                <p className="pt-1 font-semibold text-slate-900">Calculation Assumptions:</p>
                <ul className="list-disc space-y-1 pl-4 text-slate-600">
                  {simulatorResult.scenario.assumptions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
              <span>
                Transparency Note: All values above are lifecycle carbon and fuel estimates. An estimated CO2 reduction contributes to broader climate and emission goals and does not translate into a specific measurable local PM2.5 reduction.
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Log a Custom Sustainable Action */}
      <Card as="section" ariaLabel="Log sustainable action">
        <h2 className="text-base font-bold text-slate-900">Log a Sustainable Action</h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Record today&apos;s low-emission choices to persist your family&apos;s impact history.
        </p>

        <form onSubmit={handleLogQuickAction} noValidate className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-5">
          <div className="sm:col-span-2">
            <label htmlFor="log-action-label" className="sr-only">
              Action description
            </label>
            <input
              id="log-action-label"
              type="text"
              required
              value={quickLabel}
              onChange={(e) => setQuickLabel(e.target.value)}
              placeholder="e.g., Took metro instead of car"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="log-action-category" className="sr-only">
              Category
            </label>
            <select
              id="log-action-category"
              value={quickCategory}
              onChange={(e) =>
                setQuickCategory(e.target.value as ImpactActionLog['category'])
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="transport">Transport</option>
              <option value="energy">Energy</option>
              <option value="waste">Waste / Shopping</option>
            </select>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label htmlFor="log-action-co2" className="sr-only">
                Estimated CO2 avoided (kg)
              </label>
              <input
                id="log-action-co2"
                type="number"
                step="0.1"
                min="0.1"
                max="100"
                required
                value={quickCo2}
                onChange={(e) => setQuickCo2(e.target.value)}
                title="Est. CO2 avoided (kg)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="log-action-fuel" className="sr-only">
                Fuel saved (L)
              </label>
              <input
                id="log-action-fuel"
                type="number"
                step="0.05"
                min="0"
                max="50"
                value={quickFuel}
                onChange={(e) => setQuickFuel(e.target.value)}
                title="Est. fuel saved (L)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Log Action</span>
          </button>
        </form>
        {quickFormError && (
          <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
            {quickFormError}
          </p>
        )}
      </Card>
    </div>
  );
}
