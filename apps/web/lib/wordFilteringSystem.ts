/**
 * Word Filtering System
 * Prevents showing words the user already knows or has mastered
 * Ensures no repeat words across all vocabulary practice systems
 */

import { getDifficultWordsSorted, type DifficultWord } from './wordDifficultyTracker';

const MASTERED_WORDS_KEY = 'mastered_words';
const KNOWN_WORDS_KEY = 'known_words';
const RECENTLY_PRACTICED_KEY = 'recently_practiced_words';

export interface WordFilter {
  excludeMastered: boolean;
  excludeKnown: boolean;
  excludeRecentlyPracticed: boolean;
  recentlyPracticedDays?: number;
  minDifficulty?: number;
  maxDifficulty?: number;
}

/**
 * Get all words user has mastered (won't show again)
 */
export function getMasteredWords(): string[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(MASTERED_WORDS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (error) {
      return [];
    }
  }
  return [];
}

/**
 * Mark word as mastered (won't appear in practice again)
 */
export function markWordAsMastered(word: string): void {
  if (typeof window === 'undefined') return;

  const mastered = getMasteredWords();

  if (!mastered.includes(word.toLowerCase())) {
    mastered.push(word.toLowerCase());
    localStorage.setItem(MASTERED_WORDS_KEY, JSON.stringify(mastered));

    console.log(`✅ "${word}" marked as mastered and removed from practice pool`);
  }
}

/**
 * Get words user has marked as "I know this"
 */
export function getKnownWords(): string[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(KNOWN_WORDS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (error) {
      return [];
    }
  }
  return [];
}

/**
 * Mark word as known (reduces frequency in practice)
 */
export function markWordAsKnown(word: string): void {
  if (typeof window === 'undefined') return;

  const known = getKnownWords();

  if (!known.includes(word.toLowerCase())) {
    known.push(word.toLowerCase());
    localStorage.setItem(KNOWN_WORDS_KEY, JSON.stringify(known));
  }
}

/**
 * Get recently practiced words (to avoid immediate repeats)
 */
export function getRecentlyPracticedWords(days: number = 1): string[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(RECENTLY_PRACTICED_KEY);
  if (stored) {
    try {
      const data: Array<{ word: string; date: string }> = JSON.parse(stored);
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

      return data
        .filter(item => new Date(item.date).getTime() > cutoff)
        .map(item => item.word.toLowerCase());
    } catch (error) {
      return [];
    }
  }
  return [];
}

/**
 * Record that a word was practiced (prevents immediate repeats)
 */
export function recordWordPracticed(word: string): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(RECENTLY_PRACTICED_KEY);
  let data: Array<{ word: string; date: string }> = [];

  if (stored) {
    try {
      data = JSON.parse(stored);
    } catch (error) {
      data = [];
    }
  }

  // Add new entry
  data.push({
    word: word.toLowerCase(),
    date: new Date().toISOString(),
  });

  // Keep only last 30 days
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  data = data.filter(item => new Date(item.date).getTime() > thirtyDaysAgo);

  localStorage.setItem(RECENTLY_PRACTICED_KEY, JSON.stringify(data));
}

/**
 * Get filtered words for practice
 * This is the MAIN function all practice systems should use
 */
export function getWordsForPractice(filter: WordFilter = {
  excludeMastered: true,
  excludeKnown: false,
  excludeRecentlyPracticed: true,
  recentlyPracticedDays: 1,
}): DifficultWord[] {
  // Get all difficult words
  let words = getDifficultWordsSorted(false); // false = exclude already mastered

  // Get exclusion lists
  const masteredWords = getMasteredWords();
  const knownWords = getKnownWords();
  const recentlyPracticed = getRecentlyPracticedWords(filter.recentlyPracticedDays || 1);

  // Apply filters
  if (filter.excludeMastered) {
    words = words.filter(w => !masteredWords.includes(w.word.toLowerCase()));
  }

  if (filter.excludeKnown) {
    words = words.filter(w => !knownWords.includes(w.word.toLowerCase()));
  }

  if (filter.excludeRecentlyPracticed) {
    words = words.filter(w => !recentlyPracticed.includes(w.word.toLowerCase()));
  }

  // Apply difficulty filters
  if (filter.minDifficulty !== undefined) {
    words = words.filter(w => w.difficultyScore >= filter.minDifficulty!);
  }

  if (filter.maxDifficulty !== undefined) {
    words = words.filter(w => w.difficultyScore <= filter.maxDifficulty!);
  }

  return words;
}

/**
 * Get statistics about word filtering
 */
export function getWordFilterStats() {
  const allWords = getDifficultWordsSorted(true); // Include mastered
  const activeWords = getDifficultWordsSorted(false); // Exclude mastered
  const masteredWords = getMasteredWords();
  const knownWords = getKnownWords();
  const recentlyPracticed = getRecentlyPracticedWords(1);

  return {
    totalWords: allWords.length,
    activeWords: activeWords.length,
    masteredWords: masteredWords.length,
    knownWords: knownWords.length,
    recentlyPracticed: recentlyPracticed.length,
    availableForPractice: getWordsForPractice().length,
  };
}

/**
 * Reset mastered status for a word (if user wants to practice it again)
 */
export function unmarkWordAsMastered(word: string): void {
  if (typeof window === 'undefined') return;

  let mastered = getMasteredWords();
  mastered = mastered.filter(w => w.toLowerCase() !== word.toLowerCase());
  localStorage.setItem(MASTERED_WORDS_KEY, JSON.stringify(mastered));

  console.log(`🔄 "${word}" removed from mastered list`);
}

/**
 * Clear recently practiced cache (force words to be available again)
 */
export function clearRecentlyPracticed(): void {
  if (typeof window === 'undefined') return;

  localStorage.removeItem(RECENTLY_PRACTICED_KEY);
  console.log('🔄 Recently practiced cache cleared');
}

/**
 * Get words that need urgent review (difficult + not practiced recently)
 */
export function getWordsNeedingUrgentReview(): DifficultWord[] {
  const words = getWordsForPractice({
    excludeMastered: true,
    excludeKnown: false,
    excludeRecentlyPracticed: false, // Include all
  });

  const urgentWords = words.filter(w => {
    const daysSince = (Date.now() - w.lastEncountered.getTime()) / (1000 * 60 * 60 * 24);
    const errorRate = w.timesIncorrect / (w.timesCorrect + w.timesIncorrect || 1);

    // Urgent if: high difficulty OR high error rate OR not practiced in 7+ days
    return w.difficultyScore > 70 || errorRate > 0.6 || daysSince > 7;
  });

  return urgentWords;
}

/**
 * Export all filtering data (for backup)
 */
export function exportFilteringData(): string {
  return JSON.stringify({
    mastered: getMasteredWords(),
    known: getKnownWords(),
    recentlyPracticed: getRecentlyPracticedWords(30),
    exportDate: new Date().toISOString(),
  }, null, 2);
}

/**
 * Import filtering data (from backup)
 */
export function importFilteringData(jsonData: string): boolean {
  try {
    const data = JSON.parse(jsonData);

    if (data.mastered) {
      localStorage.setItem(MASTERED_WORDS_KEY, JSON.stringify(data.mastered));
    }

    if (data.known) {
      localStorage.setItem(KNOWN_WORDS_KEY, JSON.stringify(data.known));
    }

    if (data.recentlyPracticed) {
      localStorage.setItem(RECENTLY_PRACTICED_KEY, JSON.stringify(data.recentlyPracticed));
    }

    return true;
  } catch (error) {
    console.error('Error importing filtering data:', error);
    return false;
  }
}
