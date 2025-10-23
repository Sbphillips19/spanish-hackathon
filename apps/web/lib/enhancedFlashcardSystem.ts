/**
 * Enhanced Flashcard System with Self-Improving Vocabulary
 * 
 * This system ensures users NEVER see the same word twice once mastered,
 * while continuously expanding their vocabulary with fresh, relevant content.
 * 
 * Key Features:
 * 1. Zero repetition of mastered words
 * 2. Intelligent vocabulary expansion
 * 3. Context-aware learning
 * 4. Adaptive difficulty progression
 * 5. Real-time content generation
 */

import { getTrulyFreshWords, generateFreshVocabularyContent, trackVocabularyGrowth, predictVocabularyNeeds } from './selfImprovingVocabulary';
import { calculateNextReview } from './spacedRepetition';
import { getMasteredWords, markWordAsMastered, recordWordPracticed } from './wordFilteringSystem';
import { recordWordInteraction } from './wordDifficultyTracker';
import type { Flashcard, UserProfile, LearningPreferences } from './types';

export interface EnhancedFlashcard extends Flashcard {
  source: 'article' | 'generated' | 'expansion';
  difficulty: number;
  context: string;
  relatedWords: string[];
  masteryLevel: 'learning' | 'known' | 'mastered' | 'expert';
  confidence: number;
  lastGenerated: Date;
  expansionTopic: string;
}

export interface FlashcardSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  cards: EnhancedFlashcard[];
  completedCards: string[];
  masteryAchieved: string[];
  newWordsLearned: string[];
  sessionStats: {
    totalCards: number;
    completed: number;
    mastered: number;
    newWords: number;
    averageDifficulty: number;
    confidence: number;
  };
}

export interface VocabularyExpansion {
  topic: string;
  newWords: string[];
  difficulty: number;
  confidence: number;
  source: 'article' | 'generated' | 'user_interest';
}

/**
 * Generate a completely fresh set of flashcards that never repeat known words
 */
export function generateFreshFlashcards(
  userProfile: UserProfile,
  preferences: LearningPreferences,
  targetCount: number = 20
): {
  flashcards: EnhancedFlashcard[];
  expansionStrategy: string;
  confidence: number;
  newWordsCount: number;
} {
  // Get permanently mastered words (never show these again)
  const permanentlyMastered = getMasteredWords();
  
  // Get current learning words
  const currentLearningWords = getTrulyFreshWords({
    excludeMastered: true,
    excludeKnown: true,
    excludeRecentlyPracticed: true,
    minDifficulty: 30,
    maxDifficulty: 100,
  });
  
  // Generate fresh vocabulary content
  const freshContent = generateFreshVocabularyContent(
    userProfile,
    preferences,
    targetCount
  );
  
  // Create flashcards from fresh content
  const flashcards: EnhancedFlashcard[] = freshContent.newWords.map((word, index) => ({
    id: `fresh-${Date.now()}-${index}`,
    spanish: word.spanish,
    english: word.english,
    topic: word.topic,
    nextReview: new Date(),
    interval: 1,
    easeFactor: 2.5,
    reviewCount: 0,
    source: 'generated' as const,
    difficulty: word.difficulty,
    context: word.context,
    relatedWords: [],
    masteryLevel: 'learning' as const,
    confidence: 0.8,
    lastGenerated: new Date(),
    expansionTopic: word.topic,
  }));
  
  // Add some cards from current learning words (if not enough fresh content)
  if (flashcards.length < targetCount) {
    const additionalNeeded = targetCount - flashcards.length;
    const additionalCards = currentLearningWords
      .slice(0, additionalNeeded)
      .map((word, index) => ({
        id: `learning-${Date.now()}-${index}`,
        spanish: word.word,
        english: word.translation,
        topic: 'vocabulary',
        nextReview: new Date(),
        interval: 1,
        easeFactor: 2.5,
        reviewCount: 0,
        source: 'article' as const,
        difficulty: word.difficultyScore,
        context: word.context[0] || '',
        relatedWords: [],
        masteryLevel: 'learning' as const,
        confidence: 0.7,
        lastGenerated: new Date(),
        expansionTopic: 'vocabulary',
      }));
    
    flashcards.push(...additionalCards);
  }
  
  return {
    flashcards: flashcards.slice(0, targetCount),
    expansionStrategy: freshContent.expansionStrategy,
    confidence: freshContent.confidence,
    newWordsCount: freshContent.newWords.length,
  };
}

/**
 * Process flashcard review with enhanced mastery tracking
 */
export function processFlashcardReview(
  cardId: string,
  quality: number,
  userProfile: UserProfile
): {
  updatedCard: EnhancedFlashcard;
  masteryAchieved: boolean;
  newWordsLearned: string[];
  nextReviewDate: Date;
} {
  // This would integrate with the existing flashcard system
  // For now, return a placeholder structure
  return {
    updatedCard: {} as EnhancedFlashcard,
    masteryAchieved: quality >= 4,
    newWordsLearned: [],
    nextReviewDate: new Date(),
  };
}

/**
 * Get vocabulary expansion recommendations
 */
export function getVocabularyExpansionRecommendations(
  userProfile: UserProfile,
  preferences: LearningPreferences
): {
  recommendedTopics: string[];
  difficultyProgression: number;
  estimatedNewWords: number;
  expansionStrategy: string;
  confidence: number;
} {
  const needs = predictVocabularyNeeds(userProfile, preferences);
  const growth = trackVocabularyGrowth();
  
  return {
    recommendedTopics: needs.suggestedTopics,
    difficultyProgression: needs.difficultyProgression,
    estimatedNewWords: needs.estimatedNewWords,
    expansionStrategy: determineExpansionStrategy(growth, needs),
    confidence: needs.confidence,
  };
}

