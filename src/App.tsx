/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { DailyTrackerView } from './components/DailyTrackerView';
import { NutritionAssessmentView } from './components/NutritionAssessmentView';
import { ResearchHubView } from './components/ResearchHubView';
import { RemindersView } from './components/RemindersView';
import {
  AssessmentDraft,
  DailyEntry,
  NavSection,
  ReminderItem,
} from './types';
import {
  getTodayIso,
  loadAssessmentDraft,
  loadEntries,
  loadReminders,
  resetSeedEntries,
  saveAssessmentDraft,
  saveEntries,
  saveReminders,
} from './data/storage';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [entries, setEntries] = useState<DailyEntry[]>(() => loadEntries());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIso());
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    loadReminders(),
  );
  const [assessmentDraft, setAssessmentDraft] = useState<AssessmentDraft>(() =>
    loadAssessmentDraft(),
  );

  const upsertEntry = (entry: DailyEntry) => {
    setEntries((prev) => {
      const filtered = prev.filter((item) => item.date !== entry.date);
      const next = [entry, ...filtered].sort((a, b) =>
        b.date.localeCompare(a.date),
      );
      saveEntries(next);
      return next;
    });
  };

  const handleQuickAddWater = (amountMl: number) => {
    const todayIso = getTodayIso();
    const existing = entries.find((item) => item.date === todayIso);
    const updated: DailyEntry = existing
      ? {
          ...existing,
          dayWaterMl: existing.dayWaterMl + amountMl,
          updatedAt: new Date().toISOString(),
        }
      : {
          date: todayIso,
          dayWaterMl: amountMl,
          bedtimeWaterMl: 0,
          hadMorningCoffee: false,
          coffeeCups: 0,
          coffeeUnsweetened: null,
          sleepHours: 0,
          exerciseType: 'None',
          exerciseMinutes: 0,
          notes: '',
          updatedAt: new Date().toISOString(),
        };
    upsertEntry(updated);
  };

  const handleQuickLogCoffee = (unsweetened: boolean) => {
    const todayIso = getTodayIso();
    const existing = entries.find((item) => item.date === todayIso);
    const updated: DailyEntry = existing
      ? {
          ...existing,
          hadMorningCoffee: true,
          coffeeCups: existing.coffeeCups > 0 ? existing.coffeeCups : 1,
          coffeeUnsweetened: unsweetened,
          updatedAt: new Date().toISOString(),
        }
      : {
          date: todayIso,
          dayWaterMl: 0,
          bedtimeWaterMl: 0,
          hadMorningCoffee: true,
          coffeeCups: 1,
          coffeeUnsweetened: unsweetened,
          sleepHours: 0,
          exerciseType: 'None',
          exerciseMinutes: 0,
          notes: '',
          updatedAt: new Date().toISOString(),
        };
    upsertEntry(updated);
  };

  const handleDeleteEntry = (date: string) => {
    setEntries((prev) => {
      const next = prev.filter((item) => item.date !== date);
      saveEntries(next);
      return next;
    });
  };

  const handleClearAllEntries = () => {
    setEntries([]);
    saveEntries([]);
  };

  const handleResetSampleData = () => {
    const seeded = resetSeedEntries();
    setEntries(seeded);
    setSelectedDate(getTodayIso());
  };

  const handleSelectDateForEdit = (date: string) => {
    setSelectedDate(date);
    setActiveSection('tracker');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateReminders = (next: ReminderItem[]) => {
    setReminders(next);
    saveReminders(next);
  };

  const handleSaveAssessmentDraft = (next: AssessmentDraft) => {
    setAssessmentDraft(next);
    saveAssessmentDraft(next);
  };

  return (
    <Layout activeSection={activeSection} onNavigate={setActiveSection}>
      {activeSection === 'dashboard' && (
        <DashboardView
          entries={entries}
          onNavigate={setActiveSection}
          onQuickAddWater={handleQuickAddWater}
          onQuickLogCoffee={handleQuickLogCoffee}
          onSelectDateForEdit={handleSelectDateForEdit}
        />
      )}

      {activeSection === 'tracker' && (
        <DailyTrackerView
          entries={entries}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onSaveEntry={upsertEntry}
          onDeleteEntry={handleDeleteEntry}
          onClearAllEntries={handleClearAllEntries}
          onResetSampleData={handleResetSampleData}
        />
      )}

      {activeSection === 'assessment' && (
        <NutritionAssessmentView
          draft={assessmentDraft}
          onSaveDraft={handleSaveAssessmentDraft}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'research' && <ResearchHubView />}

      {activeSection === 'reminders' && (
        <RemindersView
          reminders={reminders}
          onUpdateReminders={handleUpdateReminders}
        />
      )}
    </Layout>
  );
}
