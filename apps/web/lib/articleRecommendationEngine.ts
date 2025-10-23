/**
 * Intelligent Article Recommendation Engine
 * Learns from user's uploaded articles to find similar content
 */

import type { UploadedArticle } from './articleUploadAndDiscovery';
import type { NewsArticle, NewsCategory } from './newsRssFeed';

export interface UserArticlePreferences {
  topics: Record<string, number>; // topic -> frequency count
  sources: Record<string, number>; // source -> frequency count
  difficultyRange: { min: number; max: number };
  averageDifficulty: number;
  preferredStyles: string[]; // news, story, casual, formal
  preferredLength: string[]; // short, medium, long
  totalArticlesUploaded: number;
  lastUpdated: Date;
}

export interface RecommendedArticle extends NewsArticle {
  recommendationScore: number; // 0-100
  recommendationReasons: string[];
  matchedPreferences: string[];
}

const PREFERENCES_KEY = 'user_article_preferences';
const UPLOAD_HISTORY_KEY = 'uploaded_articles_history';

/**
 * Learn from uploaded article and update preferences
 */
export function learnFromUploadedArticle(article: UploadedArticle): void {
  if (typeof window === 'undefined') return;

  // Get current preferences
  const prefs = getUserArticlePreferences();

  // Update topic preferences
  prefs.topics[article.topic] = (prefs.topics[article.topic] || 0) + 1;

  // Update source preferences
  prefs.sources[article.source] = (prefs.sources[article.source] || 0) + 1;

  // Update difficulty range
  if (prefs.totalArticlesUploaded === 0) {
    prefs.difficultyRange.min = article.difficulty;
    prefs.difficultyRange.max = article.difficulty;
  } else {
    prefs.difficultyRange.min = Math.min(prefs.difficultyRange.min, article.difficulty);
    prefs.difficultyRange.max = Math.max(prefs.difficultyRange.max, article.difficulty);
  }

  // Update average difficulty
  const totalDifficulty = prefs.averageDifficulty * prefs.totalArticlesUploaded + article.difficulty;
  prefs.totalArticlesUploaded += 1;
  prefs.averageDifficulty = totalDifficulty / prefs.totalArticlesUploaded;

  // Update style preferences
  if (article.features.style && !prefs.preferredStyles.includes(article.features.style)) {
    prefs.preferredStyles.push(article.features.style);
  }

  // Update length preferences
  if (article.features.length && !prefs.preferredLength.includes(article.features.length)) {
    prefs.preferredLength.push(article.features.length);
  }

  prefs.lastUpdated = new Date();

  // Save preferences
  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));

  // Add to upload history
  addToUploadHistory(article);

  console.log('📊 Learned from uploaded article:', {
    topic: article.topic,
    source: article.source,
    difficulty: article.difficulty,
    totalUploaded: prefs.totalArticlesUploaded,
  });
}

/**
 * Get user article preferences
 */
export function getUserArticlePreferences(): UserArticlePreferences {
  if (typeof window === 'undefined') {
    return getDefaultPreferences();
  }

  const stored = localStorage.getItem(PREFERENCES_KEY);
  if (!stored) {
    return getDefaultPreferences();
  }

  try {
    const prefs = JSON.parse(stored);
    return {
      ...prefs,
      lastUpdated: new Date(prefs.lastUpdated),
    };
  } catch (error) {
    return getDefaultPreferences();
  }
}

function getDefaultPreferences(): UserArticlePreferences {
  return {
    topics: {},
    sources: {},
    difficultyRange: { min: 1, max: 5 },
    averageDifficulty: 3,
    preferredStyles: [],
    preferredLength: [],
    totalArticlesUploaded: 0,
    lastUpdated: new Date(),
  };
}

/**
 * Generate recommendations based on learned preferences
 */
export function generateRecommendations(
  availableArticles: NewsArticle[],
  count: number = 10
): RecommendedArticle[] {
  const prefs = getUserArticlePreferences();

  // If no uploads yet, shuffle and return random articles
  if (prefs.totalArticlesUploaded === 0) {
    const shuffled = [...availableArticles].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count).map(article => ({
      ...article,
      recommendationScore: 50,
      recommendationReasons: ['Discover new content'],
      matchedPreferences: [],
    }));
  }

  // Score each article
  const scored = availableArticles.map(article => {
    const { score, reasons, matches } = scoreArticle(article, prefs);

    // Add small random variance (±5 points) to prevent always showing same order
    const randomVariance = (Math.random() - 0.5) * 10;
    const finalScore = Math.max(0, Math.min(100, score + randomVariance));

    return {
      ...article,
      recommendationScore: Math.round(finalScore),
      recommendationReasons: reasons,
      matchedPreferences: matches,
    };
  });

  // Sort by score and return top N
  return scored
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, count);
}

