import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Calendar,
  Coffee,
  Droplets,
  ExternalLink,
  Moon,
  Plus,
} from 'lucide-react';
import {
  AssessmentRecord,
  DailyEntry,
  MonthlyAssessmentReminder,
  NavSection,
  ResearchCacheEntry,
} from '../types';
import { DEFAULT_TARGETS } from '../data/demoData';
import {
  computeDayProgress,
  formatDisplayDate,
  formatShortWeekday,
  formatTime12h,
  getTodayIso,
} from '../data/storage';
import {
  formatAuthorsShort,
  formatPubDateWithLabel,
} from '../services/pubmed';

const DASHBOARD_HERO_IMAGE =
  '/src/assets/images/dashboard_wellness_morning_1797868389903.jpg';
const OFFICIAL_EATSHARP_URL = 'https://eatsharp.org/';

interface DashboardViewProps {
  entries: DailyEntry[];
  assessmentRecords: AssessmentRecord[];
  monthlyReminder: MonthlyAssessmentReminder;
  latestResearch: ResearchCacheEntry | null;
  onNavigate: (section: NavSection) => void;
  onViewAssessmentHistory: () => void;
  onQuickAddWater: (amountMl: number) => void;
  onQuickLogCoffee: (unsweetened: boolean) => void;
  onSelectDateForEdit: (date: string) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  entries,
  assessmentRecords,
  monthlyReminder,
  latestResearch,
  onNavigate,
  onViewAssessmentHistory,
  onQuickAddWater,
  onQuickLogCoffee,
  onSelectDateForEdit,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const todayIso = getTodayIso();
  const todayEntry = entries.find((entry) => entry.date === todayIso);
  const progress = computeDayProgress(todayEntry, DEFAULT_TARGETS);
  const latestAssessment = assessmentRecords[0] ?? null;
  const previewArticle = latestResearch?.articles[0] ?? null;

  const recentEntries = entries.slice(0, 7);

  const showTransientMessage = (message: string) => {
    setFeedbackMessage(message);
    window.setTimeout(() => {
      setFeedbackMessage((current) => (current === message ? null : current));
    }, 3200);
  };

  const handleAddWater = () => {
    onQuickAddWater(250);
    showTransientMessage('Added 250 mL to today’s daytime water intake.');
  };

  const handleToggleCoffee = () => {
    const nextUnsweetened = todayEntry?.hadMorningCoffee
      ? !(todayEntry.coffeeUnsweetened ?? true)
      : true;
    onQuickLogCoffee(nextUnsweetened);
    showTransientMessage(
      todayEntry?.hadMorningCoffee
        ? `Updated morning coffee preference to ${nextUnsweetened ? 'unsweetened' : 'sweetened'}.`
        : 'Logged 1 cup of unsweetened morning coffee for today.',
    );
  };

  const dayWaterMl = todayEntry?.dayWaterMl ?? 0;
  const bedtimeWaterMl = todayEntry?.bedtimeWaterMl ?? 0;
  const totalWaterMl = dayWaterMl + bedtimeWaterMl;
  const dayWaterPct = Math.min(
    100,
    Math.round((dayWaterMl / DEFAULT_TARGETS.dayWaterMl) * 100),
  );
  const sleepHours = todayEntry?.sleepHours ?? 0;
  const sleepPct = Math.min(
    100,
    Math.round((sleepHours / DEFAULT_TARGETS.sleepHours) * 100),
  );
  const exerciseMinutes = todayEntry?.exerciseMinutes ?? 0;
  const exercisePct = Math.min(
    100,
    Math.round((exerciseMinutes / DEFAULT_TARGETS.exerciseMinutes) * 100),
  );

  const maxWaterBar = Math.max(
    DEFAULT_TARGETS.dayWaterMl,
    ...recentEntries.map((e) => e.dayWaterMl),
  );

