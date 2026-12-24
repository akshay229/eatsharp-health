import {
  PubDateSource,
  PubMedArticle,
  ResearchCacheEntry,
  ResearchCategory,
  ResearchTopic,
} from '../types';
import { formatIsoDate as toIsoDate } from '../data/demoData';
import {
  getCachedResearch,
  getTodayIso,
  isCacheFresh,
  saveCachedResearch,
} from '../data/storage';

const EUTILS_BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const TOOL_PARAM = 'tool=eatsharp_health_web';
const MIN_REQUEST_GAP_MS = 400; // Respect NCBI 3 req/sec limit without API key
const MIN_PREFERRED_RESULTS = 3;

const COMMON_EXCLUSIONS =
  'NOT ("animals"[MeSH Terms] NOT "humans"[MeSH Terms]) ' +
  'NOT (veterinary[Title/Abstract] OR canine[Title/Abstract] OR feline[Title/Abstract] ' +
  'OR mice[Title] OR rats[Title] OR rodent[Title] ' +
  'OR "platelet-rich plasma"[Title] OR "PRP"[Title] OR "urinary incontinence"[Title] ' +
  'OR arthroplasty[Title] OR surgical[Title] OR surgery[Title] OR postoperative[Title] ' +
  'OR chemotherapy[Title] OR carcinoma[Title] OR cancer[Title] OR tumor[Title] OR neoplasm[Title] ' +
  'OR preterm[Title] OR infant[Title] OR infants[Title] OR neonate[Title] OR neonates[Title] ' +
  'OR colostrum[Title] OR pediatric[Title] OR children[Title] OR adolescent[Title] OR adolescents[Title] ' +
  'OR pregnancy[Title] OR gestational[Title] OR perinatal[Title] OR hemodialysis[Title] ' +
  'OR "spinal fusion"[Title] OR "critical illness"[Title] OR "critically ill"[Title] ' +
  'OR "ICU"[Title] OR sepsis[Title] OR ketone[Title] OR "virtual reality"[Title])';

const HIGH_EVIDENCE_FILTER =
  '("systematic review"[Publication Type] OR "meta-analysis"[Publication Type] OR "randomized controlled trial"[Publication Type])';

export const CATEGORY_QUERY_MAP: Record<ResearchCategory, string> = {
  Nutrition:
    '("healthy diet"[Title] OR "dietary pattern"[Title] OR "dietary patterns"[Title] ' +
    'OR "diet quality"[Title] OR "balanced diet"[Title] OR "fruit and vegetable"[Title] ' +
    'OR "whole grain"[Title] OR "whole grains"[Title] OR "dietary fiber"[Title] ' +
    'OR "protein intake"[Title] OR "mediterranean diet"[Title]) AND "humans"[MeSH Terms]',
  Hydration:
    '("drinking water"[Title] OR "water intake"[Title] OR "fluid intake"[Title] ' +
    'OR "hydration"[Title] OR "hydration status"[Title]) AND "humans"[MeSH Terms]',
  Caffeine:
    '("caffeine"[Title] OR "coffee"[Title] OR "tea consumption"[Title]) AND "humans"[MeSH Terms]',
  Sleep:
    '("sleep duration"[Title] OR "sleep quality"[Title] OR "sleep hygiene"[Title] ' +
    'OR "circadian rhythm"[Title] OR "circadian rhythms"[Title] OR "sleep habits"[Title]) ' +
    'AND "humans"[MeSH Terms]',
  'Physical Activity':
    '("physical activity"[Title] OR "walking"[Title] OR "aerobic exercise"[Title] ' +
    'OR "resistance training"[Title] OR "sedentary behavior"[Title] OR "physical fitness"[Title]) ' +
    'AND "humans"[MeSH Terms]',
};

