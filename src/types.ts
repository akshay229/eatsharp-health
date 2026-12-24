export type NavSection =
  | 'dashboard'
  | 'assessment'
  | 'research'
  | 'tracker'
  | 'reminders';

export type ExerciseType =
  | 'None'
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Strength Training'
  | 'Yoga / Mobility'
  | 'Swimming'
  | 'Other';

export interface DailyEntry {
  date: string; // YYYY-MM-DD
  dayWaterMl: number;
  bedtimeWaterMl: number;
  hadMorningCoffee: boolean;
  coffeeCups: number;
  coffeeUnsweetened: boolean | null;
  sleepHours: number;
  exerciseType: ExerciseType;
  exerciseMinutes: number;
  notes: string;
  updatedAt: string; // ISO string
}

export interface HabitTargets {
  dayWaterMl: number;
  bedtimeWaterMl: number;
  sleepHours: number;
  exerciseMinutes: number;
}

export type ResearchTopic =
  | 'All'
  | 'Nutrition'
  | 'Hydration'
  | 'Caffeine'
  | 'Sleep'
  | 'Physical Activity';

export type ResearchCategory = Exclude<ResearchTopic, 'All'>;

export type PubDateSource = 'electronic' | 'journal' | 'unavailable';

export interface PubMedArticle {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  pubDate: string;
  pubDateLabel: string | null; // "Published online" | "Journal publication date" | null
  pubDateSource: PubDateSource;
  pubDateIso: string | null; // YYYY-MM-DD (or YYYY-MM-01 / YYYY-01-01 for sorting)
  abstract: string | null;
  url: string;
  category: ResearchCategory;
}

export interface ResearchCacheEntry {
  fetchedAt: string; // ISO timestamp
  dateRangeLabel: string;
  articles: PubMedArticle[];
}

export type ReminderCategory = 'water' | 'bedtime' | 'tracking';
export type ReminderFrequency = 'Daily' | 'Weekdays' | 'Weekends';

export interface ReminderItem {
  id: string;
  category: ReminderCategory;
  title: string;
  description: string;
  time: string; // HH:MM (24h)
  frequency: ReminderFrequency;
  enabled: boolean;
}

export interface AssessmentRecord {
  id: string;
  date: string; // YYYY-MM-DD
  score: number; // 0-100 manually recorded official EatSHARP score
  notes: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface MonthlyAssessmentReminder {
  enabled: boolean;
  time: string; // HH:MM (24h)
  nextDate: string; // YYYY-MM-DD
  message: string;
  lastNotifiedDate: string | null; // YYYY-MM-DD
}
