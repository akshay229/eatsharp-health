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
  | 'Hydration'
  | 'Caffeine'
  | 'Sleep'
  | 'Activity'
  | 'Nutrition';

export interface ResearchCardPlaceholder {
  id: string;
  topic: Exclude<ResearchTopic, 'All'>;
  studyTitle: string;
  publicationDate: string;
  findings: string;
  limitations: string;
  source: string;
  isDemonstration: true;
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

export interface AssessmentDraft {
  startedAt: string | null;
  focusAreas: string[];
  personalNote: string;
  updatedAt: string | null;
}
