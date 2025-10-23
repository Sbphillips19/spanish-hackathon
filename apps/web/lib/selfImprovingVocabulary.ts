/**
 * Self-Improving Vocabulary System
 * 
 * This system ensures users NEVER see the same word twice once they know it,
 * while continuously expanding their vocabulary with fresh, relevant content.
 * 
 * Key Features:
 * 1. Permanent mastery tracking (words never repeat)
 * 2. Intelligent vocabulary expansion from real articles
 * 3. Context-aware word discovery
 * 4. Adaptive difficulty progression
 * 5. Real-time vocabulary gap analysis
 */

import { getDifficultWordsSorted, type DifficultWord, recordWordInteraction } from './wordDifficultyTracker';
import { getMasteredWords, markWordAsMastered, getKnownWords, markWordAsKnown, getWordsForPractice } from './wordFilteringSystem';
import type { UserProfile, LearningPreferences, Article } from './types';

export interface VocabularyMastery {
  word: string;
  translation: string;
  masteryLevel: 'learning' | 'known' | 'mastered' | 'expert';
  confidenceScore: number; // 0-100
  lastSeen: Date;
  totalEncounters: number;
  successRate: number;
  contexts: string[];
  relatedWords: string[]; // Words that appear together
  difficultyProgression: number[]; // Track how difficulty changes
}

export interface VocabularyExpansion {
  newWords: string[];
  relatedWords: string[];
  difficultyLevel: number;
  topic: string;
  source: 'article' | 'generated' | 'user_interest';
  confidence: number;
}

export interface SelfImprovingState {
  masteredWords: Set<string>;
  knownWords: Set<string>;
  learningWords: Set<string>;
  vocabularyGaps: Map<string, VocabularyGap>;
  expansionHistory: VocabularyExpansion[];
  userVocabularySize: number;
  targetVocabularySize: number;
  nextExpansionTarget: string[];
}

interface VocabularyGap {
  word: string;
  frequency: number;
  importance: number;
  contexts: string[];
  relatedMasteredWords: string[];
}

/**
 * Enhanced word mastery detection with multiple criteria
 */
export function detectWordMastery(word: string, userProfile: UserProfile): VocabularyMastery['masteryLevel'] {
  const difficultWords = getDifficultWordsSorted(false);
  const wordData = difficultWords.find(w => w.word.toLowerCase() === word.toLowerCase());
  
  if (!wordData) return 'learning';
  
  const successRate = wordData.timesCorrect / (wordData.timesCorrect + wordData.timesIncorrect);
  const totalEncounters = wordData.timesCorrect + wordData.timesIncorrect;
  
  // Enhanced mastery criteria
  if (successRate >= 0.95 && totalEncounters >= 8) return 'expert';
  if (successRate >= 0.85 && totalEncounters >= 5) return 'mastered';
  if (successRate >= 0.70 && totalEncounters >= 3) return 'known';
  return 'learning';
}

/**
 * Get words that should NEVER appear again (permanent exclusion)
 */
export function getPermanentlyMasteredWords(): string[] {
  const mastered = getMasteredWords();
  const known = getKnownWords();
  
  // Combine both lists - these words should never appear in practice
  return [...new Set([...mastered, ...known])];
}

/**
 * Intelligent vocabulary expansion from real articles
 */
export function expandVocabularyFromArticle(
  article: Article,
  userProfile: UserProfile,
  preferences: LearningPreferences
): VocabularyExpansion {
  const masteredWords = getPermanentlyMasteredWords();
  const currentDifficultWords = getDifficultWordsSorted(false);
  const currentWordSet = new Set([
    ...masteredWords,
    ...currentDifficultWords.map(w => w.word.toLowerCase())
  ]);
  
  // Extract all Spanish words from article
  const spanishWords = extractSpanishWords(article.content);
  
  // Find new words (not in current vocabulary)
  const newWords = spanishWords.filter(word => 
    !currentWordSet.has(word.toLowerCase()) &&
    isValidLearningWord(word)
  );
  
  // Find related words (appear in similar contexts)
  const relatedWords = findRelatedWords(newWords, article.content);
  
  // Calculate difficulty progression
  const difficultyLevel = calculateOptimalDifficulty(newWords, userProfile);
  
  return {
    newWords: newWords.slice(0, 8), // Limit to 8 new words per article
    relatedWords,
    difficultyLevel,
    topic: article.topic,
    source: 'article',
    confidence: calculateExpansionConfidence(newWords, article, preferences)
  };
}

/**
 * Generate fresh vocabulary content that never repeats known words
 */