  return (
    <div className="space-y-8">
      {/* Inline Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-sage-50 border border-sage-100 text-sm text-sage-700 flex items-center justify-between gap-4"
        >
          <span>{feedbackMessage}</span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-xs font-medium text-sage-700 hover:underline whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Welcome & Today's Progress */}
      <section className="bg-health-surface border border-health-border rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-sage-700">
              {formatDisplayDate(todayIso)} · Local browser storage
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink [text-wrap:balance]">
              {getGreeting()}. Here is your daily health overview.
            </h1>
            <p className="mt-2.5 text-sm sm:text-[15px] text-health-muted leading-relaxed max-w-[56ch]">
              Monitor hydration, morning coffee preferences, sleep duration, daily activity, and your official EatSHARP assessment history.
            </p>
          </div>

          <div className="pt-4 border-t border-health-border space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-health-ink">
                  Today’s habit progress
                </p>
                <p className="text-xs text-health-subtle mt-0.5 tabular-nums">
                  {progress.completedCount} of {progress.totalCount} daily targets reached
                </p>
              </div>
              <span className="font-mono text-2xl font-medium tabular-nums text-health-ink">
                {progress.percent}%
              </span>
            </div>
            <div
              className="w-full h-2.5 bg-health-canvas rounded-full overflow-hidden border border-health-border/70"
              role="progressbar"
              aria-valuenow={progress.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Today's habit progress"
            >
              <div
                className="h-full bg-sage-600 rounded-full transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full bg-sage-50 border-t lg:border-t-0 lg:border-l border-health-border">
          {!heroImgFailed ? (
            <img
              src={DASHBOARD_HERO_IMAGE}
              alt="Sunlit morning glass carafe of water, plain cup of black coffee, and eucalyptus on a clean stone table"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-sage-50 via-health-canvas to-cerulean-50">
              <Droplets className="w-8 h-8 text-sage-600 mb-3" />
              <p className="text-sm font-medium text-health-ink">
                Calm daily tracking
              </p>
              <p className="text-xs text-health-subtle mt-1">
                Hydration, coffee, sleep, and movement
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Four Primary Daily Summary Cards */}
      <section aria-labelledby="summary-heading">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
          <h2
            id="summary-heading"
            className="font-display text-lg font-semibold text-health-ink"
          >
            Today’s summary
          </h2>
          <p className="text-xs text-health-subtle">
            Targets: {DEFAULT_TARGETS.dayWaterMl} mL day water · {DEFAULT_TARGETS.sleepHours} hr sleep · {DEFAULT_TARGETS.exerciseMinutes} min exercise
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Water Summary */}
          <article className="bg-health-surface border border-health-border rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-health-muted">
                  Water consumption
                </p>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-health-ink">
                  {totalWaterMl.toLocaleString()}
                  <span className="text-sm font-sans text-health-subtle ml-1">mL</span>
                </p>
              </div>
              <Droplets className="w-5 h-5 text-cerulean-500 shrink-0 mt-0.5" />
            </div>
            <div className="space-y-2">
              <div className="w-full h-1.5 bg-cerulean-50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cerulean-500 rounded-full transition-all duration-300"
                  style={{ width: `${dayWaterPct}%` }}
                />
              </div>
              <p className="text-xs text-health-subtle tabular-nums">
                Day {dayWaterMl.toLocaleString()} mL · Bedtime {bedtimeWaterMl.toLocaleString()} mL
              </p>
              <p className="text-xs font-medium text-cerulean-700">
                {progress.dayWaterDone ? 'Daytime goal met' : `${DEFAULT_TARGETS.dayWaterMl - dayWaterMl} mL remaining today`}
              </p>
            </div>
          </article>

          {/* Morning Coffee Summary */}
          <article className="bg-health-surface border border-health-border rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-health-muted">
                  Morning coffee
                </p>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-health-ink">
                  {todayEntry?.hadMorningCoffee ? todayEntry.coffeeCups : 0}
                  <span className="text-sm font-sans text-health-subtle ml-1">
                    {todayEntry?.coffeeCups === 1 ? 'cup' : 'cups'}
                  </span>
                </p>
              </div>
              <Coffee className="w-5 h-5 text-sage-600 shrink-0 mt-0.5" />
            </div>
            <div className="space-y-1.5 pt-1 border-t border-health-border/70">
              <p className="text-xs text-health-subtle">
                {!todayEntry
                  ? 'No entry logged yet today'
                  : todayEntry.hadMorningCoffee
                    ? todayEntry.coffeeUnsweetened
                      ? 'Logged as unsweetened'
                      : 'Logged as sweetened'
                    : 'No morning coffee today'}
              </p>
              <button
                type="button"
                onClick={() => onSelectDateForEdit(todayIso)}
                className="text-xs font-medium text-sage-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 rounded-sm"
              >
                Update preference
              </button>
            </div>
          </article>

          {/* Sleep Summary */}
          <article className="bg-health-surface border border-health-border rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-health-muted">
                  Sleep duration
                </p>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-health-ink">
                  {sleepHours.toFixed(1)}
                  <span className="text-sm font-sans text-health-subtle ml-1">hrs</span>
                </p>
              </div>
              <Moon className="w-5 h-5 text-cerulean-600 shrink-0 mt-0.5" />
            </div>
            <div className="space-y-2">
              <div className="w-full h-1.5 bg-cerulean-50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cerulean-600 rounded-full transition-all duration-300"
                  style={{ width: `${sleepPct}%` }}
                />
              </div>
              <p className="text-xs text-health-subtle tabular-nums">
                Target window: 7.0 – 9.0 hrs
              </p>
              <p className="text-xs font-medium text-health-muted">
                {sleepHours === 0
                  ? 'Not logged yet'
                  : sleepHours >= 7
                    ? 'Within target range'
                    : 'Below 7 hr target'}
              </p>
            </div>
          </article>

          {/* Exercise Summary */}
          <article className="bg-health-surface border border-health-border rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-health-muted">
                  Exercise activity
                </p>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-health-ink">
                  {exerciseMinutes}
                  <span className="text-sm font-sans text-health-subtle ml-1">min</span>
                </p>
              </div>
              <Activity className="w-5 h-5 text-sage-600 shrink-0 mt-0.5" />
            </div>
            <div className="space-y-2">
              <div className="w-full h-1.5 bg-sage-50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sage-600 rounded-full transition-all duration-300"
                  style={{ width: `${exercisePct}%` }}
                />
              </div>
              <p className="text-xs text-health-subtle truncate">
                {todayEntry ? todayEntry.exerciseType : 'No activity logged'}
              </p>
              <p className="text-xs font-medium text-sage-700">
                {progress.exerciseDone
                  ? 'Daily target met'
                  : `${Math.max(0, DEFAULT_TARGETS.exerciseMinutes - exerciseMinutes)} min to reach goal`}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Assessment & Verified Research Integration */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Official Assessment & Monthly Reminder */}
        <article className="lg:col-span-6 bg-health-surface border border-health-border rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-health-ink">
                  Nutrition Assessment & History
                </h2>
                <p className="text-xs text-health-subtle mt-1">
                  Manually recorded official EatSHARP results
                </p>
              </div>
              <Calendar className="w-5 h-5 text-sage-600 shrink-0 mt-0.5" />
            </div>

            {latestAssessment ? (
              <div className="pt-3 border-t border-health-border/70 flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-health-subtle">Latest SHARP score</p>
                  <p className="mt-1 font-mono text-3xl font-medium tabular-nums text-health-ink">
                    {latestAssessment.score}
                    <span className="text-sm font-sans font-normal text-health-subtle ml-1">
                      / 100
                    </span>
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-health-subtle">Recorded on</p>
                  <p className="mt-1 text-sm font-medium text-health-ink tabular-nums">
                    {formatDisplayDate(latestAssessment.date)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="pt-3 border-t border-health-border/70">
                <p className="text-sm text-health-muted">
                  No official EatSHARP assessment score recorded yet. Complete the assessment on eatsharp.org and save your result locally.
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-health-border/70 text-xs text-health-subtle flex flex-wrap items-center justify-between gap-2">
              <span>
                Next monthly reminder:{' '}
                <strong className="font-medium text-health-ink tabular-nums">
                  {monthlyReminder.enabled
                    ? `${formatDisplayDate(monthlyReminder.nextDate)} · ${formatTime12h(monthlyReminder.time)}`
                    : 'Paused'}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="font-medium text-sage-700 hover:underline whitespace-nowrap"
              >
                Manage reminder
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={OFFICIAL_EATSHARP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap shrink-0"
            >
              Take Official Assessment
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            <button
              type="button"
              onClick={onViewAssessmentHistory}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-health-border bg-health-surface text-sm font-medium text-health-ink hover:bg-health-canvas transition-colors whitespace-nowrap shrink-0"
            >
              View Assessment History
              <ArrowRight className="w-4 h-4 text-health-subtle shrink-0" />
            </button>
          </div>
        </article>

        {/* Latest Verified PubMed Research Preview */}
        <article className="lg:col-span-6 bg-health-surface border border-health-border rounded-xl p-6 flex flex-col justify-between gap-5">
          {previewArticle ? (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-health-subtle">
                  <span className="font-medium text-cerulean-700">
                    Latest PubMed research
                  </span>
                  <span className="text-health-border-strong" aria-hidden="true">·</span>
                  <span>{previewArticle.category}</span>
                  <span className="text-health-border-strong" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatPubDateWithLabel(previewArticle)}
                  </span>
                </div>

                <h2 className="font-display text-base font-semibold text-health-ink leading-snug line-clamp-2">
                  {previewArticle.title}
                </h2>

                <p className="text-xs text-health-muted">
                  <span className="font-medium text-health-ink">
                    {previewArticle.journal}
                  </span>
                  <span className="mx-1.5 text-health-border-strong" aria-hidden="true">·</span>
                  <span>{formatAuthorsShort(previewArticle.authors)}</span>
                  <span className="mx-1.5 text-health-border-strong" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    PMID {previewArticle.pmid}
                  </span>
                </p>

                <p className="text-sm text-health-muted leading-relaxed line-clamp-3 pt-2 border-t border-health-border/70">
                  {previewArticle.abstract
                    ? previewArticle.abstract
                    : 'Abstract unavailable'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('research')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-700 hover:underline whitespace-nowrap"
                >
                  Open Research Hub
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <a
                  href={previewArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cerulean-700 hover:underline whitespace-nowrap"
                >
                  View on PubMed
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col justify-between gap-5">
              <div>
                <h2 className="font-display text-base font-semibold text-health-ink">
                  Research Hub
                </h2>
                <p className="mt-2 text-sm text-health-muted leading-relaxed">
                  Verified PubMed articles have not been loaded in this browser yet. Open the Research Hub to retrieve recent studies directly from NCBI PubMed.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('research')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-health-border bg-health-surface text-sm font-medium text-health-ink hover:bg-health-canvas transition-colors whitespace-nowrap"
                >
                  Browse PubMed Research
                  <ArrowRight className="w-4 h-4 text-health-subtle shrink-0" />
                </button>
              </div>
            </div>
          )}
        </article>
      </section>

      {/* Quick Actions */}
      <section aria-labelledby="quick-actions-heading">
        <h2
          id="quick-actions-heading"
          className="font-display text-lg font-semibold text-health-ink mb-4"
        >
          Quick actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleAddWater}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cerulean-600 text-white text-sm font-medium hover:bg-cerulean-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-500 focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4 shrink-0" />
            Add Water (+250 mL)
          </button>
          <button
            type="button"
            onClick={handleToggleCoffee}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-health-surface border border-health-border text-health-ink text-sm font-medium hover:bg-sage-50 hover:border-sage-100 hover:text-sage-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
          >
            <Coffee className="w-4 h-4 shrink-0" />
            {todayEntry?.hadMorningCoffee
              ? 'Switch Coffee Sweetener'
              : 'Log Unsweetened Coffee'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-health-surface border border-health-border text-health-ink text-sm font-medium hover:bg-health-canvas transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
          >
            Open Daily Tracker
            <ArrowRight className="w-4 h-4 shrink-0 text-health-subtle" />
          </button>
        </div>
      </section>

      {/* Recent 7-Day Activity & Hydration Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-health-surface border border-health-border rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-health-ink">
              Daytime water trend
            </h2>
            <p className="text-xs text-health-subtle mt-1">
              Recent saved entries against the 2,000 mL reference line
            </p>
          </div>

          {recentEntries.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-health-muted">No entries recorded yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('tracker')}
                className="mt-3 text-xs font-medium text-sage-700 hover:underline"
              >
                Log your first entry
              </button>
            </div>
          ) : (
            <div className="mt-6 pt-4">
              <div className="relative h-44 flex items-end justify-between gap-2.5 border-b border-health-border pb-2">
                <div
                  className="absolute inset-x-0 border-t border-dashed border-cerulean-500/45 pointer-events-none"
                  style={{
                    bottom: `calc(${(DEFAULT_TARGETS.dayWaterMl / maxWaterBar) * 100}% + 8px)`,
                  }}
                >
                  <span className="absolute right-0 -top-4 text-[10px] font-mono text-cerulean-700 tabular-nums">
                    2,000 mL
                  </span>
                </div>

                {[...recentEntries].reverse().map((entry) => {
                  const pct = Math.max(
                    6,
                    Math.round((entry.dayWaterMl / maxWaterBar) * 100),
                  );
                  const isToday = entry.date === todayIso;
                  return (
                    <button
                      key={entry.date}
                      type="button"
                      onClick={() => onSelectDateForEdit(entry.date)}
                      title={`${formatDisplayDate(entry.date)}: ${entry.dayWaterMl} mL`}
                      className="flex-1 h-full flex flex-col items-center justify-end gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-500 rounded-sm"
                    >
                      <div className="w-full flex items-end justify-center h-full">
                        <div
                          className={`w-full max-w-[28px] rounded-t-md transition-colors ${
                            isToday
                              ? 'bg-cerulean-600'
                              : entry.dayWaterMl >= DEFAULT_TARGETS.dayWaterMl
                                ? 'bg-sage-500/80 group-hover:bg-sage-600'
                                : 'bg-cerulean-100 group-hover:bg-cerulean-500/60'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isToday
                            ? 'font-medium text-health-ink'
                            : 'text-health-subtle'
                        }`}
                      >
                        {formatShortWeekday(entry.date)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-health-surface border border-health-border rounded-xl p-6 overflow-hidden">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-health-ink">
                Recent entries
              </h2>
              <p className="text-xs text-health-subtle mt-1">
                Select any row to edit in Daily Tracker
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="text-xs font-medium text-sage-700 hover:underline whitespace-nowrap shrink-0"
            >
              View all
            </button>
          </div>

          {recentEntries.length === 0 ? (
            <div className="py-12 text-center border-t border-health-border">
              <p className="text-sm text-health-muted">
                Your saved daily logs will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-left border-collapse min-w-[520px]">
                <thead>
                  <tr className="border-b border-health-border text-[12px] font-medium text-health-subtle">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 px-3 text-right">Water (day)</th>
                    <th className="py-2.5 px-3">Coffee</th>
                    <th className="py-2.5 px-3 text-right">Sleep</th>
                    <th className="py-2.5 pl-3 text-right">Exercise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-health-border/70 text-sm">
                  {recentEntries.slice(0, 5).map((entry) => (
                    <tr
                      key={entry.date}
                      onClick={() => onSelectDateForEdit(entry.date)}
                      className="cursor-pointer hover:bg-health-canvas/80 transition-colors"
                    >
                      <td className="py-3 pr-4 font-medium text-health-ink whitespace-nowrap">
                        {entry.date === todayIso
                          ? 'Today'
                          : formatDisplayDate(entry.date)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[13px] tabular-nums text-health-ink">
                        {entry.dayWaterMl.toLocaleString()} mL
                      </td>
                      <td className="py-3 px-3 text-[13px] text-health-muted whitespace-nowrap">
                        {entry.hadMorningCoffee
                          ? `${entry.coffeeCups} cup${entry.coffeeCups === 1 ? '' : 's'} · ${entry.coffeeUnsweetened ? 'Unsweetened' : 'Sweetened'}`
                          : 'None'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[13px] tabular-nums text-health-ink">
                        {entry.sleepHours.toFixed(1)} hr
                      </td>
                      <td className="py-3 pl-3 text-right font-mono text-[13px] tabular-nums text-health-ink">
                        {entry.exerciseMinutes} min
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
