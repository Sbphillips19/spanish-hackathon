/**
 * Test Suite for Enhanced Flashcard System
 * 
 * Tests verify that the flashcard system:
 * 1. Generates fresh flashcards that never repeat known words
 * 2. Creates personalized learning sessions
 * 3. Tracks learning progress correctly
 * 4. Provides vocabulary expansion recommendations
 * 5. Analyzes learning patterns
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  generateFreshFlashcards,
  createPersonalizedSession,
  trackLearningProgress,
  getVocabularyExpansionRecommendations,
  analyzeLearningPatterns,
  processFlashcardReview,
} from '../lib/enhancedFlashcardSystem';
import type { UserProfile, LearningPreferences, FlashcardSession, EnhancedFlashcard } from '../lib/types';

// Mock the self-improving vocabulary system
vi.mock('../lib/selfImprovingVocabulary', () => ({
  generateFreshVocabularyContent: vi.fn(),
  getTrulyFreshWords: vi.fn(),
  trackVocabularyGrowth: vi.fn(),
  predictVocabularyNeeds: vi.fn(),
}));

// Mock the word filtering system
vi.mock('../lib/wordFilteringSystem', () => ({
  getMasteredWords: vi.fn(),
  markWordAsMastered: vi.fn(),
  recordWordPracticed: vi.fn(),
}));

// Mock the word difficulty tracker
vi.mock('../lib/wordDifficultyTracker', () => ({
  recordWordInteraction: vi.fn(),
}));

// Mock the spaced repetition system
vi.mock('../lib/spacedRepetition', () => ({
  calculateNextReview: vi.fn(),
}));

describe('Enhanced Flashcard System', () => {
  const mockUserProfile: UserProfile = {
    name: 'Test User',
    interests: ['technology', 'food', 'sports'],
    nativeLanguage: 'English',
    learningStyle: 'visual',
  };

  const mockPreferences: LearningPreferences = {
    likedTopics: ['technology', 'food'],
    dislikedTopics: ['politics'],
    strugglingWith: [],
    masteringQuickly: ['basic vocabulary'],
    preferredContentLength: 'medium',
  };

  const mockFreshContent = {
    newWords: [
      {
        spanish: 'tecnología',
        english: 'technology',
        context: 'La tecnología avanza rápidamente',
        difficulty: 3,
        topic: 'technology',
      },
      {
        spanish: 'comida',
        english: 'food',
        context: 'La comida es deliciosa',
        difficulty: 2,
        topic: 'food',
      },
      {
        spanish: 'deporte',
        english: 'sport',
        context: 'El deporte es saludable',
        difficulty: 2,
        topic: 'sports',
      },
    ],
    expansionStrategy: 'Intermediate vocabulary building with varied contexts',
    confidence: 0.85,
  };

  const mockGrowth = {
    totalWordsLearned: 150,
    wordsThisWeek: 12,
    masteryRate: 0.75,
    vocabularySize: 200,
    growthRate: 0.08,
  };

  const mockNeeds = {
    suggestedTopics: ['technology', 'food', 'sports'],
    difficultyProgression: 3,
    estimatedNewWords: 15,
    confidence: 0.8,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Fresh Flashcard Generation', () => {
    it('should generate fresh flashcards that never repeat known words', async () => {
      const { generateFreshVocabularyContent } = require('../lib/selfImprovingVocabulary');
      const { getMasteredWords } = require('../lib/wordFilteringSystem');
      
      generateFreshVocabularyContent.mockResolvedValue(mockFreshContent);
      getMasteredWords.mockReturnValue(['perro', 'gato', 'casa']);

      const result = await generateFreshFlashcards(
        mockUserProfile,
        mockPreferences,
        20
      );
      
      expect(result).toHaveProperty('flashcards');
      expect(result).toHaveProperty('expansionStrategy');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('newWordsCount');
      
      expect(result.flashcards).toHaveLength(3); // Based on mockFreshContent
      expect(result.expansionStrategy).toBe('Intermediate vocabulary building with varied contexts');
      expect(result.confidence).toBe(0.85);
      expect(result.newWordsCount).toBe(3);
      
      // Verify flashcards have required properties
      result.flashcards.forEach((card: EnhancedFlashcard) => {
        expect(card).toHaveProperty('id');
        expect(card).toHaveProperty('spanish');
        expect(card).toHaveProperty('english');
        expect(card).toHaveProperty('topic');
        expect(card).toHaveProperty('source');
        expect(card).toHaveProperty('difficulty');
        expect(card).toHaveProperty('context');
        expect(card).toHaveProperty('masteryLevel');
        expect(card).toHaveProperty('confidence');
      });
    });

    it('should not include mastered words in fresh flashcards', async () => {
      const { generateFreshVocabularyContent } = require('../lib/selfImprovingVocabulary');
      const { getMasteredWords } = require('../lib/wordFilteringSystem');
      
      generateFreshVocabularyContent.mockResolvedValue(mockFreshContent);
      getMasteredWords.mockReturnValue(['tecnología', 'comida', 'deporte']);

      const result = await generateFreshFlashcards(
        mockUserProfile,
        mockPreferences,
        20
      );
      
      // Should not include any mastered words
      result.flashcards.forEach((card: EnhancedFlashcard) => {
        expect(['tecnología', 'comida', 'deporte']).not.toContain(card.spanish.toLowerCase());
      });
    });

    it('should handle empty vocabulary content gracefully', async () => {
      const { generateFreshVocabularyContent } = require('../lib/selfImprovingVocabulary');
      const { getMasteredWords } = require('../lib/wordFilteringSystem');
      
      generateFreshVocabularyContent.mockResolvedValue({
        newWords: [],
        expansionStrategy: 'No new vocabulary available',
        confidence: 0.1,
      });
      getMasteredWords.mockReturnValue([]);

      const result = await generateFreshFlashcards(
        mockUserProfile,
        mockPreferences,
        20
      );
      
      expect(result.flashcards).toHaveLength(0);
      expect(result.expansionStrategy).toBe('No new vocabulary available');
      expect(result.confidence).toBe(0.1);
    });
  });

  describe('Personalized Session Creation', () => {
    it('should create personalized learning sessions', async () => {
      const { generateFreshVocabularyContent } = require('../lib/selfImprovingVocabulary');
      
      generateFreshVocabularyContent.mockResolvedValue(mockFreshContent);

      const result = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'focused'
      );
      
      expect(result).toHaveProperty('session');
      expect(result).toHaveProperty('expansionStrategy');
      expect(result).toHaveProperty('confidence');
      
      const session = result.session;
      expect(session).toHaveProperty('id');
      expect(session).toHaveProperty('startTime');
      expect(session).toHaveProperty('cards');
      expect(session).toHaveProperty('completedCards');
      expect(session).toHaveProperty('masteryAchieved');
      expect(session).toHaveProperty('newWordsLearned');
      expect(session).toHaveProperty('sessionStats');
      
      expect(session.cards).toHaveLength(3);
      expect(session.sessionStats.totalCards).toBe(3);
      expect(session.sessionStats.completed).toBe(0);
      expect(session.sessionStats.mastered).toBe(0);
      expect(session.sessionStats.newWords).toBe(3);
    });

    it('should create different session types with appropriate card counts', async () => {
      const { generateFreshVocabularyContent } = require('../lib/selfImprovingVocabulary');
      
      generateFreshVocabularyContent.mockResolvedValue(mockFreshContent);

      const quickSession = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'quick'
      );
      
      const focusedSession = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'focused'
      );
      
      const comprehensiveSession = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'comprehensive'
      );
      
      expect(quickSession.session.cards.length).toBeLessThanOrEqual(10);
      expect(focusedSession.session.cards.length).toBeLessThanOrEqual(20);
      expect(comprehensiveSession.session.cards.length).toBeLessThanOrEqual(40);
    });
  });

  describe('Learning Progress Tracking', () => {
    it('should track learning progress correctly', () => {
      const { trackVocabularyGrowth } = require('../lib/selfImprovingVocabulary');
      
      trackVocabularyGrowth.mockReturnValue(mockGrowth);

      const progress = trackLearningProgress();
      
      expect(progress).toHaveProperty('totalWordsLearned');
      expect(progress).toHaveProperty('wordsThisWeek');
      expect(progress).toHaveProperty('masteryRate');
      expect(progress).toHaveProperty('vocabularySize');
      expect(progress).toHaveProperty('growthRate');
      expect(progress).toHaveProperty('nextMilestone');
      expect(progress).toHaveProperty('recommendedActions');
      
      expect(progress.totalWordsLearned).toBe(150);
      expect(progress.wordsThisWeek).toBe(12);
      expect(progress.masteryRate).toBe(0.75);
      expect(progress.vocabularySize).toBe(200);
      expect(progress.growthRate).toBe(0.08);
      expect(typeof progress.nextMilestone).toBe('string');
      expect(Array.isArray(progress.recommendedActions)).toBe(true);
    });

    it('should calculate next milestone correctly', () => {
      const { trackVocabularyGrowth } = require('../lib/selfImprovingVocabulary');
      
      trackVocabularyGrowth.mockReturnValue({
        totalWordsLearned: 50,
        wordsThisWeek: 5,
        masteryRate: 0.6,
        vocabularySize: 80,
        growthRate: 0.1,
      });

      const progress = trackLearningProgress();
      
      expect(progress.nextMilestone).toBe('100 words');
    });

    it('should provide appropriate recommended actions', () => {
      const { trackVocabularyGrowth } = require('../lib/selfImprovingVocabulary');
      
      trackVocabularyGrowth.mockReturnValue({
        totalWordsLearned: 50,
        wordsThisWeek: 2,
        masteryRate: 0.4,
        vocabularySize: 80,
        growthRate: 0.04,
      });

      const progress = trackLearningProgress();
      
      expect(progress.recommendedActions).toContain('Focus on easier vocabulary to build confidence');
      expect(progress.recommendedActions).toContain('Increase study frequency for faster progress');
    });
  });

  describe('Vocabulary Expansion Recommendations', () => {
    it('should provide vocabulary expansion recommendations', () => {
      const { predictVocabularyNeeds } = require('../lib/selfImprovingVocabulary');
      
      predictVocabularyNeeds.mockReturnValue(mockNeeds);

      const recommendations = getVocabularyExpansionRecommendations(
        mockUserProfile,
        mockPreferences
      );
      
      expect(recommendations).toHaveProperty('recommendedTopics');
      expect(recommendations).toHaveProperty('difficultyProgression');
      expect(recommendations).toHaveProperty('estimatedNewWords');
      expect(recommendations).toHaveProperty('expansionStrategy');
      expect(recommendations).toHaveProperty('confidence');
      
      expect(recommendations.recommendedTopics).toEqual(['technology', 'food', 'sports']);
      expect(recommendations.difficultyProgression).toBe(3);
      expect(recommendations.estimatedNewWords).toBe(15);
      expect(recommendations.confidence).toBe(0.8);
    });

    it('should suggest topics from user interests', () => {
      const { predictVocabularyNeeds } = require('../lib/selfImprovingVocabulary');
      
      predictVocabularyNeeds.mockReturnValue({
        suggestedTopics: ['technology', 'food', 'sports'],
        difficultyProgression: 3,
        estimatedNewWords: 15,
        confidence: 0.8,
      });

      const recommendations = getVocabularyExpansionRecommendations(
        mockUserProfile,
        mockPreferences
      );
      
      expect(recommendations.recommendedTopics).toContain('technology');
      expect(recommendations.recommendedTopics).toContain('food');
      expect(recommendations.recommendedTopics).toContain('sports');
    });
  });

  describe('Learning Pattern Analysis', () => {
    it('should analyze learning patterns correctly', () => {
      const mockSessionHistory: FlashcardSession[] = [
        {
          id: 'session-1',
          startTime: new Date('2024-01-01'),
          endTime: new Date('2024-01-01'),
          cards: [],
          completedCards: ['card-1', 'card-2'],
          masteryAchieved: ['word-1'],
          newWordsLearned: ['word-1'],
          sessionStats: {
            totalCards: 10,
            completed: 8,
            mastered: 2,
            newWords: 3,
            averageDifficulty: 3,
            confidence: 0.8,
          },
        },
        {
          id: 'session-2',
          startTime: new Date('2024-01-02'),
          endTime: new Date('2024-01-02'),
          cards: [],
          completedCards: ['card-3', 'card-4'],
          masteryAchieved: ['word-2'],
          newWordsLearned: ['word-2'],
          sessionStats: {
            totalCards: 15,
            completed: 12,
            mastered: 3,
            newWords: 4,
            averageDifficulty: 3.5,
            confidence: 0.85,
          },
        },
      ];

      const analysis = analyzeLearningPatterns(mockUserProfile, mockSessionHistory);
      
      expect(analysis).toHaveProperty('strengths');
      expect(analysis).toHaveProperty('weaknesses');
      expect(analysis).toHaveProperty('recommendations');
      expect(analysis).toHaveProperty('optimalSessionLength');
      expect(analysis).toHaveProperty('bestLearningTimes');
      expect(analysis).toHaveProperty('difficultyProgression');
      
      expect(Array.isArray(analysis.strengths)).toBe(true);
      expect(Array.isArray(analysis.weaknesses)).toBe(true);
      expect(Array.isArray(analysis.recommendations)).toBe(true);
      expect(typeof analysis.optimalSessionLength).toBe('number');
      expect(Array.isArray(analysis.bestLearningTimes)).toBe(true);
      expect(typeof analysis.difficultyProgression).toBe('number');
    });

    it('should identify strengths and weaknesses correctly', () => {
      const mockSessionHistory: FlashcardSession[] = [
        {
          id: 'session-1',
          startTime: new Date('2024-01-01'),
          endTime: new Date('2024-01-01'),
          cards: [],
          completedCards: [],
          masteryAchieved: [],
          newWordsLearned: [],
          sessionStats: {
            totalCards: 10,
            completed: 5,
            mastered: 1,
            newWords: 2,
            averageDifficulty: 3,
            confidence: 0.3,
          },
        },
      ];

      const analysis = analyzeLearningPatterns(mockUserProfile, mockSessionHistory);
      
      expect(analysis.weaknesses).toContain('Lower mastery rate - consider adjusting difficulty');
      expect(analysis.recommendations).toContain('Try easier vocabulary to build confidence');
    });
  });

  describe('Flashcard Review Processing', () => {
    it('should process flashcard reviews correctly', () => {
      const { recordWordInteraction } = require('../lib/wordDifficultyTracker');
      const { markWordAsMastered, recordWordPracticed } = require('../lib/wordFilteringSystem');
      const { calculateNextReview } = require('../lib/spacedRepetition');
      
      recordWordInteraction.mockReturnValue([]);
      markWordAsMastered.mockReturnValue(undefined);
      recordWordPracticed.mockReturnValue(undefined);
      calculateNextReview.mockReturnValue({
        interval: 2,
        easeFactor: 2.5,
        reviewCount: 1,
        nextReview: new Date(),
      });

      const result = processFlashcardReview('card-1', 5, mockUserProfile);
      
      expect(result).toHaveProperty('updatedCard');
      expect(result).toHaveProperty('masteryAchieved');
      expect(result).toHaveProperty('newWordsLearned');
      expect(result).toHaveProperty('nextReviewDate');
      
      expect(result.masteryAchieved).toBe(true);
      expect(Array.isArray(result.newWordsLearned)).toBe(true);
      expect(result.nextReviewDate).toBeInstanceOf(Date);
    });

    it('should handle different quality ratings correctly', () => {
      const { recordWordInteraction } = require('../lib/wordDifficultyTracker');
      const { markWordAsMastered, recordWordPracticed } = require('../lib/wordFilteringSystem');
      const { calculateNextReview } = require('../lib/spacedRepetition');
      
      recordWordInteraction.mockReturnValue([]);
      markWordAsMastered.mockReturnValue(undefined);
      recordWordPracticed.mockReturnValue(undefined);
      calculateNextReview.mockReturnValue({
        interval: 1,
        easeFactor: 2.0,
        reviewCount: 1,
        nextReview: new Date(),
      });

      const highQualityResult = processFlashcardReview('card-1', 5, mockUserProfile);
      const lowQualityResult = processFlashcardReview('card-2', 1, mockUserProfile);
      
      expect(highQualityResult.masteryAchieved).toBe(true);
      expect(lowQualityResult.masteryAchieved).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('should handle missing user profiles gracefully', () => {
      const emptyProfile: UserProfile = {
        name: '',
        interests: [],
        nativeLanguage: 'English',
      };

      const recommendations = getVocabularyExpansionRecommendations(
        emptyProfile,
        mockPreferences
      );
      
      expect(recommendations).toHaveProperty('recommendedTopics');
      expect(recommendations).toHaveProperty('difficultyProgression');
      expect(recommendations).toHaveProperty('estimatedNewWords');
      expect(recommendations).toHaveProperty('expansionStrategy');
      expect(recommendations).toHaveProperty('confidence');
    });

    it('should handle empty session history gracefully', () => {
      const analysis = analyzeLearningPatterns(mockUserProfile, []);
      
      expect(analysis).toHaveProperty('strengths');
      expect(analysis).toHaveProperty('weaknesses');
      expect(analysis).toHaveProperty('recommendations');
      expect(analysis).toHaveProperty('optimalSessionLength');
      expect(analysis).toHaveProperty('bestLearningTimes');
      expect(analysis).toHaveProperty('difficultyProgression');
    });
  });

  describe('Performance Tests', () => {
    it('should handle large session histories efficiently', () => {
      const largeSessionHistory: FlashcardSession[] = Array.from({ length: 100 }, (_, i) => ({
        id: `session-${i}`,
        startTime: new Date(),
        endTime: new Date(),
        cards: [],
        completedCards: [],
        masteryAchieved: [],
        newWordsLearned: [],
        sessionStats: {
          totalCards: 20,
          completed: 15,
          mastered: 3,
          newWords: 5,
          averageDifficulty: 3,
          confidence: 0.8,
        },
      }));

      const startTime = Date.now();
      const analysis = analyzeLearningPatterns(mockUserProfile, largeSessionHistory);
      const endTime = Date.now();
      
      expect(analysis).toHaveProperty('strengths');
      expect(analysis).toHaveProperty('weaknesses');
      expect(analysis).toHaveProperty('recommendations');
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in under 1 second
    });
  });
});