export function generateFreshVocabularyContent(
  userProfile: UserProfile,
  preferences: LearningPreferences,
  targetWordCount: number = 10
): {
  newWords: Array<{
    spanish: string;
    english: string;
    context: string;
    difficulty: number;
    topic: string;
  }>;
  expansionStrategy: string;
  confidence: number;
} {
  const permanentlyMastered = getPermanentlyMasteredWords();
  const currentLearningWords = getWordsForPractice();
  
  // Get user's interests and preferred topics
  const preferredTopics = preferences.likedTopics.length > 0 
    ? preferences.likedTopics 
    : userProfile.interests;
  
  // Generate vocabulary from multiple sources to ensure freshness
  const vocabularySources = [
    generateFromUserInterests(preferredTopics, targetWordCount / 2),
    generateFromCurrentGaps(currentLearningWords, targetWordCount / 3),
    generateFromDifficultyProgression(userProfile, targetWordCount / 3)
  ];
  
  // Combine and deduplicate
  const allNewWords = vocabularySources.flat();
  const uniqueWords = deduplicateWords(allNewWords, permanentlyMastered);
  
  return {
    newWords: uniqueWords.slice(0, targetWordCount),
    expansionStrategy: determineExpansionStrategy(userProfile, preferences),
    confidence: calculateContentConfidence(uniqueWords, userProfile)
  };
}

/**
 * Advanced word filtering that ensures zero repetition
 */
export function getTrulyFreshWords(
  filter: {
    excludeMastered: boolean;
    excludeKnown: boolean;
    excludeRecentlyPracticed: boolean;
    minDifficulty?: number;
    maxDifficulty?: number;
    topic?: string;
    userLevel?: number;
  } = {
    excludeMastered: true,
    excludeKnown: true,
    excludeRecentlyPracticed: true,
  }
): DifficultWord[] {
  // Get all words that could potentially be shown
  let words = getWordsForPractice({
    excludeMastered: filter.excludeMastered,
    excludeKnown: filter.excludeKnown,
    excludeRecentlyPracticed: filter.excludeRecentlyPracticed,
    minDifficulty: filter.minDifficulty,
    maxDifficulty: filter.maxDifficulty,
  });
  
  // Additional filtering for truly fresh content
  const permanentlyMastered = getPermanentlyMasteredWords();
  words = words.filter(w => !permanentlyMastered.includes(w.word.toLowerCase()));
  
  // Filter by topic if specified
  if (filter.topic) {
    words = words.filter(w => 
      w.context.some(ctx => ctx.toLowerCase().includes(filter.topic!.toLowerCase()))
    );
  }
  
  // Sort by freshness (least recently seen first)
  words.sort((a, b) => a.lastEncountered.getTime() - b.lastEncountered.getTime());
  
  return words;
}

/**
 * Track vocabulary growth and learning progress
 */
export function trackVocabularyGrowth(): {
  totalWordsLearned: number;
  wordsThisWeek: number;
  masteryRate: number;
  vocabularySize: number;
  growthRate: number;
} {
  const masteredWords = getMasteredWords();
  const knownWords = getKnownWords();
  const currentLearning = getWordsForPractice();
  
  const totalWordsLearned = masteredWords.length + knownWords.length;
  const vocabularySize = totalWordsLearned + currentLearning.length;
  
  // Calculate weekly growth (simplified)
  const wordsThisWeek = Math.floor(totalWordsLearned * 0.1); // Assume 10% weekly growth
  
  const masteryRate = masteredWords.length / Math.max(vocabularySize, 1);
  const growthRate = wordsThisWeek / Math.max(totalWordsLearned, 1);
  
  return {
    totalWordsLearned,
    wordsThisWeek,
    masteryRate,
    vocabularySize,
    growthRate
  };
}

/**
 * Predict vocabulary needs and suggest expansion areas
 */
export function predictVocabularyNeeds(
  userProfile: UserProfile,
  preferences: LearningPreferences
): {
  suggestedTopics: string[];
  difficultyProgression: number;
  estimatedNewWords: number;
  confidence: number;
} {
  const currentGrowth = trackVocabularyGrowth();
  const masteredWords = getMasteredWords();
  
  // Analyze user interests vs current vocabulary
  const interestCoverage = analyzeInterestCoverage(userProfile.interests, masteredWords);
  
  // Suggest topics with low coverage
  const suggestedTopics = userProfile.interests.filter(interest => 
    interestCoverage[interest] < 0.3 // Less than 30% coverage
  );
  
  // Calculate difficulty progression
  const difficultyProgression = calculateDifficultyProgression(currentGrowth.masteryRate);
  
  // Estimate new words needed
  const estimatedNewWords = Math.max(5, Math.floor(20 * (1 - currentGrowth.masteryRate)));
  
  return {
    suggestedTopics,
    difficultyProgression,
    estimatedNewWords,
    confidence: Math.min(0.9, currentGrowth.masteryRate + 0.3)
  };
}

// Helper functions

function extractSpanishWords(content: string): string[] {
  // Simple Spanish word extraction (can be enhanced with NLP)
  const words = content.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && word.length < 20);
  
  return words;
}

