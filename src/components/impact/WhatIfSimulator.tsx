import { useMemo, useState } from 'react';
import { Calculator, Info } from 'lucide-react';
import { SIMULATOR_SCENARIOS } from '../../data/presets';
import type { SimulatorScenarioId } from '../../types';
import { calculateSimulatorImpact } from '../../utils/impactCalculator';
import { Card } from '../common/Card';

/**
 * Interactive "What If I Change?" simulator with transparent formulas and assumptions.
 */
export function WhatIfSimulator() {
  const [selectedScenarioId, setSelectedScenarioId] =
    useState<SimulatorScenarioId>('car_to_transit');
  const [frequencyPerWeek, setFrequencyPerWeek] = useState<number>(3);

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

  return (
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
              Transparency Note: All values above are lifecycle carbon and fuel estimates. An
              estimated CO2 reduction contributes to broader climate and emission goals and does not
              translate into a specific measurable local PM2.5 reduction.
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
