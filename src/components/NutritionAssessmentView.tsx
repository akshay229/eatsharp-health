import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  ExternalLink,
  Info,
  Trash2,
} from 'lucide-react';
import { AssessmentRecord } from '../types';
import {
  formatDisplayDate,
  formatShortDate,
  getTodayIso,
} from '../data/storage';

const ASSESSMENT_IMAGE =
  '/src/assets/images/assessment_nutrition_table_1797868389729.jpg';
const OFFICIAL_EATSHARP_URL = 'https://eatsharp.org/';

interface NutritionAssessmentViewProps {
  records: AssessmentRecord[];
  onSaveRecord: (record: AssessmentRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export const NutritionAssessmentView: React.FC<NutritionAssessmentViewProps> = ({
  records,
  onSaveRecord,
  onDeleteRecord,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState<string>(() => getTodayIso());
  const [scoreInput, setScoreInput] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const latestRecord = records[0] ?? null;

  // Chart data ordered chronologically oldest -> newest
  const chartPoints = useMemo(() => {
    const ordered = [...records].sort((a, b) => {
      const dateDiff = a.date.localeCompare(b.date);
      if (dateDiff !== 0) return dateDiff;
      return a.createdAt.localeCompare(b.createdAt);
    });
    return ordered;
  }, [records]);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((cur) => (cur === msg ? null : cur));
    }, 4000);
  };

  const resetForm = () => {
    setEditingId(null);
    setDate(getTodayIso());
    setScoreInput('');
    setNotes('');
    setFormError(null);
  };