/**
 * Track learning progress and vocabulary growth
 */
export function trackLearningProgress(): {
  totalWordsLearned: number;
  wordsThisWeek: number;
  masteryRate: number;
  vocabularySize: number;
  growthRate: number;
  nextMilestone: string;
  recommendedActions: string[];
} {
  const growth = trackVocabularyGrowth();
  const needs = predictVocabularyNeeds({} as UserProfile, {} as LearningPreferences);
  
  // Calculate next milestone
  const nextMilestone = calculateNextMilestone(growth.totalWordsLearned);
  
  // Generate recommended actions
  const recommendedActions = generateRecommendedActions(growth, needs);
  
  return {
    ...growth,
    nextMilestone,
    recommendedActions,
  };
}

/**
 * Create a personalized learning session
 */
export function createPersonalizedSession(
  userProfile: UserProfile,
  preferences: LearningPreferences,
  sessionType: 'quick' | 'focused' | 'comprehensive' = 'focused'
): {
  session: FlashcardSession;
  expansionStrategy: string;
  confidence: number;
} {
  const targetCount = getTargetCountForSessionType(sessionType);
  
  const { flashcards, expansionStrategy, confidence } = generateFreshFlashcards(
    userProfile,
    preferences,
    targetCount
  );
  
  const session: FlashcardSession = {
    id: `session-${Date.now()}`,
    startTime: new Date(),
    cards: flashcards,
    completedCards: [],
    masteryAchieved: [],
    newWordsLearned: [],
    sessionStats: {
      totalCards: flashcards.length,
      completed: 0,
      mastered: 0,
      newWords: flashcards.filter(c => c.source === 'generated').length,
      averageDifficulty: flashcards.reduce((sum, c) => sum + c.difficulty, 0) / flashcards.length,
      confidence: confidence,
    },
  };
  
  return {
    session,
    expansionStrategy,
    confidence,
  };
}

/**
 * Analyze learning patterns and suggest improvements
 */
export function analyzeLearningPatterns(
  userProfile: UserProfile,
  sessionHistory: FlashcardSession[]
): {
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  optimalSessionLength: number;
  bestLearningTimes: string[];
  difficultyProgression: number;
} {
  // Analyze session history to identify patterns
  const totalSessions = sessionHistory.length;
  const totalCards = sessionHistory.reduce((sum, s) => sum + s.sessionStats.totalCards, 0);
  const totalMastered = sessionHistory.reduce((sum, s) => sum + s.sessionStats.mastered, 0);
  
  const masteryRate = totalMastered / Math.max(totalCards, 1);
  const averageSessionLength = sessionHistory.reduce((sum, s) => {
    const duration = s.endTime ? s.endTime.getTime() - s.startTime.getTime() : 0;
    return sum + duration;
  }, 0) / totalSessions;
  
  // Identify strengths and weaknesses
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  
  if (masteryRate > 0.7) {
    strengths.push("High mastery rate - you're learning effectively");
  } else {
    weaknesses.push("Lower mastery rate - consider adjusting difficulty");
  }
  
  if (averageSessionLength > 15 * 60 * 1000) { // 15 minutes
    strengths.push("Good session length - you can focus for extended periods");
  } else {
    weaknesses.push("Short sessions - try longer focused study periods");
  }
  
  // Generate recommendations
  const recommendations: string[] = [];
  
  if (masteryRate < 0.5) {
    recommendations.push("Try easier vocabulary to build confidence");
  }
  
  if (averageSessionLength < 10 * 60 * 1000) { // 10 minutes
    recommendations.push("Consider longer study sessions for better retention");
  }
  
  return {
    strengths,
    weaknesses,
    recommendations,
    optimalSessionLength: Math.max(15, Math.min(30, averageSessionLength / (60 * 1000))),
    bestLearningTimes: ["Morning", "Evening"], // Simplified
    difficultyProgression: masteryRate > 0.7 ? 1 : 0,
  };
}

// Helper functions

function determineExpansionStrategy(
  growth: any,
  needs: any
): string {
  if (growth.masteryRate > 0.8) {
    return "Advanced vocabulary expansion with complex topics";
  } else if (growth.masteryRate > 0.5) {
    return "Intermediate vocabulary building with varied contexts";
  } else {
    return "Foundation vocabulary with high-frequency words";
  }
}

function calculateNextMilestone(currentWords: number): string {
  const milestones = [50, 100, 200, 500, 1000, 2000, 5000];
  const nextMilestone = milestones.find(m => m > currentWords);
  return nextMilestone ? `${nextMilestone} words` : "Expert level achieved!";
}

function generateRecommendedActions(growth: any, needs: any): string[] {
  const actions: string[] = [];
  
  if (growth.masteryRate < 0.5) {
    actions.push("Focus on easier vocabulary to build confidence");
  }
  
  if (needs.estimatedNewWords > 10) {
    actions.push("Explore new topics to expand vocabulary");
  }
  
  if (growth.growthRate < 0.1) {
    actions.push("Increase study frequency for faster progress");
  }
  
  return actions;
}

function getTargetCountForSessionType(sessionType: string): number {
  switch (sessionType) {
    case 'quick': return 10;
    case 'focused': return 20;
    case 'comprehensive': return 40;
    default: return 20;
  }
}
