import {
  DailyEntry,
  HabitTargets,
  MonthlyAssessmentReminder,
  ReminderItem,
} from '../types';

export const DEFAULT_TARGETS: HabitTargets = {
  dayWaterMl: 2000,
  bedtimeWaterMl: 250,
  sleepHours: 8,
  exerciseMinutes: 30,
};

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDate(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return formatIsoDate(d);
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const fallback = new Date();
    fallback.setHours(12, 0, 0, 0);
    fallback.setDate(fallback.getDate() + days);
    return formatIsoDate(fallback);
  }
  const d = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return formatIsoDate(d);
}

export function createSeedEntries(): DailyEntry[] {
  const now = new Date().toISOString();
  return [
    {
      date: getOffsetDate(0),
      dayWaterMl: 1250,
      bedtimeWaterMl: 0,
      hadMorningCoffee: true,
      coffeeCups: 1,
      coffeeUnsweetened: true,
      sleepHours: 7.5,
      exerciseType: 'Walking',
      exerciseMinutes: 25,
      notes: 'Steady energy through the morning. Planning an evening walk.',
      updatedAt: now,
    },
    {
      date: getOffsetDate(1),
      dayWaterMl: 2100,
      bedtimeWaterMl: 200,
      hadMorningCoffee: true,
      coffeeCups: 2,
      coffeeUnsweetened: true,
      sleepHours: 8,
      exerciseType: 'Strength Training',
      exerciseMinutes: 40,
      notes: 'Completed daytime hydration target before dinner.',
      updatedAt: now,
    },
    {
      date: getOffsetDate(2),
      dayWaterMl: 1750,
      bedtimeWaterMl: 250,
      hadMorningCoffee: true,
      coffeeCups: 1,
      coffeeUnsweetened: false,
      sleepHours: 6.5,
      exerciseType: 'Yoga / Mobility',
      exerciseMinutes: 20,
      notes: 'Light mobility session after work.',
      updatedAt: now,
    },
    {
      date: getOffsetDate(3),
      dayWaterMl: 2000,
      bedtimeWaterMl: 200,
      hadMorningCoffee: false,
      coffeeCups: 0,
      coffeeUnsweetened: null,
      sleepHours: 8.2,
      exerciseType: 'Cycling',
      exerciseMinutes: 35,
      notes: 'Skipped coffee today and slept noticeably well.',
      updatedAt: now,
    },
    {
      date: getOffsetDate(4),
      dayWaterMl: 1500,
      bedtimeWaterMl: 150,
      hadMorningCoffee: true,
      coffeeCups: 1,
      coffeeUnsweetened: true,
      sleepHours: 7,
      exerciseType: 'Walking',
      exerciseMinutes: 30,
      notes: 'Afternoon walk outdoors.',
      updatedAt: now,
    },
    {
      date: getOffsetDate(5),
      dayWaterMl: 1900,
      bedtimeWaterMl: 250,
      hadMorningCoffee: true,
      coffeeCups: 2,
      coffeeUnsweetened: true,
      sleepHours: 7.8,
      exerciseType: 'Running',
      exerciseMinutes: 32,
      notes: 'Consistent morning routine.',
      updatedAt: now,
    },
    {
      date: getOffsetDate(6),
      dayWaterMl: 1600,
      bedtimeWaterMl: 200,
      hadMorningCoffee: true,
      coffeeCups: 1,
      coffeeUnsweetened: true,
      sleepHours: 7.2,
      exerciseType: 'None',
      exerciseMinutes: 0,
      notes: 'Rest day with light household activity.',
      updatedAt: now,
    },
  ];
}

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: 'rem-water-morning',
    category: 'water',
    title: 'Morning hydration check-in',
    description: 'Prompt to record early daytime water intake.',
    time: '09:30',
    frequency: 'Daily',
    enabled: true,
  },
  {
    id: 'rem-water-afternoon',
    category: 'water',
    title: 'Mid-afternoon water break',
    description: 'Prompt to top up water before the late afternoon.',
    time: '15:00',
    frequency: 'Daily',
    enabled: true,
  },
  {
    id: 'rem-bedtime-water',
    category: 'bedtime',
    title: 'Pre-bedtime water & wind-down',
    description: 'Gentle reminder to record evening water intake before rest.',
    time: '21:30',
    frequency: 'Daily',
    enabled: true,
  },
  {
    id: 'rem-bedtime-sleep',
    category: 'bedtime',
    title: 'Bedtime preparation window',
    description: 'Start evening wind-down routine for consistent sleep duration.',
    time: '22:15',
    frequency: 'Weekdays',
    enabled: false,
  },
  {
    id: 'rem-track-coffee',
    category: 'tracking',
    title: 'Morning coffee & sleep log',
    description: 'Record overnight sleep hours and morning coffee preference.',
    time: '08:15',
    frequency: 'Daily',
    enabled: true,
  },
  {
    id: 'rem-track-evening',
    category: 'tracking',
    title: 'Daily habit summary check',
    description: 'Review and save exercise, hydration, and daily notes.',
    time: '20:30',
    frequency: 'Daily',
    enabled: true,
  },
];

export const DEFAULT_MONTHLY_ASSESSMENT_MESSAGE =
  "It's time for your monthly EatSHARP nutrition assessment. Take a few minutes to review your eating habits and track your progress.";

export function createDefaultMonthlyReminder(): MonthlyAssessmentReminder {
  return {
    enabled: true,
    time: '09:00',
    nextDate: addDaysToIsoDate(formatIsoDate(new Date()), 30),
    message: DEFAULT_MONTHLY_ASSESSMENT_MESSAGE,
    lastNotifiedDate: null,
  };
}