/**
 * Score an article based on user preferences
 */
function scoreArticle(
  article: NewsArticle,
  prefs: UserArticlePreferences
): { score: number; reasons: string[]; matches: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const matches: string[] = [];

  // Topic matching (40 points max)
  const topicFrequency = prefs.topics[article.category] || 0;
  const maxTopicFrequency = Math.max(...Object.values(prefs.topics), 1);
  const topicScore = (topicFrequency / maxTopicFrequency) * 40;
  score += topicScore;

  if (topicScore > 20) {
    reasons.push(`You frequently upload ${article.category} articles`);
    matches.push('Topic');
  }

  // Source matching (20 points max)
  const sourceFrequency = prefs.sources[article.source] || 0;
  const maxSourceFrequency = Math.max(...Object.values(prefs.sources), 1);
  const sourceScore = (sourceFrequency / maxSourceFrequency) * 20;
  score += sourceScore;

  if (sourceScore > 10) {
    reasons.push(`From ${article.source}, a source you like`);
    matches.push('Source');
  }

  // Difficulty matching (20 points max)
  // Prefer articles within user's difficulty range, with slight preference for challenge
  const preferredDifficulty = Math.min(5, Math.ceil(prefs.averageDifficulty) + 0.5);
  const difficultyDiff = Math.abs(preferredDifficulty - getDifficultyFromCategory(article.category));
  const difficultyScore = Math.max(0, 20 - difficultyDiff * 5);
  score += difficultyScore;

  if (difficultyScore > 10) {
    reasons.push('Appropriate difficulty level for you');
    matches.push('Difficulty');
  }

  // Recency bonus (10 points max)
  const hoursSincePublished = (Date.now() - article.pubDate.getTime()) / (1000 * 60 * 60);
  const recencyScore = hoursSincePublished < 24 ? 10 : hoursSincePublished < 48 ? 5 : 0;
  score += recencyScore;

  if (recencyScore > 5) {
    reasons.push('Fresh, recently published');
    matches.push('Recency');
  }

  // Diversity bonus (10 points max)
  // Slightly boost topics user hasn't explored much
  if (topicFrequency === 0 && prefs.totalArticlesUploaded > 3) {
    score += 10;
    reasons.push(`Explore new topic: ${article.category}`);
    matches.push('Discovery');
  }

  return {
    score: Math.min(100, Math.round(score)),
    reasons,
    matches,
  };
}

/**
 * Estimate difficulty from article category
 */
function getDifficultyFromCategory(category: NewsCategory): number {
  const difficultyMap: Record<NewsCategory, number> = {
    sports: 2,
    entertainment: 2,
    culture: 3,
    technology: 3,
    politics: 4,
    business: 4,
    health: 3,
    science: 4,
  };

  return difficultyMap[category] || 3;
}

/**
 * Get top recommended topics
 */
export function getTopRecommendedTopics(limit: number = 5): Array<{ topic: string; score: number }> {
  const prefs = getUserArticlePreferences();

  const topics = Object.entries(prefs.topics)
    .map(([topic, count]) => ({
      topic,
      score: count,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return topics;
}

/**
 * Add article to upload history
 */
function addToUploadHistory(article: UploadedArticle): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(UPLOAD_HISTORY_KEY);
  let history: Array<{ id: string; topic: string; source: string; uploadedAt: string }> = [];

  if (stored) {
    try {
      history = JSON.parse(stored);
    } catch {
      history = [];
    }
  }

  history.push({
    id: article.id,
    topic: article.topic,
    source: article.source,
    uploadedAt: new Date().toISOString(),
  });

  // Keep last 50 uploads
  if (history.length > 50) {
    history = history.slice(-50);
  }

  localStorage.setItem(UPLOAD_HISTORY_KEY, JSON.stringify(history));
}

/**
 * Get upload statistics
 */
export function getUploadStatistics() {
  const prefs = getUserArticlePreferences();

  const topTopics = Object.entries(prefs.topics)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic, count]) => ({ topic, count }));

  const topSources = Object.entries(prefs.sources)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([source, count]) => ({ source, count }));

  return {
    totalUploads: prefs.totalArticlesUploaded,
    averageDifficulty: Math.round(prefs.averageDifficulty * 10) / 10,
    difficultyRange: prefs.difficultyRange,
    topTopics,
    topSources,
    preferredStyles: prefs.preferredStyles,
    preferredLength: prefs.preferredLength,
  };
}

/**
 * Clear preferences (reset)
 */
export function clearArticlePreferences(): void {
  if (typeof window === 'undefined') return;

  localStorage.removeItem(PREFERENCES_KEY);
  localStorage.removeItem(UPLOAD_HISTORY_KEY);
}
