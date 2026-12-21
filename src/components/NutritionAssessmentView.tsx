import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ClipboardList } from 'lucide-react';
import { AssessmentDraft, NavSection } from '../types';
import { ASSESSMENT_DOMAINS } from '../data/demoData';

const ASSESSMENT_IMAGE =
  '/src/assets/images/assessment_nutrition_table_1797868389729.jpg';

const FOCUS_OPTIONS = [
  'Daytime hydration rhythm',
  'Morning coffee & sweetener habits',
  'Consistent sleep duration',
  'Daily movement routine',
  'Meal timing awareness',
];

interface NutritionAssessmentViewProps {
  draft: AssessmentDraft;
  onSaveDraft: (draft: AssessmentDraft) => void;
  onNavigate: (section: NavSection) => void;
}

export const NutritionAssessmentView: React.FC<NutritionAssessmentViewProps> = ({
  draft,
  onSaveDraft,
  onNavigate,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [startedView, setStartedView] = useState(false);
  const [selectedAreas, setSelectedAreas] = useState<string[]>(draft.focusAreas);
  const [note, setNote] = useState(draft.personalNote);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const handleStart = () => {
    const nextDraft: AssessmentDraft = {
      ...draft,
      startedAt: draft.startedAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSaveDraft(nextDraft);
    setStartedView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area],
    );
  };

  const handleSavePrep = (event: React.FormEvent) => {
    event.preventDefault();
    const updated: AssessmentDraft = {
      startedAt: draft.startedAt ?? new Date().toISOString(),
      focusAreas: selectedAreas,
      personalNote: note.trim(),
      updatedAt: new Date().toISOString(),
    };
    onSaveDraft(updated);
    setSavedMessage('Pre-assessment notes saved locally in this browser.');
    window.setTimeout(() => {
      setSavedMessage((cur) =>
        cur === 'Pre-assessment notes saved locally in this browser.' ? null : cur,
      );
    }, 4000);
  };

  if (startedView) {
    return (
      <div className="space-y-8 max-w-3xl">
        <button
          type="button"
          onClick={() => setStartedView(false)}
          className="inline-flex items-center gap-2 text-sm font-medium text-health-muted hover:text-health-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Assessment Overview
        </button>

        <section className="bg-health-surface border border-health-border rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-cerulean-700">
              Prototype placeholder · Authorized questionnaire pending
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink">
              Nutrition assessment workspace
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-health-muted leading-relaxed">
              Eatsharp Health’s authorized nutrition questionnaire and scoring workflow will appear in this space in a future release. To maintain integrity, this prototype intentionally does not reproduce any third-party questionnaire or generate simulated nutrition scores.
            </p>
          </div>

          {savedMessage && (
            <div
              role="status"
              className="px-4 py-3 rounded-lg bg-sage-50 border border-sage-100 text-sm text-sage-700 flex items-center gap-2"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{savedMessage}</span>
            </div>
          )}

          <form onSubmit={handleSavePrep} className="pt-6 border-t border-health-border space-y-6">
            <div>
              <h2 className="font-display text-base font-semibold text-health-ink">
                Optional: note your focus areas
              </h2>
              <p className="text-xs text-health-subtle mt-1">
                Select any everyday habits you would like to keep in mind when the full questionnaire becomes available. Stored locally only.
              </p>

              <div className="mt-4 space-y-2.5">
                {FOCUS_OPTIONS.map((area) => {
                  const checked = selectedAreas.includes(area);
                  return (
                    <label
                      key={area}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-sage-50/70 border-sage-500/40 text-health-ink'
                          : 'bg-health-surface border-health-border text-health-muted hover:bg-health-canvas'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArea(area)}
                        className="w-4 h-4 rounded accent-sage-600 focus-visible:ring-2 focus-visible:ring-sage-500"
                      />
                      <span className="text-sm font-medium">{area}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="assessment-note"
                className="text-sm font-medium text-health-ink block"
              >
                Personal context note (optional)
              </label>
              <textarea
                id="assessment-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write any questions or routine notes for future review..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('tracker')}
                className="inline-flex items-center gap-2 text-sm font-medium text-cerulean-700 hover:underline"
              >
                Continue logging in Daily Tracker
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap"
              >
                Save local notes
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Landing Hero Split */}
      <section className="bg-health-surface border border-health-border rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-sage-700">
              Eatsharp Health · Future questionnaire slot
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink [text-wrap:balance]">
              Nutrition assessment
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-health-muted leading-relaxed max-w-[54ch]">
              This section is reserved for Eatsharp Health’s authorized nutrition questionnaire. No third-party questionnaires, proprietary questions, or external scoring systems are included in this prototype.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
              >
                Start Assessment
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tracker')}
                className="px-4 py-2.5 rounded-lg border border-health-border bg-health-surface text-sm font-medium text-health-ink hover:bg-health-canvas transition-colors whitespace-nowrap shrink-0"
              >
                Go to Daily Tracker
              </button>
            </div>
            {draft.updatedAt && (
              <p className="text-xs text-health-subtle">
                Local preparation saved · {draft.focusAreas.length} focus{' '}
                {draft.focusAreas.length === 1 ? 'area' : 'areas'} noted
              </p>
            )}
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
              <ClipboardList className="w-8 h-8 text-sage-600 mb-3" />
              <p className="text-sm font-medium text-health-ink">
                Nutrition assessment
              </p>
              <p className="text-xs text-health-subtle mt-1">
                Authorized questionnaire coming soon
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Planned Assessment Domains Outline */}
      <section aria-labelledby="domains-heading" className="space-y-4">
        <div>
          <h2
            id="domains-heading"
            className="font-display text-lg font-semibold text-health-ink"
          >
            Planned assessment structure
          </h2>
          <p className="text-xs text-health-subtle mt-1">
            Structural outline only — final questions and evaluation criteria will be added once authorized.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ASSESSMENT_DOMAINS.map((domain) => (
            <div
              key={domain.number}
              className="bg-health-surface border border-health-border rounded-xl p-6 space-y-2"
            >
              <h3 className="font-display text-base font-semibold text-health-ink">
                <span className="font-mono text-sm font-medium text-sage-700 mr-2 tabular-nums">
                  {domain.number}.
                </span>
                {domain.title}
              </h3>
              <p className="text-sm text-health-muted leading-relaxed">
                {domain.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Transparency Note */}
      <section className="bg-cerulean-50/70 border border-cerulean-100 rounded-xl p-5 sm:p-6">
        <p className="text-sm font-medium text-cerulean-700">
          Assessment notice
        </p>
        <p className="mt-1.5 text-sm text-health-muted leading-relaxed max-w-[75ch]">
          This initial version provides the landing experience and local pre-assessment note storage only. No diagnostic claims, clinical scoring, or third-party survey items are included.
        </p>
      </section>
    </div>
  );
};
