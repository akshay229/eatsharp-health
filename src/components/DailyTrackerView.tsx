import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { DailyEntry, ExerciseType } from '../types';
import { DEFAULT_TARGETS } from '../data/demoData';
import { formatDisplayDate, getTodayIso } from '../data/storage';

const EXERCISE_OPTIONS: ExerciseType[] = [
  'None',
  'Walking',
  'Running',
  'Cycling',
  'Strength Training',
  'Yoga / Mobility',
  'Swimming',
  'Other',
];

interface DailyTrackerViewProps {
  entries: DailyEntry[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onSaveEntry: (entry: DailyEntry) => void;
  onDeleteEntry: (date: string) => void;
  onClearAllEntries: () => void;
  onResetSampleData: () => void;
}

interface FormState {
  dayWaterMl: number;
  bedtimeWaterMl: number;
  hadMorningCoffee: boolean;
  coffeeCups: number;
  coffeeUnsweetened: boolean;
  sleepHours: number;
  exerciseType: ExerciseType;
  exerciseMinutes: number;
  notes: string;
}

function buildFormState(entry: DailyEntry | undefined): FormState {
  if (!entry) {
    return {
      dayWaterMl: 0,
      bedtimeWaterMl: 0,
      hadMorningCoffee: false,
      coffeeCups: 0,
      coffeeUnsweetened: true,
      sleepHours: 7,
      exerciseType: 'None',
      exerciseMinutes: 0,
      notes: '',
    };
  }
  return {
    dayWaterMl: entry.dayWaterMl,
    bedtimeWaterMl: entry.bedtimeWaterMl,
    hadMorningCoffee: entry.hadMorningCoffee,
    coffeeCups: entry.coffeeCups,
    coffeeUnsweetened: entry.coffeeUnsweetened ?? true,
    sleepHours: entry.sleepHours,
    exerciseType: entry.exerciseType,
    exerciseMinutes: entry.exerciseMinutes,
    notes: entry.notes,
  };
}

export const DailyTrackerView: React.FC<DailyTrackerViewProps> = ({
  entries,
  selectedDate,
  onSelectDate,
  onSaveEntry,
  onDeleteEntry,
  onClearAllEntries,
  onResetSampleData,
}) => {
  const todayIso = getTodayIso();
  const existingEntry = entries.find((e) => e.date === selectedDate);
  const [form, setForm] = useState<FormState>(() => buildFormState(existingEntry));
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteDate, setConfirmDeleteDate] = useState<string | null>(null);

  useEffect(() => {
    setForm(buildFormState(existingEntry));
    setErrorBanner(null);
  }, [selectedDate, existingEntry]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorBanner(null);

    if (form.dayWaterMl < 0 || form.dayWaterMl > 10000) {
      setErrorBanner('Please enter daytime water intake between 0 and 10,000 mL.');
      return;
    }
    if (form.bedtimeWaterMl < 0 || form.bedtimeWaterMl > 3000) {
      setErrorBanner('Please enter bedtime water intake between 0 and 3,000 mL.');
      return;
    }
    if (form.sleepHours < 0 || form.sleepHours > 24) {
      setErrorBanner('Please enter sleep duration between 0 and 24 hours.');
      return;
    }
    if (form.exerciseMinutes < 0 || form.exerciseMinutes > 600) {
      setErrorBanner('Please enter exercise duration between 0 and 600 minutes.');
      return;
    }

    const entryToSave: DailyEntry = {
      date: selectedDate,
      dayWaterMl: Math.round(Number(form.dayWaterMl) || 0),
      bedtimeWaterMl: Math.round(Number(form.bedtimeWaterMl) || 0),
      hadMorningCoffee: form.hadMorningCoffee,
      coffeeCups: form.hadMorningCoffee
        ? Math.max(1, Math.min(10, Math.round(Number(form.coffeeCups) || 1)))
        : 0,
      coffeeUnsweetened: form.hadMorningCoffee ? form.coffeeUnsweetened : null,
      sleepHours: Number((Number(form.sleepHours) || 0).toFixed(1)),
      exerciseType: form.exerciseType,
      exerciseMinutes:
        form.exerciseType === 'None'
          ? 0
          : Math.round(Number(form.exerciseMinutes) || 0),
      notes: form.notes.trim(),
      updatedAt: new Date().toISOString(),
    };

    onSaveEntry(entryToSave);
    setSavedBanner(
      `Saved entry for ${selectedDate === todayIso ? 'today' : formatDisplayDate(selectedDate)} to local browser storage.`,
    );
    window.setTimeout(() => {
      setSavedBanner((prev) =>
        prev?.includes(selectedDate === todayIso ? 'today' : formatDisplayDate(selectedDate))
          ? null
          : prev,
      );
    }, 4500);
  };