const ALL_CATEGORIES: ResearchCategory[] = [
  'Nutrition',
  'Hydration',
  'Caffeine',
  'Sleep',
  'Physical Activity',
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function buildCacheKey(topic: ResearchTopic, keyword: string): string {
  const clean = keyword.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${topic}::${clean}`;
}

function parseMonthIndex(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (/^\d{1,2}$/.test(trimmed)) {
    const num = Number(trimmed);
    if (num >= 1 && num <= 12) return num - 1;
    return null;
  }
  return MONTH_MAP[trimmed] ?? MONTH_MAP[trimmed.slice(0, 3)] ?? null;
}

function buildDateResult(
  yearRaw: string | undefined | null,
  monthRaw: string | undefined | null,
  dayRaw: string | undefined | null,
  source: Exclude<PubDateSource, 'unavailable'>,
): {
  pubDate: string;
  pubDateLabel: string;
  pubDateSource: PubDateSource;
  pubDateIso: string | null;
} | null {
  if (!yearRaw || !/^\d{4}$/.test(yearRaw.trim())) return null;
  const year = Number(yearRaw.trim());
  const monthIdx = parseMonthIndex(monthRaw);
  const dayNum =
    dayRaw && /^\d{1,2}$/.test(dayRaw.trim()) ? Number(dayRaw.trim()) : null;

  const validDay =
    dayNum !== null && dayNum >= 1 && dayNum <= 31 ? dayNum : null;

  const label =
    source === 'electronic' ? 'Published online' : 'Journal publication date';

  if (monthIdx !== null && validDay !== null) {
    const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(validDay).padStart(2, '0')}`;
    const display = `${MONTH_NAMES[monthIdx]} ${validDay}, ${year}`;
    return {
      pubDate: display,
      pubDateLabel: label,
      pubDateSource: source,
      pubDateIso: iso,
    };
  }

  if (monthIdx !== null) {
    const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-01`;
    const display = `${MONTH_NAMES[monthIdx]} ${year}`;
    return {
      pubDate: display,
      pubDateLabel: label,
      pubDateSource: source,
      pubDateIso: iso,
    };
  }

  return {
    pubDate: String(year),
    pubDateLabel: label,
    pubDateSource: source,
    pubDateIso: `${year}-01-01`,
  };
}

function parseMedlineDate(medlineDate: string): {
  pubDate: string;
  pubDateLabel: string;
  pubDateSource: PubDateSource;
  pubDateIso: string | null;
} {
  const clean = medlineDate.trim();
  const yearMatch = clean.match(/\b(19|20)\d{2}\b/);
  const monthMatch = clean.match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\b/i,
  );
  let iso: string | null = null;
  if (yearMatch) {
    const y = yearMatch[0];
    const mIdx = monthMatch ? parseMonthIndex(monthMatch[0]) : null;
    iso = mIdx !== null ? `${y}-${String(mIdx + 1).padStart(2, '0')}-01` : `${y}-01-01`;
  }
  return {
    pubDate: clean,
    pubDateLabel: 'Journal publication date',
    pubDateSource: 'journal',
    pubDateIso: iso,
  };
}

function extractBestPublicationDate(pubmedArticleEl: Element): {
  pubDate: string;
  pubDateLabel: string | null;
  pubDateSource: PubDateSource;
  pubDateIso: string | null;
} {
  const articleEl = pubmedArticleEl.querySelector('MedlineCitation > Article');

  // 1. Prefer ArticleDate[DateType="Electronic"]
  const electronicArticleDate = articleEl?.querySelector(
    'ArticleDate[DateType="Electronic"]',
  );
  if (electronicArticleDate) {
    const parsed = buildDateResult(
      electronicArticleDate.querySelector('Year')?.textContent,
      electronicArticleDate.querySelector('Month')?.textContent,
      electronicArticleDate.querySelector('Day')?.textContent,
      'electronic',
    );
    if (parsed) return parsed;
  }

  // 2. Fallback to PubMedData History PubMedPubDate[PubStatus="epublish"]
  const epubHistoryDate = pubmedArticleEl.querySelector(
    'PubmedData > History > PubMedPubDate[PubStatus="epublish"]',
  );
  if (epubHistoryDate) {
    const parsed = buildDateResult(
      epubHistoryDate.querySelector('Year')?.textContent,
      epubHistoryDate.querySelector('Month')?.textContent,
      epubHistoryDate.querySelector('Day')?.textContent,
      'electronic',
    );
    if (parsed) return parsed;
  }

  // 3. Fallback to Journal > JournalIssue > PubDate
  const journalPubDate = articleEl?.querySelector(
    'Journal > JournalIssue > PubDate',
  );
  if (journalPubDate) {
    const parsed = buildDateResult(
      journalPubDate.querySelector('Year')?.textContent,
      journalPubDate.querySelector('Month')?.textContent,
      journalPubDate.querySelector('Day')?.textContent,
      'journal',
    );
    if (parsed) return parsed;

    const medlineDate = journalPubDate
      .querySelector('MedlineDate')
      ?.textContent?.trim();
    if (medlineDate) return parseMedlineDate(medlineDate);
  }

  // 4. Never invent a missing date
  return {
    pubDate: 'Publication date unavailable',
    pubDateLabel: null,
    pubDateSource: 'unavailable',
    pubDateIso: null,
  };
}

function classifyArticle(
  title: string,
  abstractText: string | null,
  fallback: ResearchCategory,
): ResearchCategory {
  const haystack = `${title} ${abstractText ?? ''}`.toLowerCase();
  if (/\b(caffeine|coffee|espresso|tea consumption)\b/.test(haystack)) {
    return 'Caffeine';
  }
  if (/\b(hydration|water intake|fluid intake|drinking water|dehydration)\b/.test(haystack)) {
    return 'Hydration';
  }
  if (/\b(sleep duration|sleep quality|sleep hygiene|circadian|bedtime|insomnia)\b/.test(haystack)) {
    return 'Sleep';
  }
  if (/\b(physical activity|aerobic|resistance training|walking|sedentary|exercise)\b/.test(haystack)) {
    return 'Physical Activity';
  }
  if (/\b(nutrition|dietary|diet quality|balanced diet|whole grain|fiber|protein intake|fruit|vegetable)\b/.test(haystack)) {
    return 'Nutrition';
  }
  return fallback;
}

function extractAbstract(articleEl: Element): string | null {
  const abstractNodes = Array.from(
    articleEl.querySelectorAll('Abstract > AbstractText'),
  );
  if (abstractNodes.length === 0) return null;

  const sections = abstractNodes
    .map((node) => {
      const text = node.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      if (!text) return '';
      const label = node.getAttribute('Label')?.trim();
      return label ? `${label}: ${text}` : text;
    })
    .filter(Boolean);

  if (sections.length === 0) return null;
  return sections.join('\n\n');
}

function extractAuthors(articleEl: Element): string[] {
  const authorNodes = Array.from(articleEl.querySelectorAll('AuthorList > Author'));
  const names: string[] = [];

  for (const node of authorNodes) {
    const collective = node.querySelector('CollectiveName')?.textContent?.trim();
    if (collective) {
      names.push(collective);
      continue;
    }
    const lastName = node.querySelector('LastName')?.textContent?.trim() ?? '';
    const foreName = node.querySelector('ForeName')?.textContent?.trim() ?? '';
    const initials = node.querySelector('Initials')?.textContent?.trim() ?? '';
    const full = [foreName || initials, lastName].filter(Boolean).join(' ').trim();
    if (full) names.push(full);
  }

  return names;
}

export function parsePubMedXml(
  xmlText: string,
  requestedTopic: ResearchTopic,
  todayIso: string = getTodayIso(),
): PubMedArticle[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('Unable to read response from PubMed.');
  }

  const fallbackCategory: ResearchCategory =
    requestedTopic === 'All' ? 'Nutrition' : requestedTopic;

  const nodes = Array.from(doc.querySelectorAll('PubmedArticle'));
  const articles: PubMedArticle[] = [];

  for (const node of nodes) {
    const pmid = node
      .querySelector('MedlineCitation > PMID')
      ?.textContent?.trim();
    if (!pmid) continue;

    const articleEl = node.querySelector('MedlineCitation > Article');
    if (!articleEl) continue;

    const dateInfo = extractBestPublicationDate(node);

    // Exclude articles whose electronic publication date is in the future
    if (
      dateInfo.pubDateSource === 'electronic' &&
      dateInfo.pubDateIso &&
      dateInfo.pubDateIso > todayIso
    ) {
      continue;
    }

    const title =
      articleEl
        .querySelector('ArticleTitle')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim() || 'Untitled PubMed record';

    const journal =
      articleEl.querySelector('Journal > Title')?.textContent?.trim() ||
      articleEl
        .querySelector('MedlineCitation > MedlineJournalInfo > MedlineTA')
        ?.textContent?.trim() ||
      'Journal unavailable';

    const authors = extractAuthors(articleEl);
    const abstract = extractAbstract(articleEl);
    const category =
      requestedTopic === 'All'
        ? classifyArticle(title, abstract, fallbackCategory)
        : requestedTopic;

    articles.push({
      pmid,
      title,
      authors,
      journal,
      pubDate: dateInfo.pubDate,
      pubDateLabel: dateInfo.pubDateLabel,
      pubDateSource: dateInfo.pubDateSource,
      pubDateIso: dateInfo.pubDateIso,
      abstract,
      url: `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`,
      category,
    });
  }

  return sortArticlesNewestFirst(articles);
}

export function sortArticlesNewestFirst(
  articles: PubMedArticle[],
): PubMedArticle[] {
  return [...articles].sort((a, b) => {
    if (a.pubDateIso && b.pubDateIso) {
      const diff = b.pubDateIso.localeCompare(a.pubDateIso);
      if (diff !== 0) return diff;
    } else if (a.pubDateIso && !b.pubDateIso) {
      return -1;
    } else if (!a.pubDateIso && b.pubDateIso) {
      return 1;
    }
    return Number(b.pmid) - Number(a.pmid);
  });
}

function getCutoffIso(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return toIsoDate(d);
}

function filterByDateWindow(
  articles: PubMedArticle[],
  cutoffIso: string,
  todayIso: string,
): PubMedArticle[] {
  return articles.filter((article) => {
    if (
      article.pubDateSource === 'electronic' &&
      article.pubDateIso &&
      article.pubDateIso > todayIso
    ) {
      return false;
    }
    if (!article.pubDateIso) return true;
    return article.pubDateIso >= cutoffIso;
  });
}

interface ESearchResult {
  esearchresult?: {
    idlist?: string[];
  };
}

async function runESearch(
  term: string,
  reldateDays: number,
  retmax: number,
  signal?: AbortSignal,
): Promise<string[]> {
  const params = new URLSearchParams({
    db: 'pubmed',
    term,
    retmode: 'json',
    retmax: String(retmax),
    sort: 'pub date',
    reldate: String(reldateDays),
    datetype: 'edat',
  });
  const url = `${EUTILS_BASE}/esearch.fcgi?${params.toString()}&${TOOL_PARAM}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error(
        'PubMed rate limit reached. Please wait a moment and try again.',
      );
    }
    throw new Error(`PubMed search failed (HTTP ${response.status}).`);
  }
  const data = (await response.json()) as ESearchResult;
  return Array.isArray(data.esearchresult?.idlist)
    ? data.esearchresult.idlist
    : [];
}

