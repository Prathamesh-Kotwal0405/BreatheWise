import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { getTodayDateKey } from '../../services/storageService';
import type { ImpactActionLog } from '../../types';
import { Card } from '../common/Card';

interface QuickActionFormProps {
  onAddLog: (entry: Omit<ImpactActionLog, 'id'>) => void;
}

/**
 * Validated quick-entry form for logging sustainable actions into persisted impact history.
 */
export function QuickActionForm({ onAddLog }: QuickActionFormProps) {
  const [quickLabel, setQuickLabel] = useState('');
  const [quickCategory, setQuickCategory] = useState<ImpactActionLog['category']>('transport');
  const [quickCo2, setQuickCo2] = useState('1.4');
  const [quickFuel, setQuickFuel] = useState('0.75');
  const [quickFormError, setQuickFormError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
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
    onAddLog({
      date: getTodayDateKey(),
      label: cleanLabel.slice(0, 100),
      category: quickCategory,
      co2AvoidedKg: Math.round(co2Num * 100) / 100,
      fuelSavedLiters: Math.round(fuelNum * 100) / 100,
    });
    setQuickLabel('');
  };

  return (
    <Card as="section" ariaLabel="Log sustainable action">
      <h2 className="text-base font-bold text-slate-900">Log a Sustainable Action</h2>
      <p className="mt-0.5 text-xs text-slate-600">
        Record today&apos;s low-emission choices to persist your family&apos;s impact history.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-5"
      >
        <div className="sm:col-span-2">
          <label htmlFor="log-action-label" className="sr-only">
            Action description
          </label>
          <input
            id="log-action-label"
            type="text"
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
            onChange={(e) => setQuickCategory(e.target.value as ImpactActionLog['category'])}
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
  );
}
