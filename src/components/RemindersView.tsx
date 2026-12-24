import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  Droplets,
  Info,
  Moon,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AssessmentRecord,
  MonthlyAssessmentReminder,
  ReminderCategory,
  ReminderFrequency,
  ReminderItem,
} from '../types';
import {
  addDaysToIsoDate,
  DEFAULT_MONTHLY_ASSESSMENT_MESSAGE,
} from '../data/demoData';
import {
  formatDisplayDate,
  formatTime12h,
  getTodayIso,
} from '../data/storage';

const CATEGORY_META: Record<
  ReminderCategory,
  {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    accentClass: string;
  }
> = {
  water: {
    label: 'Water reminders',
    description: 'Daytime hydration check-ins and scheduled water breaks.',
    icon: Droplets,
    accentClass: 'text-cerulean-600',
  },
  bedtime: {
    label: 'Bedtime reminders',
    description: 'Pre-bedtime water and evening wind-down schedule.',
    icon: Moon,
    accentClass: 'text-cerulean-700',
  },
  tracking: {
    label: 'Daily tracking reminders',
    description: 'Prompts to record coffee, sleep duration, and daily habits.',
    icon: Bell,
    accentClass: 'text-sage-600',
  },
};

const FREQUENCIES: ReminderFrequency[] = ['Daily', 'Weekdays', 'Weekends'];

interface RemindersViewProps {
  reminders: ReminderItem[];
  onUpdateReminders: (next: ReminderItem[]) => void;
  monthlyReminder: MonthlyAssessmentReminder;
  onUpdateMonthlyReminder: (next: MonthlyAssessmentReminder) => void;
  latestAssessment: AssessmentRecord | null;
}

