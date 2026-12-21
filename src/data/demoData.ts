import {
  DailyEntry,
  HabitTargets,
  ReminderItem,
  ResearchCardPlaceholder,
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

// Strictly non-fabricated placeholder records clearly flagged as demonstration data.
export const RESEARCH_PLACEHOLDERS: ResearchCardPlaceholder[] = [
  {
    id: 'demo-res-01',
    topic: 'Hydration',
    studyTitle: '[Placeholder Title] Daytime Fluid Intake Distribution Record',
    publicationDate: 'Placeholder date (e.g., YYYY-MM)',
    findings:
      'Reserved placeholder for verified summary findings on hydration habits once reviewed literature is approved for inclusion.',
    limitations:
      'Placeholder for study design constraints, sample size boundaries, and generalizability notes.',
    source: 'Source citation pending editorial verification',
    isDemonstration: true,
  },
  {
    id: 'demo-res-02',
    topic: 'Caffeine',
    studyTitle: '[Placeholder Title] Morning Coffee Habits & Timing Overview',
    publicationDate: 'Placeholder date (e.g., YYYY-MM)',
    findings:
      'Reserved placeholder for peer-reviewed findings examining unsweetened vs. sweetened beverage habits and morning timing.',
    limitations:
      'Placeholder for confounding factors, self-reported intake caveats, and population scope.',
    source: 'Source citation pending editorial verification',
    isDemonstration: true,
  },
  {
    id: 'demo-res-03',
    topic: 'Sleep',
    studyTitle: '[Placeholder Title] Regular Sleep Duration & Daily Energy Context',
    publicationDate: 'Placeholder date (e.g., YYYY-MM)',
    findings:
      'Reserved placeholder for verified summaries describing relationships between routine sleep duration and self-reported wellbeing.',
    limitations:
      'Placeholder for measurement method limits, follow-up window notes, and study exclusions.',
    source: 'Source citation pending editorial verification',
    isDemonstration: true,
  },
  {
    id: 'demo-res-04',
    topic: 'Activity',
    studyTitle: '[Placeholder Title] Moderate Daily Movement & Consistency Summary',
    publicationDate: 'Placeholder date (e.g., YYYY-MM)',
    findings:
      'Reserved placeholder for vetted findings on regular low-to-moderate exercise habits such as walking, cycling, and strength sessions.',
    limitations:
      'Placeholder for intensity tracking differences, adherence gaps, and observational limits.',
    source: 'Source citation pending editorial verification',
    isDemonstration: true,
  },
  {
    id: 'demo-res-05',
    topic: 'Nutrition',
    studyTitle: '[Placeholder Title] Structured Nutrition Assessment Methodology Slot',
    publicationDate: 'Placeholder date (e.g., YYYY-MM)',
    findings:
      'Reserved placeholder for approved evidence summaries aligned with Eatsharp Health’s future authorized questionnaire.',
    limitations:
      'Placeholder for dietary recall limitations, regional food context, and validation boundaries.',
    source: 'Source citation pending editorial verification',
    isDemonstration: true,
  },
  {
    id: 'demo-res-06',
    topic: 'Hydration',
    studyTitle: '[Placeholder Title] Evening Fluid Intake & Rest Comfort Note',
    publicationDate: 'Placeholder date (e.g., YYYY-MM)',
    findings:
      'Reserved placeholder for verified literature reviewing modest pre-bedtime water habits and sleep continuity.',
    limitations:
      'Placeholder for individual variability, age differences, and baseline fluid status notes.',
    source: 'Source citation pending editorial verification',
    isDemonstration: true,
  },
];

export const ASSESSMENT_DOMAINS = [
  {
    number: '01',
    title: 'Hydration Patterns',
    description:
      'Planned section covering daytime water rhythm, evening hydration habits, and daily cues.',
  },
  {
    number: '02',
    title: 'Morning Beverage Habits',
    description:
      'Planned section capturing coffee or tea frequency, sweetener choices, and timing context.',
  },
  {
    number: '03',
    title: 'Sleep & Daily Rhythm',
    description:
      'Planned section exploring typical sleep duration and evening wind-down consistency.',
  },
  {
    number: '04',
    title: 'Movement & Meal Context',
    description:
      'Planned section reviewing routine physical activity and broad eating schedule habits.',
  },
];
