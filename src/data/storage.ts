import {
  AssessmentRecord,
  DailyEntry,
  HabitTargets,
  MonthlyAssessmentReminder,
  ReminderItem,
  ResearchCacheEntry,
} from '../types';
import {
  createDefaultMonthlyReminder,
  createSeedEntries,
  DEFAULT_TARGETS,
  formatIsoDate,
  INITIAL_REMINDERS,
} from './demoData';

const KEYS = {
  entries: 'eatsharp_health_entries_v1',
  reminders: 'eatsharp_health_reminders_v1',
  assessmentRecords: 'eatsharp_health_assessment_records_v1',
  monthlyReminder: 'eatsharp_health_monthly_reminder_v1',
  researchCache: 'eatsharp_health_pubmed_cache_v2',
} as const;

const LEGACY_RESEARCH_CACHE_KEY = 'eatsharp_health_pubmed_cache_v1';

export const RESEARCH_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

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

export function sortAssessmentRecords(
  records: AssessmentRecord[],
): AssessmentRecord[] {
  return [...records].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function loadAssessmentRecords(): AssessmentRecord[] {
  const stored = safeReadJson<AssessmentRecord[]>(KEYS.assessmentRecords);
  if (Array.isArray(stored)) {
    return sortAssessmentRecords(
      stored.filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.date === 'string' &&
          typeof item.score === 'number' &&
          Number.isFinite(item.score) &&
          item.score >= 0 &&
          item.score <= 100,
      ),
    );
  }
  return [];
}

export function saveAssessmentRecords(records: AssessmentRecord[]): boolean {
  return safeWriteJson(KEYS.assessmentRecords, sortAssessmentRecords(records));
}

export function loadMonthlyReminder(): MonthlyAssessmentReminder {
  const stored = safeReadJson<MonthlyAssessmentReminder>(KEYS.monthlyReminder);
  if (
    stored &&
    typeof stored === 'object' &&
    typeof stored.enabled === 'boolean' &&
    typeof stored.time === 'string' &&
    typeof stored.nextDate === 'string' &&
    typeof stored.message === 'string'
  ) {
    return {
      ...stored,
      lastNotifiedDate: stored.lastNotifiedDate ?? null,
    };
  }
  const initial = createDefaultMonthlyReminder();
  safeWriteJson(KEYS.monthlyReminder, initial);
  return initial;
}

export function saveMonthlyReminder(
  reminder: MonthlyAssessmentReminder,
): boolean {
  return safeWriteJson(KEYS.monthlyReminder, reminder);
}

type ResearchCacheMap = Record<string, ResearchCacheEntry>;

let legacyCacheCleared = false;

export function loadResearchCacheMap(): ResearchCacheMap {
  if (!legacyCacheCleared) {
    legacyCacheCleared = true;
    try {
      localStorage.removeItem(LEGACY_RESEARCH_CACHE_KEY);
    } catch {
      // Ignore storage access restrictions
    }
  }
  const stored = safeReadJson<ResearchCacheMap>(KEYS.researchCache);
  if (stored && typeof stored === 'object') {
    return stored;
  }
  return {};
}

export function isCacheFresh(entry: ResearchCacheEntry | undefined): boolean {
  if (!entry || !entry.fetchedAt) return false;
  const fetchedMs = new Date(entry.fetchedAt).getTime();
  if (Number.isNaN(fetchedMs)) return false;
  if (
    entry.articles.some(
      (article) =>
        !article ||
        (article.pubDateSource !== 'electronic' &&
          article.pubDateSource !== 'journal' &&
          article.pubDateSource !== 'unavailable'),
    )
  ) {
    return false;
  }
  return Date.now() - fetchedMs < RESEARCH_CACHE_TTL_MS;
}

export function getCachedResearch(
  cacheKey: string,
): ResearchCacheEntry | null {
  const map = loadResearchCacheMap();
  const entry = map[cacheKey];
  if (!entry || !Array.isArray(entry.articles)) return null;
  return entry;
}

export function saveCachedResearch(
  cacheKey: string,
  entry: ResearchCacheEntry,
): boolean {
  const map = loadResearchCacheMap();
  // Keep cache bounded to most recent 20 keys so localStorage stays light
  const next: ResearchCacheMap = { ...map, [cacheKey]: entry };
  const keys = Object.keys(next);
  if (keys.length > 20) {
    keys
      .sort((a, b) =>
        (next[a]?.fetchedAt ?? '').localeCompare(next[b]?.fetchedAt ?? ''),
      )
      .slice(0, keys.length - 20)
      .forEach((oldKey) => {
        delete next[oldKey];
      });
  }
  return safeWriteJson(KEYS.researchCache, next);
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

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatShortWeekday(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatDateTimeLabel(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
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