async function runEFetch(
  pmids: string[],
  requestedTopic: ResearchTopic,
  todayIso: string,
  signal?: AbortSignal,
): Promise<PubMedArticle[]> {
  if (pmids.length === 0) return [];
  const params = new URLSearchParams({
    db: 'pubmed',
    id: pmids.join(','),
    retmode: 'xml',
  });
  const url = `${EUTILS_BASE}/efetch.fcgi?${params.toString()}&${TOOL_PARAM}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error(
        'PubMed rate limit reached. Please wait a moment and try again.',
      );
    }
    throw new Error(`PubMed article fetch failed (HTTP ${response.status}).`);
  }
  const xmlText = await response.text();
  return parsePubMedXml(xmlText, requestedTopic, todayIso);
}

function buildSearchTerm(
  topic: ResearchTopic,
  keyword: string,
  preferHighEvidence: boolean,
): string {
  const cleanKeyword = keyword.trim().replace(/[[\]"]/g, '');
  const baseTerm =
    topic === 'All'
      ? ALL_CATEGORIES.map((cat) => `(${CATEGORY_QUERY_MAP[cat]})`).join(' OR ')
      : CATEGORY_QUERY_MAP[topic];

  const parts = [`(${baseTerm})`, COMMON_EXCLUSIONS];
  if (preferHighEvidence) {
    parts.push(`AND ${HIGH_EVIDENCE_FILTER}`);
  }
  if (!cleanKeyword) {
    parts.push('AND hasabstract[text]');
  } else {
    parts.push(`AND (${cleanKeyword}[Title/Abstract])`);
  }
  return parts.join(' ');
}

export interface FetchResearchResult {
  entry: ResearchCacheEntry;
  fromCache: boolean;
}

export async function fetchPubMedResearch(
  topic: ResearchTopic,
  keyword: string,
  options?: { forceRefresh?: boolean; signal?: AbortSignal },
): Promise<FetchResearchResult> {
  const cacheKey = buildCacheKey(topic, keyword);
  const cached = getCachedResearch(cacheKey);
  const todayIso = getTodayIso();

  if (!options?.forceRefresh && cached && isCacheFresh(cached)) {
    const cleaned = sortArticlesNewestFirst(
      cached.articles.filter(
        (article) =>
          !(
            article.pubDateSource === 'electronic' &&
            article.pubDateIso &&
            article.pubDateIso > todayIso
          ),
      ),
    );
    return {
      entry: { ...cached, articles: cleaned },
      fromCache: true,
    };
  }

  const displayLimit = topic === 'All' ? 12 : 8;
  const searchPool = topic === 'All' ? 28 : 20;

  const attempts: Array<{
    reldateDays: number;
    preferHighEvidence: boolean;
    label: string;
  }> = [
    {
      reldateDays: 365,
      preferHighEvidence: true,
      label: 'Last 12 months · Systematic reviews, meta-analyses & RCTs',
    },
    {
      reldateDays: 365,
      preferHighEvidence: false,
      label: 'Published within the last 12 months',
    },
    {
      reldateDays: 1095,
      preferHighEvidence: true,
      label: 'Expanded range: last 3 years · Systematic reviews, meta-analyses & RCTs',
    },
    {
      reldateDays: 1095,
      preferHighEvidence: false,
      label: 'Expanded range: last 3 years',
    },
  ];

  let chosenArticles: PubMedArticle[] = [];
  let chosenLabel = 'Published within the last 12 months';
  let requestMade = false;

  for (const attempt of attempts) {
    if (requestMade) {
      await delay(MIN_REQUEST_GAP_MS);
    }
    requestMade = true;

    const term = buildSearchTerm(topic, keyword, attempt.preferHighEvidence);
    const pmids = await runESearch(
      term,
      attempt.reldateDays,
      searchPool,
      options?.signal,
    );

    if (pmids.length === 0) continue;

    await delay(MIN_REQUEST_GAP_MS);
    const parsed = await runEFetch(pmids, topic, todayIso, options?.signal);
    const cutoffIso = getCutoffIso(attempt.reldateDays);
    const filtered = sortArticlesNewestFirst(
      filterByDateWindow(parsed, cutoffIso, todayIso),
    );

    if (filtered.length > chosenArticles.length) {
      chosenArticles = filtered;
      chosenLabel = attempt.label;
    }

    if (filtered.length >= MIN_PREFERRED_RESULTS) {
      chosenArticles = filtered;
      chosenLabel = attempt.label;
      break;
    }
  }

  const finalArticles = sortArticlesNewestFirst(chosenArticles).slice(
    0,
    displayLimit,
  );

  const entry: ResearchCacheEntry = {
    fetchedAt: new Date().toISOString(),
    dateRangeLabel: chosenLabel,
    articles: finalArticles,
  };

  saveCachedResearch(cacheKey, entry);
  return { entry, fromCache: false };
}

export function getLatestCachedResearch(): ResearchCacheEntry | null {
  const todayIso = getTodayIso();
  const candidates: Array<ResearchCacheEntry | null> = [
    getCachedResearch(buildCacheKey('All', '')),
    ...ALL_CATEGORIES.map((cat) => getCachedResearch(buildCacheKey(cat, ''))),
  ];

  for (const cached of candidates) {
    if (cached && isCacheFresh(cached) && cached.articles.length > 0) {
      const cleaned = sortArticlesNewestFirst(
        cached.articles.filter(
          (article) =>
            !(
              article.pubDateSource === 'electronic' &&
              article.pubDateIso &&
              article.pubDateIso > todayIso
            ),
        ),
      );
      if (cleaned.length > 0) {
        return { ...cached, articles: cleaned };
      }
    }
  }
  return null;
}

export function formatPubDateWithLabel(article: PubMedArticle): string {
  if (!article.pubDateLabel || article.pubDate === 'Publication date unavailable') {
    return 'Publication date unavailable';
  }
  return `${article.pubDateLabel}: ${article.pubDate}`;
}

export function formatAuthorsShort(authors: string[]): string {
  if (authors.length === 0) return 'Authors unavailable';
  if (authors.length <= 3) return authors.join(', ');
  return `${authors.slice(0, 3).join(', ')} et al.`;
}