function getNotificationSupport(): 'supported' | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return 'supported';
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  reminders,
  onUpdateReminders,
  monthlyReminder,
  onUpdateMonthlyReminder,
  latestAssessment,
}) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [notifError, setNotifError] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationSupport() === 'supported'
      ? Notification.permission
      : 'unsupported',
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCategory, setNewCategory] = useState<ReminderCategory>('water');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTime, setNewTime] = useState('12:00');
  const [newFrequency, setNewFrequency] = useState<ReminderFrequency>('Daily');
  const [formError, setFormError] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setNotifError(null);
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((cur) => (cur === msg ? null : cur));
    }, 4000);
  };

  const handleToggle = (id: string) => {
    const next = reminders.map((item) =>
      item.id === id ? { ...item, enabled: !item.enabled } : item,
    );
    onUpdateReminders(next);
    flashStatus('Reminder schedule updated locally.');
  };

  const handleTimeChange = (id: string, time: string) => {
    if (!time) return;
    const next = reminders.map((item) =>
      item.id === id ? { ...item, time } : item,
    );
    onUpdateReminders(next);
    flashStatus(`Updated reminder time to ${formatTime12h(time)}.`);
  };

  const handleFrequencyChange = (id: string, frequency: ReminderFrequency) => {
    const next = reminders.map((item) =>
      item.id === id ? { ...item, frequency } : item,
    );
    onUpdateReminders(next);
    flashStatus(`Updated frequency to ${frequency}.`);
  };

  const handleDelete = (id: string) => {
    onUpdateReminders(reminders.filter((item) => item.id !== id));
    flashStatus('Removed reminder from your local schedule.');
  };

  const handleAddSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) {
      setFormError('Please enter a short label for this reminder.');
      return;
    }

    const created: ReminderItem = {
      id: `rem-custom-${Date.now()}`,
      category: newCategory,
      title: trimmedTitle,
      description:
        newDescription.trim() ||
        'Custom reminder preference saved locally in this browser.',
      time: newTime,
      frequency: newFrequency,
      enabled: true,
    };

    onUpdateReminders([...reminders, created]);
    setNewTitle('');
    setNewDescription('');
    setNewTime('12:00');
    setNewFrequency('Daily');
    setFormError(null);
    setShowAddForm(false);
    flashStatus(`Added "${created.title}" for ${formatTime12h(created.time)}.`);
  };

  const handleScheduleFromLatest = () => {
    const baseDate = latestAssessment?.date ?? getTodayIso();
    const scheduled = addDaysToIsoDate(baseDate, 30);
    onUpdateMonthlyReminder({
      ...monthlyReminder,
      enabled: true,
      nextDate: scheduled,
      lastNotifiedDate: null,
    });
    flashStatus(
      latestAssessment
        ? `Scheduled monthly reminder for ${formatDisplayDate(scheduled)} (30 days after your latest assessment).`
        : `No saved assessment found yet — scheduled 30 days from today (${formatDisplayDate(scheduled)}).`,
    );
  };

  const handleRequestNotificationPermission = async () => {
    setNotifError(null);
    if (getNotificationSupport() === 'unsupported') {
      setPermission('unsupported');
      setNotifError('Browser notifications are not supported in this browser.');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        flashStatus('Browser notifications enabled for this device while the app is open.');
      } else if (result === 'denied') {
        setNotifError(
          'Notification permission was blocked. You can change this in your browser site settings.',
        );
      }
    } catch {
      setNotifError('Could not request notification permission in this browser context.');
    }
  };

  const handleSendTestNotification = () => {
    setNotifError(null);
    if (getNotificationSupport() === 'unsupported' || Notification.permission !== 'granted') {
      setNotifError('Please enable browser notification permission first.');
      return;
    }
    try {
      new Notification('EatSHARP Monthly Nutrition Assessment', {
        body: monthlyReminder.message || DEFAULT_MONTHLY_ASSESSMENT_MESSAGE,
      });
      flashStatus('Sent a test browser notification.');
    } catch {
      setNotifError('Unable to display notification in this browser tab.');
    }
  };

  const enabledCount =
    reminders.filter((r) => r.enabled).length + (monthlyReminder.enabled ? 1 : 0);
  const totalCount = reminders.length + 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink">
            Reminders
          </h1>
          <p className="mt-1.5 text-sm text-health-muted max-w-[60ch]">
            Configure schedules for your monthly nutrition assessment, water, bedtime, and daily tracking habits.{' '}
            <span className="font-mono text-xs text-health-subtle tabular-nums">
              {enabledCount} of {totalCount} active
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 shrink-0" />
          Add Reminder
        </button>
      </div>

      {/* Transient Feedback */}
      {statusMessage && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-sage-50 border border-sage-100 text-sm text-sage-700 flex items-center justify-between gap-4"
        >
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            {statusMessage}
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs font-medium hover:underline whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {notifError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
        >
          {notifError}
        </div>
      )}

      {/* Monthly Nutrition Assessment Reminder */}
      <section className="bg-health-surface border border-health-border rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-health-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 mt-0.5 shrink-0 text-sage-600" />
            <div>
              <h2 className="font-display text-base font-semibold text-health-ink">
                Monthly Nutrition Assessment
              </h2>
              <p className="text-xs text-health-subtle mt-0.5">
                Schedule a 30-day follow-up reminder for your official EatSHARP assessment.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-health-muted">
              {monthlyReminder.enabled ? 'Enabled' : 'Disabled'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={monthlyReminder.enabled}
              aria-label={`${monthlyReminder.enabled ? 'Disable' : 'Enable'} Monthly Nutrition Assessment reminder`}
              onClick={() => {
                onUpdateMonthlyReminder({
                  ...monthlyReminder,
                  enabled: !monthlyReminder.enabled,
                });
                flashStatus(
                  `Monthly assessment reminder ${!monthlyReminder.enabled ? 'enabled' : 'disabled'}.`,
                );
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 ${
                monthlyReminder.enabled ? 'bg-sage-600' : 'bg-health-border-strong'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  monthlyReminder.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label
                htmlFor="monthly-next-date"
                className="text-xs font-medium text-health-muted block"
              >
                Next scheduled assessment date
              </label>
              <input
                id="monthly-next-date"
                type="date"
                value={monthlyReminder.nextDate}
                onChange={(e) => {
                  if (!e.target.value) return;
                  onUpdateMonthlyReminder({
                    ...monthlyReminder,
                    nextDate: e.target.value,
                    lastNotifiedDate: null,
                  });
                  flashStatus(
                    `Rescheduled monthly assessment reminder to ${formatDisplayDate(e.target.value)}.`,
                  );
                }}
                className="w-full px-3 py-2 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
              <p className="text-[11px] text-health-subtle">
                Currently set for {formatDisplayDate(monthlyReminder.nextDate)}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="monthly-time"
                className="text-xs font-medium text-health-muted block"
              >
                Preferred reminder time
              </label>
              <input
                id="monthly-time"
                type="time"
                value={monthlyReminder.time}
                onChange={(e) => {
                  if (!e.target.value) return;
                  onUpdateMonthlyReminder({
                    ...monthlyReminder,
                    time: e.target.value,
                    lastNotifiedDate: null,
                  });
                  flashStatus(
                    `Updated monthly reminder time to ${formatTime12h(e.target.value)}.`,
                  );
                }}
                className="w-full px-3 py-2 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <div className="flex flex-col justify-end gap-1.5">
              <button
                type="button"
                onClick={handleScheduleFromLatest}
                className="w-full px-3.5 py-2 rounded-lg border border-health-border bg-health-surface text-xs font-medium text-health-ink hover:bg-sage-50 hover:border-sage-100 hover:text-sage-700 transition-colors"
              >
                Schedule 30 days after latest assessment
              </button>
              <p className="text-[11px] text-health-subtle">
                {latestAssessment
                  ? `Latest saved: ${formatDisplayDate(latestAssessment.date)}`
                  : 'No saved assessment yet (uses today + 30 days)'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="monthly-message"
              className="text-xs font-medium text-health-muted block"
            >
              Reminder message
            </label>
            <textarea
              id="monthly-message"
              rows={2}
              value={monthlyReminder.message}
              onChange={(e) =>
                onUpdateMonthlyReminder({
                  ...monthlyReminder,
                  message: e.target.value,
                })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
            />
          </div>

          {/* Browser Notification Permission Control */}
          <div className="pt-4 border-t border-health-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-health-muted space-y-1 max-w-[58ch]">
              <p className="font-medium text-health-ink">
                Browser notifications:{' '}
                <span className="font-mono font-normal text-health-subtle">
                  {permission === 'granted'
                    ? 'Permission granted'
                    : permission === 'denied'
                      ? 'Blocked in browser settings'
                      : permission === 'unsupported'
                        ? 'Not supported'
                        : 'Not enabled'}
                </span>
              </p>
              <p>
                Notifications can trigger while this app is open in a supported browser tab with permission granted. Reliable background delivery when the app is closed requires push notification server infrastructure, which is not included in this zero-budget version.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {permission === 'default' && (
                <button
                  type="button"
                  onClick={handleRequestNotificationPermission}
                  className="px-3.5 py-2 rounded-lg bg-cerulean-600 text-white text-xs font-medium hover:bg-cerulean-700 transition-colors whitespace-nowrap"
                >
                  Enable Browser Notifications
                </button>
              )}
              {permission === 'granted' && (
                <button
                  type="button"
                  onClick={handleSendTestNotification}
                  className="px-3.5 py-2 rounded-lg border border-health-border bg-health-surface text-xs font-medium text-health-ink hover:bg-health-canvas transition-colors whitespace-nowrap"
                >
                  Send Test Notification
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Existing Reminder Categories Limitation Note */}
      <div className="bg-cerulean-50/75 border border-cerulean-100 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-cerulean-600 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-health-muted leading-relaxed">
          All reminder preferences are stored locally in this browser. Daily water, bedtime, and tracking schedules below are managed as local preferences and do not send alerts while the browser or app is closed.
        </p>
      </div>

      {/* Add Reminder Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-health-surface border border-health-border rounded-xl p-6 space-y-5"
        >
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-health-border">
            <h2 className="font-display text-base font-semibold text-health-ink">
              New habit reminder
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormError(null);
              }}
              className="text-xs font-medium text-health-subtle hover:text-health-ink"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="new-rem-category"
                className="text-xs font-medium text-health-muted block"
              >
                Category
              </label>
              <select
                id="new-rem-category"
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as ReminderCategory)
                }
                className="w-full px-3 py-2 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              >
                <option value="water">Water reminder</option>
                <option value="bedtime">Bedtime reminder</option>
                <option value="tracking">Daily tracking reminder</option>
              </select>
            </div>

            <div className="space-y-1.5 lg:col-span-2">
              <label
                htmlFor="new-rem-title"
                className="text-xs font-medium text-health-muted block"
              >
                Label
              </label>
              <input
                id="new-rem-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Lunchtime glass of water"
                className="w-full px-3 py-2 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="new-rem-time"
                className="text-xs font-medium text-health-muted block"
              >
                Time
              </label>
              <input
                id="new-rem-time"
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5 md:col-span-2">
              <label
                htmlFor="new-rem-desc"
                className="text-xs font-medium text-health-muted block"
              >
                Short note (optional)
              </label>
              <input
                id="new-rem-desc"
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Brief cue for what to log or do"
                className="w-full px-3 py-2 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="new-rem-freq"
                className="text-xs font-medium text-health-muted block"
              >
                Frequency
              </label>
              <select
                id="new-rem-freq"
                value={newFrequency}
                onChange={(e) =>
                  setNewFrequency(e.target.value as ReminderFrequency)
                }
                className="w-full px-3 py-2 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              >
                {FREQUENCIES.map((freq) => (
                  <option key={freq} value={freq}>
                    {freq}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors"
            >
              Save reminder
            </button>
          </div>
        </form>
      )}

      {/* Existing Habit Reminder Groups */}
      <div className="space-y-6">
        {(['water', 'bedtime', 'tracking'] as ReminderCategory[]).map(
          (category) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;
            const items = reminders.filter((r) => r.category === category);

            return (
              <section
                key={category}
                className="bg-health-surface border border-health-border rounded-xl overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-health-border flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${meta.accentClass}`} />
                    <div>
                      <h2 className="font-display text-base font-semibold text-health-ink">
                        {meta.label}
                      </h2>
                      <p className="text-xs text-health-subtle mt-0.5">
                        {meta.description}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-health-subtle whitespace-nowrap">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="px-6 py-6 text-sm text-health-subtle">
                    No {meta.label.toLowerCase()} set yet.
                  </div>
                ) : (
                  <ul className="divide-y divide-health-border/70">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-medium ${
                              item.enabled
                                ? 'text-health-ink'
                                : 'text-health-subtle'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="text-xs text-health-subtle mt-0.5">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <label className="sr-only" htmlFor={`time-${item.id}`}>
                            Time for {item.title}
                          </label>
                          <input
                            id={`time-${item.id}`}
                            type="time"
                            value={item.time}
                            onChange={(e) =>
                              handleTimeChange(item.id, e.target.value)
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-xs text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
                          />

                          <label className="sr-only" htmlFor={`freq-${item.id}`}>
                            Frequency for {item.title}
                          </label>
                          <select
                            id={`freq-${item.id}`}
                            value={item.frequency}
                            onChange={(e) =>
                              handleFrequencyChange(
                                item.id,
                                e.target.value as ReminderFrequency,
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-health-border bg-health-surface text-xs text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
                          >
                            {FREQUENCIES.map((freq) => (
                              <option key={freq} value={freq}>
                                {freq}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.enabled}
                            aria-label={`${item.enabled ? 'Disable' : 'Enable'} ${item.title}`}
                            onClick={() => handleToggle(item.id)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2 ${
                              item.enabled ? 'bg-sage-600' : 'bg-health-border-strong'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                item.enabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            aria-label={`Remove ${item.title}`}
                            className="p-1.5 rounded-md text-health-subtle hover:text-red-700 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          },
        )}
      </div>
    </div>
  );
};