  const adjustWater = (field: 'dayWaterMl' | 'bedtimeWaterMl', delta: number) => {
    setForm((prev) => ({
      ...prev,
      [field]: Math.max(0, prev[field] + delta),
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink">
            Daily tracker
          </h1>
          <p className="mt-1.5 text-sm text-health-muted max-w-[60ch]">
            Log hydration, morning coffee preferences, sleep duration, and exercise activity. All entries save locally in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="tracker-date" className="text-xs font-medium text-health-muted whitespace-nowrap">
            Entry date
          </label>
          <input
            id="tracker-date"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onSelectDate(e.target.value);
            }}
            className="px-3 py-2 rounded-lg bg-health-surface border border-health-border text-sm font-mono tabular-nums text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
          />
          {selectedDate !== todayIso && (
            <button
              type="button"
              onClick={() => onSelectDate(todayIso)}
              className="px-3 py-2 rounded-lg bg-health-surface border border-health-border text-xs font-medium text-health-muted hover:text-health-ink hover:bg-health-canvas whitespace-nowrap"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {savedBanner && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-sage-50 border border-sage-100 text-sm text-sage-700 flex items-center justify-between gap-4"
        >
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            {savedBanner}
          </span>
          <button
            type="button"
            onClick={() => setSavedBanner(null)}
            className="text-xs font-medium hover:underline whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
        >
          {errorBanner}
        </div>
      )}

      {/* Interactive Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-health-surface border border-health-border rounded-xl p-6 sm:p-8 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-health-border">
          <h2 className="font-display text-lg font-semibold text-health-ink">
            {selectedDate === todayIso
              ? 'Today’s habits'
              : formatDisplayDate(selectedDate)}
          </h2>
          <p className="text-xs text-health-subtle">
            {existingEntry
              ? 'Editing saved local entry'
              : 'New entry — save when ready'}
          </p>
        </div>

        {/* Hydration Group */}
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold text-health-ink">
            01. Hydration
          </legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="day-water"
                  className="text-sm font-medium text-health-ink"
                >
                  Water consumed during the day (mL)
                </label>
                <span className="text-xs text-health-subtle tabular-nums">
                  Target: {DEFAULT_TARGETS.dayWaterMl} mL
                </span>
              </div>
              <input
                id="day-water"
                type="number"
                min={0}
                max={10000}
                step={50}
                value={form.dayWaterMl}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    dayWaterMl: Number(e.target.value),
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-500"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[250, 500].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => adjustWater('dayWaterMl', amount)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-cerulean-50 text-cerulean-700 text-xs font-medium hover:bg-cerulean-100 transition-colors tabular-nums"
                  >
                    <Plus className="w-3 h-3" />
                    {amount} mL
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, dayWaterMl: 0 }))}
                  className="px-3 py-1.5 rounded-md text-xs text-health-subtle hover:bg-health-canvas hover:text-health-ink"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="bedtime-water"
                  className="text-sm font-medium text-health-ink"
                >
                  Water consumed before bedtime (mL)
                </label>
                <span className="text-xs text-health-subtle tabular-nums">
                  Target: {DEFAULT_TARGETS.bedtimeWaterMl} mL
                </span>
              </div>
              <input
                id="bedtime-water"
                type="number"
                min={0}
                max={3000}
                step={25}
                value={form.bedtimeWaterMl}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    bedtimeWaterMl: Number(e.target.value),
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-500"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[100, 200].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => adjustWater('bedtimeWaterMl', amount)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-cerulean-50 text-cerulean-700 text-xs font-medium hover:bg-cerulean-100 transition-colors tabular-nums"
                  >
                    <Plus className="w-3 h-3" />
                    {amount} mL
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, bedtimeWaterMl: 0 }))}
                  className="px-3 py-1.5 rounded-md text-xs text-health-subtle hover:bg-health-canvas hover:text-health-ink"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        </fieldset>

        {/* Morning Coffee Group */}
        <fieldset className="pt-6 border-t border-health-border space-y-4">
          <legend className="text-sm font-semibold text-health-ink">
            02. Morning coffee
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <div className="space-y-2">
              <span className="text-sm font-medium text-health-ink block">
                Did you have morning coffee?
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-health-canvas rounded-lg border border-health-border">
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      hadMorningCoffee: true,
                      coffeeCups: prev.coffeeCups > 0 ? prev.coffeeCups : 1,
                    }))
                  }
                  className={`py-2 px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    form.hadMorningCoffee
                      ? 'bg-health-surface text-sage-700 shadow-sm'
                      : 'text-health-muted hover:text-health-ink'
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      hadMorningCoffee: false,
                      coffeeCups: 0,
                    }))
                  }
                  className={`py-2 px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                    !form.hadMorningCoffee
                      ? 'bg-health-surface text-health-ink shadow-sm'
                      : 'text-health-muted hover:text-health-ink'
                  }`}
                >
                  No
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="coffee-cups"
                className={`text-sm font-medium block ${
                  form.hadMorningCoffee ? 'text-health-ink' : 'text-health-subtle'
                }`}
              >
                Number of cups
              </label>
              <input
                id="coffee-cups"
                type="number"
                min={1}
                max={10}
                disabled={!form.hadMorningCoffee}
                value={form.hadMorningCoffee ? form.coffeeCups : 0}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    coffeeCups: Number(e.target.value),
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-health-ink disabled:bg-health-canvas disabled:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <div className="space-y-2">
              <span
                className={`text-sm font-medium block ${
                  form.hadMorningCoffee ? 'text-health-ink' : 'text-health-subtle'
                }`}
              >
                Was it unsweetened?
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-health-canvas rounded-lg border border-health-border">
                <button
                  type="button"
                  disabled={!form.hadMorningCoffee}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, coffeeUnsweetened: true }))
                  }
                  className={`py-2 px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
                    form.hadMorningCoffee && form.coffeeUnsweetened
                      ? 'bg-health-surface text-sage-700 shadow-sm'
                      : 'text-health-muted hover:text-health-ink'
                  }`}
                >
                  Unsweetened
                </button>
                <button
                  type="button"
                  disabled={!form.hadMorningCoffee}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, coffeeUnsweetened: false }))
                  }
                  className={`py-2 px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
                    form.hadMorningCoffee && !form.coffeeUnsweetened
                      ? 'bg-health-surface text-health-ink shadow-sm'
                      : 'text-health-muted hover:text-health-ink'
                  }`}
                >
                  Sweetened
                </button>
              </div>
            </div>
          </div>
        </fieldset>

        {/* Sleep & Exercise Group */}
        <fieldset className="pt-6 border-t border-health-border space-y-4">
          <legend className="text-sm font-semibold text-health-ink">
            03. Sleep & exercise
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="sleep-hours"
                  className="text-sm font-medium text-health-ink"
                >
                  Sleep duration (hours)
                </label>
                <span className="text-xs text-health-subtle tabular-nums">
                  Target: 7–9 hr
                </span>
              </div>
              <input
                id="sleep-hours"
                type="number"
                min={0}
                max={24}
                step={0.1}
                value={form.sleepHours}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    sleepHours: Number(e.target.value),
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-500"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="exercise-type"
                className="text-sm font-medium text-health-ink block"
              >
                Exercise activity
              </label>
              <select
                id="exercise-type"
                value={form.exerciseType}
                onChange={(e) => {
                  const nextType = e.target.value as ExerciseType;
                  setForm((prev) => ({
                    ...prev,
                    exerciseType: nextType,
                    exerciseMinutes:
                      nextType === 'None'
                        ? 0
                        : prev.exerciseMinutes === 0
                          ? 30
                          : prev.exerciseMinutes,
                  }));
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              >
                {EXERCISE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="exercise-minutes"
                  className={`text-sm font-medium ${
                    form.exerciseType === 'None'
                      ? 'text-health-subtle'
                      : 'text-health-ink'
                  }`}
                >
                  Duration (minutes)
                </label>
                <span className="text-xs text-health-subtle tabular-nums">
                  Target: {DEFAULT_TARGETS.exerciseMinutes} min
                </span>
              </div>
              <input
                id="exercise-minutes"
                type="number"
                min={0}
                max={600}
                step={5}
                disabled={form.exerciseType === 'None'}
                value={form.exerciseType === 'None' ? 0 : form.exerciseMinutes}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    exerciseMinutes: Number(e.target.value),
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-health-ink disabled:bg-health-canvas disabled:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>
          </div>
        </fieldset>

        {/* Optional Notes */}
        <div className="pt-6 border-t border-health-border space-y-2">
          <label
            htmlFor="daily-notes"
            className="text-sm font-medium text-health-ink block"
          >
            Notes (optional)
          </label>
          <textarea
            id="daily-notes"
            rows={2}
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
            placeholder="Brief note about energy, routine, or meals..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
          />
        </div>

        {/* Form Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs text-health-subtle">
            Stored locally in this browser. Clearing browser site data removes saved entries.
          </p>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
          >
            {existingEntry ? 'Update Entry' : 'Save Entry'}
          </button>
        </div>
      </form>

      {/* Saved Entries History */}
      <section className="bg-health-surface border border-health-border rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-health-ink">
              Saved entries
            </h2>
            <p className="text-xs text-health-subtle mt-1 tabular-nums">
              {entries.length} {entries.length === 1 ? 'record' : 'records'} stored locally
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetSampleData();
                setConfirmClearAll(false);
                setSavedBanner('Sample demonstration entries restored locally.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-health-border text-xs font-medium text-health-muted hover:text-health-ink hover:bg-health-canvas whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore sample data
            </button>
            {entries.length > 0 && !confirmClearAll && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="px-3 py-2 rounded-lg border border-health-border text-xs font-medium text-health-muted hover:text-red-700 hover:border-red-200 hover:bg-red-50 whitespace-nowrap"
              >
                Clear all
              </button>
            )}
            {confirmClearAll && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllEntries();
                    setConfirmClearAll(false);
                    setSavedBanner('Cleared all locally saved entries.');
                  }}
                  className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 whitespace-nowrap"
                >
                  Confirm clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-3 py-2 rounded-lg border border-health-border text-xs font-medium text-health-muted hover:bg-health-canvas whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="py-12 px-4 text-center border-t border-health-border">
            <p className="text-sm font-medium text-health-ink">
              No saved entries yet
            </p>
            <p className="text-xs text-health-subtle mt-1.5 max-w-md mx-auto">
              Use the form above to record your first day’s water intake, morning coffee preference, sleep duration, and exercise activity.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6 sm:-mx-8 sm:px-8">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-health-border text-xs font-medium text-health-subtle">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 px-3 text-right">Day water</th>
                  <th className="py-3 px-3 text-right">Bedtime</th>
                  <th className="py-3 px-3">Coffee</th>
                  <th className="py-3 px-3 text-right">Sleep</th>
                  <th className="py-3 px-3">Exercise</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-health-border/70 text-sm">
                {entries.map((entry) => {
                  const isDeleting = confirmDeleteDate === entry.date;
                  return (
                    <tr
                      key={entry.date}
                      className={`hover:bg-health-canvas/60 transition-colors ${
                        entry.date === selectedDate ? 'bg-sage-50/40' : ''
                      }`}
                    >
                      <td className="py-3.5 pr-4 font-medium text-health-ink whitespace-nowrap">
                        {entry.date === todayIso
                          ? 'Today'
                          : formatDisplayDate(entry.date)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[13px] tabular-nums text-health-ink">
                        {entry.dayWaterMl.toLocaleString()} mL
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[13px] tabular-nums text-health-muted">
                        {entry.bedtimeWaterMl.toLocaleString()} mL
                      </td>
                      <td className="py-3.5 px-3 text-[13px] text-health-muted whitespace-nowrap">
                        {entry.hadMorningCoffee
                          ? `${entry.coffeeCups} cup${entry.coffeeCups === 1 ? '' : 's'} · ${entry.coffeeUnsweetened ? 'Unsweetened' : 'Sweetened'}`
                          : 'None'}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[13px] tabular-nums text-health-ink">
                        {entry.sleepHours.toFixed(1)} hr
                      </td>
                      <td className="py-3.5 px-3 text-[13px] text-health-muted whitespace-nowrap">
                        {entry.exerciseType === 'None'
                          ? 'None'
                          : `${entry.exerciseType} · ${entry.exerciseMinutes} min`}
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        {isDeleting ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteEntry(entry.date);
                                setConfirmDeleteDate(null);
                              }}
                              className="text-xs font-medium text-red-700 hover:underline"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteDate(null)}
                              className="text-xs text-health-subtle hover:text-health-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectDate(entry.date);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              aria-label={`Edit entry for ${entry.date}`}
                              className="p-2 rounded-md text-health-subtle hover:text-sage-700 hover:bg-sage-50 transition-colors"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteDate(entry.date)}
                              aria-label={`Delete entry for ${entry.date}`}
                              className="p-2 rounded-md text-health-subtle hover:text-red-700 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
