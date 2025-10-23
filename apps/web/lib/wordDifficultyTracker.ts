/**
 * Word Difficulty Tracker
 * Tracks which words are difficult for the user and removes them when mastered
 */

export interface DifficultWord {
  word: string;
  translation: string;
  timesEncountered: number;
  timesCorrect: number;
  timesIncorrect: number;
  lastEncountered: Date;
  firstEncountered: Date;
  context: string[]; // Sentences where this word appeared
  mastered: boolean;
  difficultyScore: number; // 0-100, higher = more difficult
}

export interface WordInteraction {
  word: string;
  translation: string;
  correct: boolean;
  context: string;
  timestamp: Date;
  timeSpentSeconds: number;
}

const STORAGE_KEY = 'user_difficult_words';
const MASTERY_THRESHOLD = 0.85; // 85% correct to be considered mastered
const MIN_ENCOUNTERS_FOR_MASTERY = 5; // Need at least 5 encounters
const MAX_DIFFICULT_WORDS = 500; // Limit storage

/**
 * Calculate difficulty score for a word
 * Score from 0-100 where 100 = most difficult
 */
function calculateDifficultyScore(word: DifficultWord): number {
  const totalAttempts = word.timesCorrect + word.timesIncorrect;

  if (totalAttempts === 0) return 50; // Unknown difficulty

  const errorRate = word.timesIncorrect / totalAttempts;
  const recencyBonus = getRecencyBonus(word.lastEncountered);

  // Error rate contributes 80%, recency contributes 20%
  const score = errorRate * 80 + recencyBonus * 20;

  return Math.min(100, Math.max(0, Math.round(score)));
}

/**
 * Get recency bonus (recent mistakes are weighted higher)
 */
function getRecencyBonus(lastEncountered: Date): number {
  const daysSince = (Date.now() - lastEncountered.getTime()) / (1000 * 60 * 60 * 24);

  if (daysSince < 1) return 20; // Very recent
  if (daysSince < 3) return 15;
  if (daysSince < 7) return 10;
  if (daysSince < 14) return 5;
  return 0; // Old mistakes are less important
}

/**
 * Check if word is mastered
 */
function isMastered(word: DifficultWord): boolean {
  const totalAttempts = word.timesCorrect + word.timesIncorrect;

  if (totalAttempts < MIN_ENCOUNTERS_FOR_MASTERY) {
    return false;
  }

  const successRate = word.timesCorrect / totalAttempts;
  return successRate >= MASTERY_THRESHOLD;
}

/**
 * Load difficult words from storage
 */
export function loadDifficultWords(): DifficultWord[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const words = JSON.parse(stored);
      return words.map((word: any) => ({
        ...word,
        lastEncountered: new Date(word.lastEncountered),
        firstEncountered: new Date(word.firstEncountered),
      }));
    }
  } catch (error) {
    console.error('Error loading difficult words:', error);
  }

  return [];
}

/**
 * Save difficult words to storage
 */