  const handleEdit = (record: AssessmentRecord) => {
    setEditingId(record.id);
    setDate(record.date);
    setScoreInput(String(record.score));
    setNotes(record.notes);
    setFormError(null);
    const el = document.getElementById('assessment-history-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!date) {
      setFormError('Please select an assessment date.');
      return;
    }

    const parsedScore = Number(scoreInput);
    if (
      scoreInput.trim() === '' ||
      Number.isNaN(parsedScore) ||
      parsedScore < 0 ||
      parsedScore > 100
    ) {
      setFormError('Please enter a SHARP score between 0 and 100.');
      return;
    }

    const roundedScore = Number(parsedScore.toFixed(1));
    const now = new Date().toISOString();

    if (editingId) {
      const existing = records.find((r) => r.id === editingId);
      const updated: AssessmentRecord = {
        id: editingId,
        date,
        score: roundedScore,
        notes: notes.trim(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      onSaveRecord(updated);
      showFeedback(`Updated assessment record for ${formatDisplayDate(date)}.`);
    } else {
      const created: AssessmentRecord = {
        id: `assess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date,
        score: roundedScore,
        notes: notes.trim(),
        createdAt: now,
        updatedAt: now,
      };
      onSaveRecord(created);
      showFeedback(`Saved assessment record for ${formatDisplayDate(date)}.`);
    }

    resetForm();
  };

  // SVG chart dimensions
  const chartW = 640;
  const chartH = 220;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 38;
  const innerW = chartW - padLeft - padRight;
  const innerH = chartH - padTop - padBottom;

  const getX = (index: number, total: number) => {
    if (total <= 1) return padLeft + innerW / 2;
    return padLeft + (index / (total - 1)) * innerW;
  };

  const getY = (score: number) => {
    const clamped = Math.max(0, Math.min(100, score));
    return padTop + innerH - (clamped / 100) * innerH;
  };

  const linePath = chartPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i, chartPoints.length)} ${getY(pt.score)}`)
    .join(' ');

  return (
    <div className="space-y-8">
      {/* Official Assessment Landing Page */}
      <section className="bg-health-surface border border-health-border rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-sage-700">
              EatSHARP Health · Official external assessment
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink [text-wrap:balance]">
              Nutrition Assessment
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-health-muted leading-relaxed max-w-[54ch]">
              Complete your official EatSHARP nutrition assessment to better understand your eating habits.
            </p>
            <p className="mt-3 text-sm text-health-subtle leading-relaxed max-w-[54ch]">
              The official assessment and score calculation are completed directly on the EatSHARP website. After finishing, return here to record your SHARP score in your local assessment history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={OFFICIAL_EATSHARP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
            >
              Take Official EatSHARP Assessment
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('assessment-history');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2.5 rounded-lg border border-health-border bg-health-surface text-sm font-medium text-health-ink hover:bg-health-canvas transition-colors whitespace-nowrap shrink-0"
            >
              Go to My Assessment History
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-health-canvas border-t lg:border-t-0 lg:border-l border-health-border">
          {!imgFailed ? (
            <img
              src={ASSESSMENT_IMAGE}
              alt="Bowl of oats with fresh berries, glass of water, herbs, sliced pear, and slate blue linen napkin on a crisp white table"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-sage-50 via-health-canvas to-cerulean-50">
              <p className="text-sm font-medium text-health-ink">
                Official EatSHARP Assessment
              </p>
              <p className="text-xs text-health-subtle mt-1">
                Opens eatsharp.org in a new tab
              </p>
            </div>
          )}
        </div>
      </section>

      {/* My Assessment History Section */}
      <section id="assessment-history" className="space-y-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-health-ink">
              My Assessment History
            </h2>
            <p className="mt-1 text-sm text-health-muted">
              Manually record your official EatSHARP SHARP scores (0–100) to track results over time.
            </p>
          </div>

          {latestRecord && (
            <div className="bg-health-surface border border-health-border rounded-lg px-4 py-2.5 shrink-0">
              <p className="text-[11px] font-medium text-health-subtle">
                Latest recorded score
              </p>
              <p className="mt-0.5 flex items-baseline gap-2.5">
                <span className="font-mono text-xl font-medium tabular-nums text-health-ink">
                  {latestRecord.score}
                  <span className="text-xs text-health-subtle font-sans ml-0.5">
                    / 100
                  </span>
                </span>
                <span className="text-xs text-health-subtle tabular-nums">
                  {formatShortDate(latestRecord.date)}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Browser Storage Disclosure */}
        <div className="bg-cerulean-50/70 border border-cerulean-100 rounded-xl p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-cerulean-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-health-muted leading-relaxed">
            Records are stored locally on this browser and are not automatically synchronized across devices. Scores are saved exactly as you enter them—no calculation or clinical interpretation is performed by this app.
          </p>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className="px-4 py-3 rounded-lg bg-sage-50 border border-sage-100 text-sm text-sage-700 flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              {feedback}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-medium hover:underline whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Record Entry Form + Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Manual Entry Form */}
          <form
            id="assessment-history-form"
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-health-surface border border-health-border rounded-xl p-6 space-y-4"
          >
            <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-health-border">
              <h3 className="font-display text-base font-semibold text-health-ink">
                {editingId ? 'Edit assessment record' : 'Record assessment result'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-health-subtle hover:text-health-ink"
                >
                  Cancel edit
                </button>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="px-3 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
              >
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="assessment-date"
                className="text-sm font-medium text-health-ink block"
              >
                Assessment date
              </label>
              <input
                id="assessment-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-sm text-health-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="assessment-score"
                className="text-sm font-medium text-health-ink block"
              >
                SHARP score (0–100)
              </label>
              <input
                id="assessment-score"
                type="number"
                required
                min={0}
                max={100}
                step={0.1}
                placeholder="Enter official score"
                value={scoreInput}
                onChange={(e) => setScoreInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface font-mono tabular-nums text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="assessment-notes"
                className="text-sm font-medium text-health-ink block"
              >
                Personal notes (optional)
              </label>
              <textarea
                id="assessment-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any context you want to remember from this assessment..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <button
              type="submit"
              className="w-full px-5 py-2.5 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
            >
              {editingId ? 'Update Record' : 'Save Assessment Record'}
            </button>
          </form>

          {/* Simple Score History Chart */}
          <div className="lg:col-span-7 bg-health-surface border border-health-border rounded-xl p-6">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-base font-semibold text-health-ink">
                  Score history chart
                </h3>
                <p className="text-xs text-health-subtle mt-0.5 tabular-nums">
                  {chartPoints.length}{' '}
                  {chartPoints.length === 1 ? 'recorded entry' : 'recorded entries'} · Scale 0–100
                </p>
              </div>
            </div>

            {chartPoints.length === 0 ? (
              <div className="h-[220px] flex flex-col items-center justify-center text-center px-4 border border-dashed border-health-border rounded-lg bg-health-canvas/50">
                <p className="text-sm font-medium text-health-ink">
                  No assessment scores recorded yet
                </p>
                <p className="text-xs text-health-subtle mt-1.5 max-w-sm">
                  Complete the official assessment on eatsharp.org, then enter your date and SHARP score here to plot your history.
                </p>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto min-w-[360px]"
                  role="img"
                  aria-label="Chart showing recorded SHARP scores over time"
                >
                  {/* Y axis grid lines */}
                  {[0, 25, 50, 75, 100].map((tick) => {
                    const y = getY(tick);
                    return (
                      <g key={tick}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={chartW - padRight}
                          y2={y}
                          stroke="#E3E8EC"
                          strokeDasharray={tick === 0 ? undefined : '3 3'}
                          strokeWidth="1"
                        />
                        <text
                          x={padLeft - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#6E7F89] text-[11px]"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  {/* Connecting line */}
                  {chartPoints.length > 1 && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#1D6E51"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data points & labels */}
                  {chartPoints.map((pt, index) => {
                    const x = getX(index, chartPoints.length);
                    const y = getY(pt.score);
                    const showLabel =
                      chartPoints.length <= 8 ||
                      index === 0 ||
                      index === chartPoints.length - 1 ||
                      index % Math.ceil(chartPoints.length / 6) === 0;
                    return (
                      <g key={pt.id}>
                        <circle
                          cx={x}
                          cy={y}
                          r="5"
                          fill="#FFFFFF"
                          stroke="#1D6E51"
                          strokeWidth="2.5"
                        >
                          <title>{`${formatDisplayDate(pt.date)}: ${pt.score} / 100`}</title>
                        </circle>
                        <text
                          x={x}
                          y={y - 10}
                          textAnchor="middle"
                          className="fill-[#122129] text-[11px] font-medium"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {pt.score}
                        </text>
                        {showLabel && (
                          <text
                            x={x}
                            y={chartH - 12}
                            textAnchor="middle"
                            className="fill-[#6E7F89] text-[11px]"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            {formatShortDate(pt.date)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* Recorded Entries Table / List (Newest to Oldest) */}
        <div className="bg-health-surface border border-health-border rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h3 className="font-display text-base font-semibold text-health-ink">
              Saved records
            </h3>
            <span className="text-xs text-health-subtle">
              Sorted newest to oldest
            </span>
          </div>

          {records.length === 0 ? (
            <div className="py-10 text-center border-t border-health-border">
              <p className="text-sm font-medium text-health-ink">
                Your assessment history is empty
              </p>
              <p className="text-xs text-health-subtle mt-1.5 max-w-md mx-auto">
                Use the form above after completing your official assessment at eatsharp.org to keep a personal log of your dates, scores, and notes.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b border-health-border text-xs font-medium text-health-subtle">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 px-3 text-right">SHARP score</th>
                    <th className="py-2.5 px-4">Personal notes</th>
                    <th className="py-2.5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-health-border/70 text-sm">
                  {records.map((record) => {
                    const isDeleting = confirmDeleteId === record.id;
                    return (
                      <tr
                        key={record.id}
                        className="hover:bg-health-canvas/60 transition-colors"
                      >
                        <td className="py-3.5 pr-4 font-medium text-health-ink whitespace-nowrap tabular-nums">
                          {formatDisplayDate(record.date)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-[14px] font-medium tabular-nums text-health-ink whitespace-nowrap">
                          {record.score}
                          <span className="text-xs font-sans font-normal text-health-subtle ml-1">
                            / 100
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-sm text-health-muted max-w-[360px]">
                          {record.notes ? (
                            <span className="line-clamp-2">{record.notes}</span>
                          ) : (
                            <span className="text-health-subtle">—</span>
                          )}
                        </td>
                        <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                          {isDeleting ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteRecord(record.id);
                                  if (editingId === record.id) resetForm();
                                  setConfirmDeleteId(null);
                                  showFeedback('Deleted assessment record.');
                                }}
                                className="text-xs font-medium text-red-700 hover:underline"
                              >
                                Confirm delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-xs text-health-subtle hover:text-health-ink"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleEdit(record)}
                                aria-label={`Edit assessment from ${record.date}`}
                                className="p-2 rounded-md text-health-subtle hover:text-sage-700 hover:bg-sage-50 transition-colors"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(record.id)}
                                aria-label={`Delete assessment from ${record.date}`}
                                className="p-2 rounded-md text-health-subtle hover:text-red-700 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
