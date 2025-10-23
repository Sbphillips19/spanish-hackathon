/**
 * Reading List System
 * Stores articles for later reading and tracks completion
 */

import type { UploadedArticle } from './articleUploadAndDiscovery';

export interface SavedArticle {
  article: UploadedArticle;
  savedAt: Date;
  completed: boolean;
  wordCount: number;
  vocabularyExtracted: string[]; // Words user clicked on
  timeSpentReading: number; // in seconds
  lastReadAt?: Date;
}

const READING_LIST_KEY = 'spanish_reading_list';

/**
 * Save article to reading list
 */
export function saveArticleToReadingList(article: UploadedArticle): void {
  if (typeof window === 'undefined') return;

  const list = getReadingList();

  // Check if already saved
  const exists = list.some(item => item.article.id === article.id);
  if (exists) {
    console.log('Article already in reading list');
    return;
  }

  const savedArticle: SavedArticle = {
    article,
    savedAt: new Date(),
    completed: false,
    wordCount: article.wordCount,
    vocabularyExtracted: [],
    timeSpentReading: 0,
  };

  list.push(savedArticle);
  localStorage.setItem(READING_LIST_KEY, JSON.stringify(list));
}

/**
 * Get all saved articles
 */
export function getReadingList(): SavedArticle[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(READING_LIST_KEY);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored);
    return parsed.map((item: any) => ({
      ...item,
      savedAt: new Date(item.savedAt),
      lastReadAt: item.lastReadAt ? new Date(item.lastReadAt) : undefined,
    }));
  } catch (error) {
    console.error('Error loading reading list:', error);
    return [];
  }
}

/**
 * Mark article as completed
 */
export function markArticleComplete(articleId: string): void {
  if (typeof window === 'undefined') return;

  const list = getReadingList();
  const article = list.find(a => a.article.id === articleId);

  if (article) {
    article.completed = true;
    article.lastReadAt = new Date();
    localStorage.setItem(READING_LIST_KEY, JSON.stringify(list));
  }
}

/**
 * Update reading progress
 */
export function updateReadingProgress(
  articleId: string,
  vocabularyExtracted: string[],
  timeSpent: number
): void {
  if (typeof window === 'undefined') return;

  const list = getReadingList();
  const article = list.find(a => a.article.id === articleId);

  if (article) {
    article.vocabularyExtracted = [...new Set([...article.vocabularyExtracted, ...vocabularyExtracted])];
    article.timeSpentReading += timeSpent;
    article.lastReadAt = new Date();
    localStorage.setItem(READING_LIST_KEY, JSON.stringify(list));
  }
}

/**
 * Remove article from reading list
 */
export function removeFromReadingList(articleId: string): void {
  if (typeof window === 'undefined') return;

  let list = getReadingList();
  list = list.filter(a => a.article.id !== articleId);
  localStorage.setItem(READING_LIST_KEY, JSON.stringify(list));
}

/**
 * Get reading statistics
 */
export function getReadingStats() {
  const list = getReadingList();

  const completed = list.filter(a => a.completed).length;
  const inProgress = list.filter(a => !a.completed && a.lastReadAt).length;
  const notStarted = list.filter(a => !a.lastReadAt).length;
  const totalTimeSpent = list.reduce((sum, a) => sum + a.timeSpentReading, 0);
  const totalWords = list.reduce((sum, a) => sum + a.wordCount, 0);
  const vocabularyExtracted = new Set(list.flatMap(a => a.vocabularyExtracted)).size;

  return {
    total: list.length,
    completed,
    inProgress,
    notStarted,
    totalTimeSpent,
    totalWords,
    vocabularyExtracted,
    completionRate: list.length > 0 ? Math.round((completed / list.length) * 100) : 0,
  };
}

/**
 * Export reading list
 */
export function exportReadingList(): string {
  const list = getReadingList();
  return JSON.stringify(list, null, 2);
}

/**
 * Import reading list
 */
export function importReadingList(jsonData: string): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const data = JSON.parse(jsonData);
    if (Array.isArray(data)) {
      localStorage.setItem(READING_LIST_KEY, JSON.stringify(data));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error importing reading list:', error);
    return false;
  }
}