export function saveDifficultWords(words: DifficultWord[]): void {
  if (typeof window === 'undefined') return;

  try {
    // Keep only non-mastered words and most recent mastered words
    const nonMastered = words.filter(w => !w.mastered);
    const recentMastered = words
      .filter(w => w.mastered)
      .sort((a, b) => b.lastEncountered.getTime() - a.lastEncountered.getTime())
      .slice(0, 50); // Keep 50 most recently mastered for history

    const toSave = [...nonMastered, ...recentMastered].slice(0, MAX_DIFFICULT_WORDS);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (error) {
    console.error('Error saving difficult words:', error);
  }
}

/**
 * Record word interaction (correct or incorrect)
 */
export function recordWordInteraction(interaction: WordInteraction): DifficultWord[] {
  const words = loadDifficultWords();
  const existingIndex = words.findIndex(w => w.word.toLowerCase() === interaction.word.toLowerCase());

  const now = new Date();

  if (existingIndex >= 0) {
    // Update existing word
    const existing = words[existingIndex];

    existing.timesEncountered++;
    existing.lastEncountered = now;
    existing.translation = interaction.translation; // Update translation

    if (interaction.correct) {
      existing.timesCorrect++;
    } else {
      existing.timesIncorrect++;
    }

    // Add context if not already present
    if (!existing.context.includes(interaction.context)) {
      existing.context.push(interaction.context);
      if (existing.context.length > 10) {
        existing.context = existing.context.slice(-10); // Keep last 10 contexts
      }
    }

    // Recalculate scores
    existing.difficultyScore = calculateDifficultyScore(existing);
    existing.mastered = isMastered(existing);

    words[existingIndex] = existing;
  } else {
    // Add new difficult word (only if it was incorrect)
    if (!interaction.correct) {
      const newWord: DifficultWord = {
        word: interaction.word,
        translation: interaction.translation,
        timesEncountered: 1,
        timesCorrect: 0,
        timesIncorrect: 1,
        lastEncountered: now,
        firstEncountered: now,
        context: [interaction.context],
        mastered: false,
        difficultyScore: 50,
      };

      words.push(newWord);
    }
  }

  saveDifficultWords(words);
  return words;
}

/**
 * Get difficult words sorted by difficulty
 */
export function getDifficultWordsSorted(includeMatered: boolean = false): DifficultWord[] {
  const words = loadDifficultWords();

  const filtered = includeMatered ? words : words.filter(w => !w.mastered);

  return filtered.sort((a, b) => b.difficultyScore - a.difficultyScore);
}

/**
 * Get words needing review (difficult and not recently practiced)
 */
export function getWordsNeedingReview(maxAge: number = 7): DifficultWord[] {
  const words = loadDifficultWords();
  const now = Date.now();
  const maxAgeMs = maxAge * 24 * 60 * 60 * 1000;

  return words
    .filter(w => !w.mastered && now - w.lastEncountered.getTime() > maxAgeMs)
    .sort((a, b) => b.difficultyScore - a.difficultyScore);
}

/**
 * Get recently mastered words (for motivation)
 */
export function getRecentlyMasteredWords(days: number = 30): DifficultWord[] {
  const words = loadDifficultWords();
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

  return words
    .filter(w => w.mastered && w.lastEncountered.getTime() > cutoff)
    .sort((a, b) => b.lastEncountered.getTime() - a.lastEncountered.getTime());
}

/**
 * Get statistics
 */
export interface WordStats {
  totalDifficultWords: number;
  totalMastered: number;
  totalActive: number;
  averageDifficultyScore: number;
  mostDifficultWords: DifficultWord[];
  recentlyMastered: DifficultWord[];
  successRate: number;
}

export function getWordStatistics(): WordStats {
  const words = loadDifficultWords();
  const active = words.filter(w => !w.mastered);
  const mastered = words.filter(w => w.mastered);

  const totalCorrect = words.reduce((sum, w) => sum + w.timesCorrect, 0);
  const totalIncorrect = words.reduce((sum, w) => sum + w.timesIncorrect, 0);
  const totalAttempts = totalCorrect + totalIncorrect;

  const successRate = totalAttempts > 0 ? (totalCorrect / totalAttempts) * 100 : 0;

  const avgDifficulty =
    active.length > 0 ? active.reduce((sum, w) => sum + w.difficultyScore, 0) / active.length : 0;

  return {
    totalDifficultWords: words.length,
    totalMastered: mastered.length,
    totalActive: active.length,
    averageDifficultyScore: Math.round(avgDifficulty),
    mostDifficultWords: active.sort((a, b) => b.difficultyScore - a.difficultyScore).slice(0, 10),
    recentlyMastered: getRecentlyMasteredWords(7),
    successRate: Math.round(successRate),
  };
}

/**
 * Clear all data (for testing or reset)
 */
export function clearAllWords(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}

/**
 * Export words for backup
 */
export function exportWords(): string {
  const words = loadDifficultWords();
  return JSON.stringify(words, null, 2);
}

/**
 * Import words from backup
 */
export function importWords(jsonData: string): boolean {
  try {
    const words = JSON.parse(jsonData);
    if (Array.isArray(words)) {
      saveDifficultWords(words);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error importing words:', error);
    return false;
  }
}
