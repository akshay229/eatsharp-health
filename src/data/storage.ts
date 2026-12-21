import {
  AssessmentDraft,
  DailyEntry,
  HabitTargets,
  ReminderItem,
} from '../types';
import {
  createSeedEntries,
  DEFAULT_TARGETS,
  formatIsoDate,
  INITIAL_REMINDERS,
} from './demoData';

const KEYS = {
  entries: 'eatsharp_health_entries_v1',
  reminders: 'eatsharp_health_reminders_v1',
  assessment: 'eatsharp_health_assessment_v1',
} as const;

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadEntries(): DailyEntry[] {
  const stored = safeReadJson<DailyEntry[]>(KEYS.entries);
  if (Array.isArray(stored)) {
    return [...stored].sort((a, b) => b.date.localeCompare(a.date));
  }
  const seeded = createSeedEntries();
  safeWriteJson(KEYS.entries, seeded);
  return seeded;
}

export function saveEntries(entries: DailyEntry[]): boolean {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  return safeWriteJson(KEYS.entries, sorted);
}

export function resetSeedEntries(): DailyEntry[] {
  const seeded = createSeedEntries();
  safeWriteJson(KEYS.entries, seeded);
  return seeded;
}

export function loadReminders(): ReminderItem[] {
  const stored = safeReadJson<ReminderItem[]>(KEYS.reminders);
  if (Array.isArray(stored)) {
    return stored;
  }
  safeWriteJson(KEYS.reminders, INITIAL_REMINDERS);
  return INITIAL_REMINDERS;
}

export function saveReminders(reminders: ReminderItem[]): boolean {
  return safeWriteJson(KEYS.reminders, reminders);
}

export function loadAssessmentDraft(): AssessmentDraft {
  const stored = safeReadJson<AssessmentDraft>(KEYS.assessment);
  if (stored && typeof stored === 'object') {
    return {
      startedAt: stored.startedAt ?? null,
      focusAreas: Array.isArray(stored.focusAreas) ? stored.focusAreas : [],
      personalNote: typeof stored.personalNote === 'string' ? stored.personalNote : '',
      updatedAt: stored.updatedAt ?? null,
    };
  }
  return {
    startedAt: null,
    focusAreas: [],
    personalNote: '',
    updatedAt: null,
  };
}

export function saveAssessmentDraft(draft: AssessmentDraft): boolean {
  return safeWriteJson(KEYS.assessment, draft);
}

export function getTodayIso(): string {
  return formatIsoDate(new Date());
}

export function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortWeekday(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export interface DayCompletionBreakdown {
  completedCount: number;
  totalCount: number;
  percent: number;
  dayWaterDone: boolean;
  bedtimeWaterDone: boolean;
  coffeeLogged: boolean;
  sleepDone: boolean;
  exerciseDone: boolean;
}

export function computeDayProgress(
  entry: DailyEntry | undefined,
  targets: HabitTargets = DEFAULT_TARGETS,
): DayCompletionBreakdown {
  const totalCount = 5;
  if (!entry) {
    return {
      completedCount: 0,
      totalCount,
      percent: 0,
      dayWaterDone: false,
      bedtimeWaterDone: false,
      coffeeLogged: false,
      sleepDone: false,
      exerciseDone: false,
    };
  }

  const dayWaterDone = entry.dayWaterMl >= targets.dayWaterMl;
  const bedtimeWaterDone = entry.bedtimeWaterMl >= targets.bedtimeWaterMl;
  const coffeeLogged = true;
  const sleepDone = entry.sleepHours >= 7;
  const exerciseDone = entry.exerciseMinutes >= targets.exerciseMinutes;

  const completedCount = [
    dayWaterDone,
    bedtimeWaterDone,
    coffeeLogged,
    sleepDone,
    exerciseDone,
  ].filter(Boolean).length;

  return {
    completedCount,
    totalCount,
    percent: Math.round((completedCount / totalCount) * 100),
    dayWaterDone,
    bedtimeWaterDone,
    coffeeLogged,
    sleepDone,
    exerciseDone,
  };
}