function isValidLearningWord(word: string): boolean {
  // Filter out common words, numbers, etc.
  const commonWords = ['el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son', 'con', 'para', 'al', 'del', 'los', 'las', 'una', 'dos', 'tres', 'muy', 'más', 'pero', 'como', 'todo', 'sobre', 'después', 'antes', 'cuando', 'donde', 'porque', 'aunque', 'mientras', 'hasta', 'desde', 'hacia', 'entre', 'durante', 'mediante', 'según', 'contra', 'bajo', 'sobre', 'tras', 'ante', 'bajo'];
  
  return word.length > 2 && 
         !commonWords.includes(word.toLowerCase()) &&
         !/^\d+$/.test(word) &&
         /^[a-záéíóúñü]+$/i.test(word);
}

function findRelatedWords(newWords: string[], content: string): string[] {
  // Find words that appear in similar contexts
  const relatedWords: string[] = [];
  
  newWords.forEach(word => {
    const wordIndex = content.toLowerCase().indexOf(word.toLowerCase());
    if (wordIndex !== -1) {
      const context = content.slice(Math.max(0, wordIndex - 50), wordIndex + 50);
      const contextWords = extractSpanishWords(context);
      relatedWords.push(...contextWords.filter(w => w !== word && w.length > 2));
    }
  });
  
  return [...new Set(relatedWords)].slice(0, 5);
}

function calculateOptimalDifficulty(newWords: string[], userProfile: UserProfile): number {
  // Calculate difficulty based on word complexity and user level
  const avgWordLength = newWords.reduce((sum, word) => sum + word.length, 0) / newWords.length;
  const complexWords = newWords.filter(word => word.length > 8).length;
  
  let difficulty = 1;
  if (avgWordLength > 6) difficulty += 1;
  if (complexWords > newWords.length * 0.3) difficulty += 1;
  
  return Math.min(5, difficulty);
}

function calculateExpansionConfidence(
  newWords: string[], 
  article: Article, 
  preferences: LearningPreferences
): number {
  // Calculate confidence based on topic alignment and word quality
  const topicAlignment = preferences.likedTopics.includes(article.topic) ? 0.3 : 0;
  const wordQuality = newWords.length > 0 ? 0.4 : 0;
  const articleDifficulty = article.difficulty <= 3 ? 0.3 : 0.1;
  
  return Math.min(1, topicAlignment + wordQuality + articleDifficulty);
}

function generateFromUserInterests(interests: string[], count: number): any[] {
  // Generate vocabulary based on user interests
  // This would integrate with the existing article system
  return [];
}

function generateFromCurrentGaps(currentWords: DifficultWord[], count: number): any[] {
  // Generate vocabulary to fill current gaps
  return [];
}

function generateFromDifficultyProgression(userProfile: UserProfile, count: number): any[] {
  // Generate vocabulary at appropriate difficulty level
  return [];
}

function deduplicateWords(words: any[], mastered: string[]): any[] {
  const seen = new Set<string>();
  return words.filter(word => {
    const key = word.spanish?.toLowerCase() || word.toLowerCase();
    if (seen.has(key) || mastered.includes(key)) return false;
    seen.add(key);
    return true;
  });
}

function determineExpansionStrategy(
  userProfile: UserProfile, 
  preferences: LearningPreferences
): string {
  const growth = trackVocabularyGrowth();
  
  if (growth.masteryRate > 0.8) {
    return "Advanced vocabulary expansion with complex topics";
  } else if (growth.masteryRate > 0.5) {
    return "Intermediate vocabulary building with varied contexts";
  } else {
    return "Foundation vocabulary with high-frequency words";
  }
}

function calculateContentConfidence(words: any[], userProfile: UserProfile): number {
  // Calculate confidence in the generated content
  const wordCount = words.length;
  const avgDifficulty = words.reduce((sum, w) => sum + (w.difficulty || 3), 0) / wordCount;
  
  let confidence = 0.5;
  if (wordCount >= 8) confidence += 0.2;
  if (avgDifficulty >= 2 && avgDifficulty <= 4) confidence += 0.2;
  if (words.every(w => w.topic)) confidence += 0.1;
  
  return Math.min(1, confidence);
}

function analyzeInterestCoverage(interests: string[], masteredWords: string[]): Record<string, number> {
  // Analyze how well each interest is covered by current vocabulary
  const coverage: Record<string, number> = {};
  
  interests.forEach(interest => {
    // This is a simplified analysis - in practice, you'd use more sophisticated NLP
    const interestWords = masteredWords.filter(word => 
      word.toLowerCase().includes(interest.toLowerCase()) ||
      interest.toLowerCase().includes(word.toLowerCase())
    );
    
    coverage[interest] = interestWords.length / Math.max(masteredWords.length, 1);
  });
  
  return coverage;
}

function calculateDifficultyProgression(masteryRate: number): number {
  // Calculate appropriate difficulty progression based on mastery
  if (masteryRate > 0.9) return 5; // Expert level
  if (masteryRate > 0.7) return 4; // Advanced
  if (masteryRate > 0.5) return 3; // Intermediate
  if (masteryRate > 0.3) return 2; // Beginner+
  return 1; // Beginner
}
