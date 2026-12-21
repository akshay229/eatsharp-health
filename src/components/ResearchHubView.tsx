import React, { useMemo, useState } from 'react';
import { Info, Search, X } from 'lucide-react';
import { RESEARCH_PLACEHOLDERS } from '../data/demoData';
import { ResearchCardPlaceholder, ResearchTopic } from '../types';

const TOPICS: ResearchTopic[] = [
  'All',
  'Hydration',
  'Caffeine',
  'Sleep',
  'Activity',
  'Nutrition',
];

export const ResearchHubView: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<ResearchTopic>('All');
  const [query, setQuery] = useState('');
  const [activeCard, setActiveCard] = useState<ResearchCardPlaceholder | null>(
    null,
  );

  const filteredCards = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return RESEARCH_PLACEHOLDERS.filter((card) => {
      const matchesTopic =
        selectedTopic === 'All' || card.topic === selectedTopic;
      if (!matchesTopic) return false;
      if (!trimmed) return true;
      return (
        card.studyTitle.toLowerCase().includes(trimmed) ||
        card.topic.toLowerCase().includes(trimmed) ||
        card.findings.toLowerCase().includes(trimmed) ||
        card.limitations.toLowerCase().includes(trimmed) ||
        card.source.toLowerCase().includes(trimmed)
      );
    });
  }, [selectedTopic, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink">
          Research hub
        </h1>
        <p className="mt-1.5 text-sm text-health-muted max-w-[65ch]">
          Browse the planned structure for Eatsharp Health research summaries. Every entry below is a placeholder marked as demonstration data.
        </p>
      </div>

      {/* Prominent Demonstration Data Disclaimer */}
      <div className="bg-cerulean-50/80 border border-cerulean-100 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-cerulean-600 shrink-0 mt-0.5" />
        <div className="text-sm leading-relaxed">
          <p className="font-semibold text-cerulean-700">
            Demonstration data only
          </p>
          <p className="text-health-muted mt-0.5">
            The cards below do not contain verified scientific studies, real publication dates, or clinical references. They show placeholder fields for future editorially reviewed research.
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-health-surface border border-health-border rounded-lg"
          role="tablist"
          aria-label="Filter research topics"
        >
          {TOPICS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTopic(topic)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sage-600 text-white'
                    : 'text-health-muted hover:text-health-ink hover:bg-health-canvas'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-health-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search placeholder cards..."
            aria-label="Search research placeholders"
            className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {filteredCards.length === 0 ? (
        <div className="bg-health-surface border border-health-border rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-health-ink">
            No placeholder cards match your filter
          </p>
          <p className="text-xs text-health-subtle mt-1.5">
            Try clearing your search term or selecting All topics.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic('All');
              setQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-lg border border-health-border text-xs font-medium text-health-ink hover:bg-health-canvas"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCards.map((card) => (
            <article
              key={card.id}
              onClick={() => setActiveCard(card)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveCard(card);
                }
              }}
              className="bg-health-surface border border-health-border rounded-xl p-6 flex flex-col gap-4 hover:border-health-border-strong transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-cerulean-700">
                  DEMONSTRATION DATA
                </span>
                <span className="text-health-border-strong" aria-hidden="true">·</span>
                <span className="text-health-muted">{card.topic}</span>
                <span className="text-health-border-strong" aria-hidden="true">·</span>
                <span className="font-mono text-health-subtle">
                  {card.publicationDate}
                </span>
              </div>

              <h2 className="font-display text-base font-semibold text-health-ink leading-snug">
                {card.studyTitle}
              </h2>

              <dl className="space-y-3 text-sm pt-2 border-t border-health-border/70">
                <div>
                  <dt className="text-xs font-medium text-health-subtle">
                    Findings (placeholder)
                  </dt>
                  <dd className="text-health-muted mt-0.5 leading-relaxed">
                    {card.findings}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-health-subtle">
                    Limitations (placeholder)
                  </dt>
                  <dd className="text-health-muted mt-0.5 leading-relaxed">
                    {card.limitations}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-health-subtle">
                    Source (placeholder)
                  </dt>
                  <dd className="text-health-subtle mt-0.5 italic">
                    {card.source}
                  </dd>
                </div>
              </dl>

              <div className="mt-auto pt-2 text-xs font-medium text-sage-700">
                Inspect placeholder template
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal for Placeholder Record */}
      {activeCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-health-ink/35 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="research-modal-title"
          onClick={() => setActiveCard(null)}
        >
          <div
            className="w-full max-w-xl bg-health-surface border border-health-border rounded-xl p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs">
                <span className="font-semibold text-cerulean-700">
                  DEMONSTRATION DATA
                </span>
                <span className="mx-2 text-health-border-strong" aria-hidden="true">·</span>
                <span className="text-health-muted">{activeCard.topic}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Close placeholder details"
                className="p-1.5 rounded-lg text-health-subtle hover:text-health-ink hover:bg-health-canvas shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2
              id="research-modal-title"
              className="font-display text-xl font-semibold text-health-ink leading-snug"
            >
              {activeCard.studyTitle}
            </h2>

            <dl className="space-y-4 text-sm border-t border-health-border pt-4">
              <div>
                <dt className="text-xs font-medium text-health-subtle">
                  Publication date
                </dt>
                <dd className="mt-1 font-mono text-health-ink">
                  {activeCard.publicationDate}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-health-subtle">
                  Findings
                </dt>
                <dd className="mt-1 text-health-muted leading-relaxed">
                  {activeCard.findings}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-health-subtle">
                  Limitations
                </dt>
                <dd className="mt-1 text-health-muted leading-relaxed">
                  {activeCard.limitations}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-health-subtle">
                  Source
                </dt>
                <dd className="mt-1 text-health-subtle italic">
                  {activeCard.source}
                </dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-health-border flex justify-end">
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                className="px-4 py-2 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
