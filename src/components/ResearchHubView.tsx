import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Info,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  PubMedArticle,
  ResearchCacheEntry,
  ResearchTopic,
} from '../types';
import {
  fetchPubMedResearch,
  formatAuthorsShort,
  formatPubDateWithLabel,
} from '../services/pubmed';
import { formatDateTimeLabel } from '../data/storage';

const TOPICS: ResearchTopic[] = [
  'All',
  'Nutrition',
  'Hydration',
  'Caffeine',
  'Sleep',
  'Physical Activity',
];

interface ResearchHubViewProps {
  onResearchLoaded?: (entry: ResearchCacheEntry) => void;
}

export const ResearchHubView: React.FC<ResearchHubViewProps> = ({
  onResearchLoaded,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<ResearchTopic>('All');
  const [keywordInput, setKeywordInput] = useState('');
  const [activeKeyword, setActiveKeyword] = useState('');
  const [articles, setArticles] = useState<PubMedArticle[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [dateRangeLabel, setDateRangeLabel] = useState<string>(
    'Published within the last 12 months',
  );
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeArticle, setActiveArticle] = useState<PubMedArticle | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadResearch = useCallback(
    async (
      topic: ResearchTopic,
      keyword: string,
      forceRefresh = false,
    ) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const result = await fetchPubMedResearch(topic, keyword, {
          forceRefresh,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setArticles(result.entry.articles);
        setFetchedAt(result.entry.fetchedAt);
        setDateRangeLabel(result.entry.dateRangeLabel);
        setFromCache(result.fromCache);
        if (onResearchLoaded && result.entry.articles.length > 0 && keyword.trim() === '') {
          onResearchLoaded(result.entry);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to retrieve studies from PubMed right now.';
        setError(message);
        setArticles([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [onResearchLoaded],
  );

  useEffect(() => {
    void loadResearch(selectedTopic, activeKeyword, false);
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [selectedTopic, activeKeyword, loadResearch]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setActiveKeyword(keywordInput.trim());
  };

  const handleClearSearch = () => {
    setKeywordInput('');
    setActiveKeyword('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-health-ink">
            Research hub
          </h1>
          <p className="mt-1.5 text-sm text-health-muted max-w-[65ch]">
            Recent peer-reviewed studies retrieved from the public NCBI PubMed database across nutrition, hydration, caffeine, sleep, and physical activity.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void loadResearch(selectedTopic, activeKeyword, true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-health-border bg-health-surface text-xs font-medium text-health-ink hover:bg-health-canvas disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh from PubMed
        </button>
      </div>

      {/* Required Educational Disclaimer */}
      <div className="bg-cerulean-50/80 border border-cerulean-100 rounded-xl p-4 sm:p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-cerulean-600 shrink-0 mt-0.5" />
        <p className="text-sm text-health-muted leading-relaxed">
          Research articles are provided for educational purposes and should not be interpreted as personalized medical advice.
        </p>
      </div>

      {/* Category Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-health-surface border border-health-border rounded-lg"
          role="tablist"
          aria-label="Filter research categories"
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

        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 w-full lg:w-auto shrink-0"
        >
          <div className="relative flex-1 lg:w-64">
            <Search className="w-4 h-4 text-health-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Search PubMed keywords..."
              aria-label="Search PubMed keywords"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-health-border bg-health-surface text-sm text-health-ink placeholder:text-health-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-sage-600 text-white text-sm font-medium hover:bg-sage-700 transition-colors whitespace-nowrap shrink-0"
          >
            Search
          </button>
          {activeKeyword && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="px-3 py-2 rounded-lg border border-health-border bg-health-surface text-xs font-medium text-health-muted hover:text-health-ink whitespace-nowrap shrink-0"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Update Metadata Bar */}
      {fetchedAt && !loading && !error && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-health-subtle">
          <p>
            <span>Source: NCBI PubMed E-utilities</span>
            <span className="mx-2 text-health-border-strong" aria-hidden="true">·</span>
            <span>{dateRangeLabel}</span>
            {activeKeyword && (
              <>
                <span className="mx-2 text-health-border-strong" aria-hidden="true">·</span>
                <span>Keyword: “{activeKeyword}”</span>
              </>
            )}
          </p>
          <p className="font-mono tabular-nums">
            Last updated: {formatDateTimeLabel(fetchedAt)}
            {fromCache ? ' (cached 24h)' : ''}
          </p>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
          aria-busy="true"
          aria-label="Loading studies from PubMed"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-health-surface border border-health-border rounded-xl p-6 space-y-4 animate-pulse"
            >
              <div className="h-3 w-44 bg-health-canvas rounded" />
              <div className="space-y-2">
                <div className="h-5 w-full bg-health-canvas rounded" />
                <div className="h-5 w-3/4 bg-health-canvas rounded" />
              </div>
              <div className="h-3 w-2/3 bg-health-canvas rounded" />
              <div className="space-y-2 pt-3 border-t border-health-border/70">
                <div className="h-3 w-full bg-health-canvas rounded" />
                <div className="h-3 w-11/12 bg-health-canvas rounded" />
                <div className="h-3 w-4/5 bg-health-canvas rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State with Retry */}
      {!loading && error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-900">
                Unable to load research from PubMed
              </p>
              <p className="text-sm text-red-800/90 mt-1">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadResearch(selectedTopic, activeKeyword, true)}
            className="px-4 py-2 rounded-lg bg-red-700 text-white text-xs font-medium hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && articles.length === 0 && (
        <div className="bg-health-surface border border-health-border rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-health-ink">
            No matching PubMed studies found
          </p>
          <p className="text-xs text-health-subtle mt-1.5 max-w-md mx-auto">
            Try a broader keyword, switch to another category, or refresh your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic('All');
              setKeywordInput('');
              setActiveKeyword('');
            }}
            className="mt-4 px-4 py-2 rounded-lg border border-health-border text-xs font-medium text-health-ink hover:bg-health-canvas"
          >
            Reset search
          </button>
        </div>
      )}

      {/* Verified PubMed Articles Grid */}
      {!loading && !error && articles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {articles.map((article) => (
            <article
              key={article.pmid}
              className="bg-health-surface border border-health-border rounded-xl p-6 flex flex-col gap-3.5 hover:border-health-border-strong transition-colors"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-health-subtle">
                <span className="font-medium text-sage-700">
                  {article.category}
                </span>
                <span className="text-health-border-strong" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatPubDateWithLabel(article)}
                </span>
                <span className="text-health-border-strong" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">PMID {article.pmid}</span>
              </div>

              <h2 className="font-display text-base font-semibold text-health-ink leading-snug">
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="text-left hover:text-sage-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 rounded-sm"
                >
                  {article.title}
                </button>
              </h2>

              <p className="text-xs text-health-muted leading-relaxed">
                <span className="font-medium text-health-ink">
                  {article.journal}
                </span>
                <span className="mx-1.5 text-health-border-strong" aria-hidden="true">·</span>
                <span>{formatAuthorsShort(article.authors)}</span>
              </p>

              <p className="text-sm text-health-muted leading-relaxed pt-3 border-t border-health-border/70 line-clamp-4">
                {article.abstract ? article.abstract : 'Abstract unavailable'}
              </p>

              <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="text-xs font-medium text-sage-700 hover:underline whitespace-nowrap"
                >
                  Read abstract
                </button>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cerulean-700 hover:underline whitespace-nowrap"
                >
                  View on PubMed
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Abstract Detail Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-health-ink/35 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pubmed-modal-title"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-2xl bg-health-surface border border-health-border rounded-xl p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-health-subtle">
                <span className="font-medium text-sage-700">
                  {activeArticle.category}
                </span>
                <span className="text-health-border-strong" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatPubDateWithLabel(activeArticle)}
                </span>
                <span className="text-health-border-strong" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  PMID {activeArticle.pmid}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article details"
                className="p-1.5 rounded-lg text-health-subtle hover:text-health-ink hover:bg-health-canvas shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2
              id="pubmed-modal-title"
              className="font-display text-xl font-semibold text-health-ink leading-snug"
            >
              {activeArticle.title}
            </h2>

            <dl className="space-y-3 text-sm border-t border-health-border pt-4">
              <div>
                <dt className="text-xs font-medium text-health-subtle">Journal</dt>
                <dd className="mt-0.5 text-health-ink">{activeArticle.journal}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-health-subtle">Authors</dt>
                <dd className="mt-0.5 text-health-muted leading-relaxed">
                  {activeArticle.authors.length > 0
                    ? activeArticle.authors.join(', ')
                    : 'Authors unavailable'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-health-subtle">Abstract</dt>
                <dd className="mt-1.5 text-health-muted leading-relaxed whitespace-pre-line">
                  {activeArticle.abstract
                    ? activeArticle.abstract
                    : 'Abstract unavailable'}
                </dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-health-border flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-health-subtle">
                Educational use only · Source: NCBI PubMed
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="px-4 py-2 rounded-lg border border-health-border text-sm font-medium text-health-ink hover:bg-health-canvas"
                >
                  Close
                </button>
                <a
                  href={activeArticle.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cerulean-600 text-white text-sm font-medium hover:bg-cerulean-700 transition-colors whitespace-nowrap"
                >
                  Open on PubMed
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
