/**
 * Article View History Tracker
 * Tracks which articles users have viewed to prevent showing duplicates
 */

import { NewsArticle } from './newsRssFeed';

export interface ViewedArticle {
  link: string;
  viewedAt: string; // ISO date string for localStorage compatibility
  readTimeSeconds: number;
  category: string;
  title: string;
}

const STORAGE_KEY = 'viewed_news_articles';
const MAX_HISTORY_ITEMS = 500; // Keep last 500 viewed articles

/**
 * Load viewed articles from localStorage
 */
export function loadViewedArticles(): ViewedArticle[] {
  if (typeof window === 'undefined') return [];

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];

    const articles = JSON.parse(data) as ViewedArticle[];
    return Array.isArray(articles) ? articles : [];
  } catch (error) {
    console.error('Error loading viewed articles:', error);
    return [];
  }
}

/**
 * Save viewed articles to localStorage
 */
function saveViewedArticles(articles: ViewedArticle[]): void {
  if (typeof window === 'undefined') return;

  try {
    // Keep only the most recent items
    const trimmed = articles.slice(-MAX_HISTORY_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch (error) {
    console.error('Error saving viewed articles:', error);
  }
}

/**
 * Track that a user viewed an article
 */
export function trackArticleView(
  article: NewsArticle,
  readTimeSeconds: number = 0
): void {
  const viewed = loadViewedArticles();

  // Check if article was already viewed recently (within last hour)
  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  const recentView = viewed.find(
    v => v.link === article.link && new Date(v.viewedAt).getTime() > oneHourAgo
  );

  // Don't add duplicate if viewed in last hour
  if (recentView) {
    return;
  }

  viewed.push({
    link: article.link,
    viewedAt: new Date().toISOString(),
    readTimeSeconds,
    category: article.category,
    title: article.title,
  });

  saveViewedArticles(viewed);
}

/**
 * Filter out articles the user has already seen
 * @param articles - List of articles to filter
 * @param hoursBack - How many hours back to check (default: 168 hours = 7 days)
 */
export function filterSeenArticles(
  articles: NewsArticle[],
  hoursBack: number = 168 // 7 days default
): NewsArticle[] {
  const viewed = loadViewedArticles();
  const cutoff = Date.now() - hoursBack * 60 * 60 * 1000;

  // Build set of recently viewed article links
  const recentLinks = new Set(
    viewed
      .filter(v => new Date(v.viewedAt).getTime() > cutoff)
      .map(v => v.link)
  );

  // Filter out articles that have been viewed
  return articles.filter(a => !recentLinks.has(a.link));
}

/**
 * Get viewing statistics
 */
export function getViewingStats(): {
  totalViewed: number;
  viewedToday: number;
  viewedThisWeek: number;
  mostViewedCategory: string | null;
  totalReadTimeMinutes: number;
} {
  const viewed = loadViewedArticles();
  const now = Date.now();
  const oneDayAgo = now - 24 * 60 * 60 * 1000;
  const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;

  const viewedToday = viewed.filter(v => new Date(v.viewedAt).getTime() > oneDayAgo).length;
  const viewedThisWeek = viewed.filter(v => new Date(v.viewedAt).getTime() > oneWeekAgo).length;

  // Count by category
  const categoryCount: Record<string, number> = {};
  let totalReadTime = 0;

  viewed.forEach(v => {
    categoryCount[v.category] = (categoryCount[v.category] || 0) + 1;
    totalReadTime += v.readTimeSeconds;
  });

  const mostViewedCategory = Object.keys(categoryCount).length > 0
    ? Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0][0]
    : null;

  return {
    totalViewed: viewed.length,
    viewedToday,
    viewedThisWeek,
    mostViewedCategory,
    totalReadTimeMinutes: Math.round(totalReadTime / 60),
  };
}

/**
 * Clear old viewed articles (older than specified days)
 */
export function clearOldHistory(daysToKeep: number = 30): void {
  const viewed = loadViewedArticles();
  const cutoff = Date.now() - daysToKeep * 24 * 60 * 60 * 1000;

  const filtered = viewed.filter(v => new Date(v.viewedAt).getTime() > cutoff);
  saveViewedArticles(filtered);
}

/**
 * Check if a specific article has been viewed
 */
export function hasViewedArticle(articleLink: string, hoursBack: number = 168): boolean {
  const viewed = loadViewedArticles();
  const cutoff = Date.now() - hoursBack * 60 * 60 * 1000;

  return viewed.some(
    v => v.link === articleLink && new Date(v.viewedAt).getTime() > cutoff
  );
}
