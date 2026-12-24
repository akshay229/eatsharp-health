/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { DailyTrackerView } from './components/DailyTrackerView';
import { NutritionAssessmentView } from './components/NutritionAssessmentView';
import { ResearchHubView } from './components/ResearchHubView';
import { RemindersView } from './components/RemindersView';
import {
  AssessmentRecord,
  DailyEntry,
  MonthlyAssessmentReminder,
  NavSection,
  ReminderItem,
  ResearchCacheEntry,
} from './types';
import {
  getTodayIso,
  loadAssessmentRecords,
  loadEntries,
  loadMonthlyReminder,
  loadReminders,
  resetSeedEntries,
  saveAssessmentRecords,
  saveEntries,
  saveMonthlyReminder,
  saveReminders,
  sortAssessmentRecords,
} from './data/storage';
import { getLatestCachedResearch } from './services/pubmed';
import { DEFAULT_MONTHLY_ASSESSMENT_MESSAGE } from './data/demoData';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [entries, setEntries] = useState<DailyEntry[]>(() => loadEntries());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIso());
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    loadReminders(),
  );
  const [assessmentRecords, setAssessmentRecords] = useState<AssessmentRecord[]>(
    () => loadAssessmentRecords(),
  );
  const [monthlyReminder, setMonthlyReminder] =
    useState<MonthlyAssessmentReminder>(() => loadMonthlyReminder());
  const [latestResearch, setLatestResearch] = useState<ResearchCacheEntry | null>(
    () => getLatestCachedResearch(),
  );

  // Foreground-only browser notification check while the app is open
  useEffect(() => {
    if (!monthlyReminder.enabled) return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const checkAndNotify = () => {
      const now = new Date();
      const todayIso = getTodayIso();
      if (monthlyReminder.nextDate > todayIso) return;
      if (monthlyReminder.lastNotifiedDate === todayIso) return;

      const [hStr, mStr] = monthlyReminder.time.split(':');
      const targetMinutes = Number(hStr) * 60 + Number(mStr);
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      if (
        monthlyReminder.nextDate < todayIso ||
        currentMinutes >= targetMinutes
      ) {
        try {
          new Notification('EatSHARP Monthly Nutrition Assessment', {
            body:
              monthlyReminder.message || DEFAULT_MONTHLY_ASSESSMENT_MESSAGE,
          });
          setMonthlyReminder((prev) => {
            const updated: MonthlyAssessmentReminder = {
              ...prev,
              lastNotifiedDate: todayIso,
            };
            saveMonthlyReminder(updated);
            return updated;
          });
        } catch {
          // Ignore browser notification restrictions silently
        }
      }
    };

    checkAndNotify();
    const timer = window.setInterval(checkAndNotify, 60_000);
    return () => window.clearInterval(timer);
  }, [monthlyReminder]);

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

  const handleUpdateMonthlyReminder = (next: MonthlyAssessmentReminder) => {
    setMonthlyReminder(next);
    saveMonthlyReminder(next);
  };

  const handleSaveAssessmentRecord = (record: AssessmentRecord) => {
    setAssessmentRecords((prev) => {
      const filtered = prev.filter((item) => item.id !== record.id);
      const next = sortAssessmentRecords([record, ...filtered]);
      saveAssessmentRecords(next);
      return next;
    });
  };

  const handleDeleteAssessmentRecord = (id: string) => {
    setAssessmentRecords((prev) => {
      const next = sortAssessmentRecords(prev.filter((item) => item.id !== id));
      saveAssessmentRecords(next);
      return next;
    });
  };

  const handleViewAssessmentHistory = () => {
    setActiveSection('assessment');
    window.setTimeout(() => {
      const el = document.getElementById('assessment-history');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <Layout activeSection={activeSection} onNavigate={setActiveSection}>
      {activeSection === 'dashboard' && (
        <DashboardView
          entries={entries}
          assessmentRecords={assessmentRecords}
          monthlyReminder={monthlyReminder}
          latestResearch={latestResearch}
          onNavigate={setActiveSection}
          onViewAssessmentHistory={handleViewAssessmentHistory}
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
          records={assessmentRecords}
          onSaveRecord={handleSaveAssessmentRecord}
          onDeleteRecord={handleDeleteAssessmentRecord}
        />
      )}

      {activeSection === 'research' && (
        <ResearchHubView onResearchLoaded={setLatestResearch} />
      )}

      {activeSection === 'reminders' && (
        <RemindersView
          reminders={reminders}
          onUpdateReminders={handleUpdateReminders}
          monthlyReminder={monthlyReminder}
          onUpdateMonthlyReminder={handleUpdateMonthlyReminder}
          latestAssessment={assessmentRecords[0] ?? null}
        />
      )}
    </Layout>
  );
}
