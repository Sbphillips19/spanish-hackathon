/**
 * Comprehensive Test Suite for Self-Improving Vocabulary System
 * 
 * Tests verify that the system:
 * 1. Never repeats known words
 * 2. Continuously expands vocabulary
 * 3. Tracks mastery correctly
 * 4. Generates fresh content
 * 5. Integrates with real articles
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  detectWordMastery,
  getPermanentlyMasteredWords,
  expandVocabularyFromArticle,
  generateFreshVocabularyContent,
  getTrulyFreshWords,
  trackVocabularyGrowth,
  predictVocabularyNeeds,
} from '../lib/selfImprovingVocabulary';
import { getMasteredWords, markWordAsMastered, getKnownWords, markWordAsKnown } from '../lib/wordFilteringSystem';
import { recordWordInteraction } from '../lib/wordDifficultyTracker';
import type { UserProfile, LearningPreferences, Article } from '../lib/types';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock the word difficulty tracker
vi.mock('../lib/wordDifficultyTracker', () => ({
  getDifficultWordsSorted: vi.fn(),
  recordWordInteraction: vi.fn(),
}));

// Mock the word filtering system
vi.mock('../lib/wordFilteringSystem', () => ({
  getMasteredWords: vi.fn(),
  markWordAsMastered: vi.fn(),
  getKnownWords: vi.fn(),
  markWordAsKnown: vi.fn(),
  getWordsForPractice: vi.fn(),
}));

describe('Self-Improving Vocabulary System', () => {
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

  const mockArticle: Article = {
    id: 'test-article-1',
    title: 'Tecnología en España',
    titleTranslation: 'Technology in Spain',
    content: 'Los smartphones son muy populares en España. La inteligencia artificial está creciendo rápidamente.',
    contentTranslation: 'Smartphones are very popular in Spain. Artificial intelligence is growing rapidly.',
    source: 'Test Source',
    topic: 'technology',
    difficulty: 3,
    url: 'https://example.com',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Word Mastery Detection', () => {
    it('should detect word mastery levels correctly', () => {
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      
      // Mock difficult words with different mastery levels
      getDifficultWordsSorted.mockReturnValue([
        {
          word: 'perro',
          translation: 'dog',
          timesCorrect: 8,
          timesIncorrect: 1,
          difficultyScore: 20,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['El perro es negro'],
          mastered: false,
        },
        {
          word: 'gato',
          translation: 'cat',
          timesCorrect: 3,
          timesIncorrect: 2,
          difficultyScore: 60,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['El gato es blanco'],
          mastered: false,
        },
      ]);

      expect(detectWordMastery('perro', mockUserProfile)).toBe('expert');
      expect(detectWordMastery('gato', mockUserProfile)).toBe('learning');
    });

    it('should return learning for unknown words', () => {
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      getDifficultWordsSorted.mockReturnValue([]);

      expect(detectWordMastery('unknown', mockUserProfile)).toBe('learning');
    });
  });

  describe('Permanent Mastery Tracking', () => {
    it('should get permanently mastered words', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      
      getMasteredWords.mockReturnValue(['perro', 'gato', 'casa']);
      getKnownWords.mockReturnValue(['agua', 'comida']);

      const permanentlyMastered = getPermanentlyMasteredWords();
      
      expect(permanentlyMastered).toEqual(['perro', 'gato', 'casa', 'agua', 'comida']);
    });

    it('should handle empty mastery lists', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      
      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);

      const permanentlyMastered = getPermanentlyMasteredWords();
      
      expect(permanentlyMastered).toEqual([]);
    });
  });

  describe('Vocabulary Expansion from Articles', () => {
    it('should expand vocabulary from real articles', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      
      // Mock current vocabulary
      getMasteredWords.mockReturnValue(['perro', 'gato']);
      getKnownWords.mockReturnValue(['casa']);
      getDifficultWordsSorted.mockReturnValue([
        {
          word: 'agua',
          translation: 'water',
          timesCorrect: 2,
          timesIncorrect: 1,
          difficultyScore: 40,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['El agua es clara'],
          mastered: false,
        },
      ]);

      const expansion = expandVocabularyFromArticle(mockArticle, mockUserProfile, mockPreferences);
      
      expect(expansion).toHaveProperty('newWords');
      expect(expansion).toHaveProperty('relatedWords');
      expect(expansion).toHaveProperty('difficultyLevel');
      expect(expansion).toHaveProperty('topic');
      expect(expansion).toHaveProperty('source');
      expect(expansion).toHaveProperty('confidence');
      
      expect(expansion.topic).toBe('technology');
      expect(expansion.source).toBe('article');
      expect(expansion.difficultyLevel).toBeGreaterThan(0);
      expect(expansion.difficultyLevel).toBeLessThanOrEqual(5);
    });

    it('should not include already known words in expansion', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      
      // Mock vocabulary that includes words from the article
      getMasteredWords.mockReturnValue(['smartphones', 'inteligencia']);
      getKnownWords.mockReturnValue(['artificial']);
      getDifficultWordsSorted.mockReturnValue([]);

      const expansion = expandVocabularyFromArticle(mockArticle, mockUserProfile, mockPreferences);
      
      // Should not include words that are already known
      expect(expansion.newWords).not.toContain('smartphones');
      expect(expansion.newWords).not.toContain('inteligencia');
      expect(expansion.newWords).not.toContain('artificial');
    });
  });

  describe('Fresh Vocabulary Content Generation', () => {
    it('should generate fresh vocabulary content', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordFilteringSystem');
      
      getMasteredWords.mockReturnValue(['perro', 'gato']);
      getKnownWords.mockReturnValue(['casa']);
      getDifficultWordsSorted.mockReturnValue([]);

      const freshContent = generateFreshVocabularyContent(
        mockUserProfile,
        mockPreferences,
        10
      );
      
      expect(freshContent).toHaveProperty('newWords');
      expect(freshContent).toHaveProperty('expansionStrategy');
      expect(freshContent).toHaveProperty('confidence');
      
      expect(freshContent.newWords).toHaveLength(10);
      expect(freshContent.confidence).toBeGreaterThan(0);
      expect(freshContent.confidence).toBeLessThanOrEqual(1);
    });

    it('should not include mastered words in fresh content', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordFilteringSystem');
      
      getMasteredWords.mockReturnValue(['perro', 'gato', 'casa']);
      getKnownWords.mockReturnValue(['agua']);
      getDifficultWordsSorted.mockReturnValue([]);

      const freshContent = generateFreshVocabularyContent(
        mockUserProfile,
        mockPreferences,
        5
      );
      
      // Should not include any mastered words
      freshContent.newWords.forEach(word => {
        expect(['perro', 'gato', 'casa', 'agua']).not.toContain(word.spanish.toLowerCase());
      });
    });
  });

  describe('Truly Fresh Words Filtering', () => {
    it('should filter out mastered and known words', () => {
      const { getWordsForPractice } = require('../lib/wordFilteringSystem');
      const { getMasteredWords } = require('../lib/wordFilteringSystem');
      
      // Mock words for practice
      getWordsForPractice.mockReturnValue([
        {
          word: 'nuevo',
          translation: 'new',
          timesCorrect: 1,
          timesIncorrect: 2,
          difficultyScore: 70,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['Es un día nuevo'],
          mastered: false,
        },
        {
          word: 'viejo',
          translation: 'old',
          timesCorrect: 2,
          timesIncorrect: 1,
          difficultyScore: 50,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['El libro es viejo'],
          mastered: false,
        },
      ]);
      
      getMasteredWords.mockReturnValue(['perro', 'gato']);

      const freshWords = getTrulyFreshWords({
        excludeMastered: true,
        excludeKnown: true,
        excludeRecentlyPracticed: true,
      });
      
      expect(freshWords).toHaveLength(2);
      expect(freshWords[0].word).toBe('nuevo');
      expect(freshWords[1].word).toBe('viejo');
    });

    it('should filter by topic when specified', () => {
      const { getWordsForPractice } = require('../lib/wordFilteringSystem');
      const { getMasteredWords } = require('../lib/wordFilteringSystem');
      
      getWordsForPractice.mockReturnValue([
        {
          word: 'tecnología',
          translation: 'technology',
          timesCorrect: 1,
          timesIncorrect: 1,
          difficultyScore: 60,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['La tecnología avanza'],
          mastered: false,
        },
        {
          word: 'comida',
          translation: 'food',
          timesCorrect: 1,
          timesIncorrect: 1,
          difficultyScore: 40,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['La comida es rica'],
          mastered: false,
        },
      ]);
      
      getMasteredWords.mockReturnValue([]);

      const freshWords = getTrulyFreshWords({
        excludeMastered: true,
        excludeKnown: true,
        excludeRecentlyPracticed: true,
        topic: 'technology',
      });
      
      expect(freshWords).toHaveLength(1);
      expect(freshWords[0].word).toBe('tecnología');
    });
  });

  describe('Vocabulary Growth Tracking', () => {
    it('should track vocabulary growth correctly', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordFilteringSystem');
      
      getMasteredWords.mockReturnValue(['perro', 'gato', 'casa']);
      getKnownWords.mockReturnValue(['agua', 'comida']);
      getDifficultWordsSorted.mockReturnValue([
        {
          word: 'nuevo',
          translation: 'new',
          timesCorrect: 1,
          timesIncorrect: 2,
          difficultyScore: 70,
          lastEncountered: new Date(),
          firstEncountered: new Date(),
          context: ['Es un día nuevo'],
          mastered: false,
        },
      ]);

      const growth = trackVocabularyGrowth();
      
      expect(growth).toHaveProperty('totalWordsLearned');
      expect(growth).toHaveProperty('wordsThisWeek');
      expect(growth).toHaveProperty('masteryRate');
      expect(growth).toHaveProperty('vocabularySize');
      expect(growth).toHaveProperty('growthRate');
      
      expect(growth.totalWordsLearned).toBe(5); // 3 mastered + 2 known
      expect(growth.vocabularySize).toBe(6); // 5 learned + 1 current
      expect(growth.masteryRate).toBeGreaterThan(0);
      expect(growth.masteryRate).toBeLessThanOrEqual(1);
    });
  });

  describe('Vocabulary Needs Prediction', () => {
    it('should predict vocabulary needs based on user profile', () => {
      const needs = predictVocabularyNeeds(mockUserProfile, mockPreferences);
      
      expect(needs).toHaveProperty('suggestedTopics');
      expect(needs).toHaveProperty('difficultyProgression');
      expect(needs).toHaveProperty('estimatedNewWords');
      expect(needs).toHaveProperty('confidence');
      
      expect(Array.isArray(needs.suggestedTopics)).toBe(true);
      expect(needs.difficultyProgression).toBeGreaterThan(0);
      expect(needs.difficultyProgression).toBeLessThanOrEqual(5);
      expect(needs.estimatedNewWords).toBeGreaterThan(0);
      expect(needs.confidence).toBeGreaterThan(0);
      expect(needs.confidence).toBeLessThanOrEqual(1);
    });

    it('should suggest topics from user interests', () => {
      const needs = predictVocabularyNeeds(mockUserProfile, mockPreferences);
      
      // Should suggest topics from user interests
      expect(needs.suggestedTopics).toContain('technology');
      expect(needs.suggestedTopics).toContain('food');
      expect(needs.suggestedTopics).toContain('sports');
    });
  });

  describe('Integration with Real Articles', () => {
    it('should work with real article content', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      
      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);

      const expansion = expandVocabularyFromArticle(mockArticle, mockUserProfile, mockPreferences);
      
      expect(expansion.topic).toBe('technology');
      expect(expansion.source).toBe('article');
      expect(expansion.newWords.length).toBeGreaterThan(0);
      
      // Should extract words from the article content
      const articleWords = ['smartphones', 'inteligencia', 'artificial', 'creciendo', 'rápidamente'];
      const foundWords = expansion.newWords.filter(word => 
        articleWords.some(articleWord => 
          word.toLowerCase().includes(articleWord.toLowerCase())
        )
      );
      
      expect(foundWords.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle empty user profiles gracefully', () => {
      const emptyProfile: UserProfile = {
        name: '',
        interests: [],
        nativeLanguage: 'English',
      };

      const needs = predictVocabularyNeeds(emptyProfile, mockPreferences);
      
      expect(needs).toHaveProperty('suggestedTopics');
      expect(needs).toHaveProperty('difficultyProgression');
      expect(needs).toHaveProperty('estimatedNewWords');
      expect(needs).toHaveProperty('confidence');
    });

    it('should handle missing preferences gracefully', () => {
      const emptyPreferences: LearningPreferences = {
        likedTopics: [],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };

      const needs = predictVocabularyNeeds(mockUserProfile, emptyPreferences);
      
      expect(needs).toHaveProperty('suggestedTopics');
      expect(needs).toHaveProperty('difficultyProgression');
      expect(needs).toHaveProperty('estimatedNewWords');
      expect(needs).toHaveProperty('confidence');
    });
  });

  describe('Performance Tests', () => {
    it('should handle large vocabulary sets efficiently', () => {
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordFilteringSystem');
      
      // Mock large vocabulary sets
      const largeMasteredSet = Array.from({ length: 1000 }, (_, i) => `word${i}`);
      const largeKnownSet = Array.from({ length: 500 }, (_, i) => `known${i}`);
      const largeLearningSet = Array.from({ length: 200 }, (_, i) => ({
        word: `learning${i}`,
        translation: `translation${i}`,
        timesCorrect: 1,
        timesIncorrect: 1,
        difficultyScore: 50,
        lastEncountered: new Date(),
        firstEncountered: new Date(),
        context: [`context${i}`],
        mastered: false,
      }));
      
      getMasteredWords.mockReturnValue(largeMasteredSet);
      getKnownWords.mockReturnValue(largeKnownSet);
      getDifficultWordsSorted.mockReturnValue(largeLearningSet);

      const startTime = Date.now();
      const growth = trackVocabularyGrowth();
      const endTime = Date.now();
      
      expect(growth).toHaveProperty('totalWordsLearned');
      expect(growth.totalWordsLearned).toBe(1500); // 1000 mastered + 500 known
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in under 1 second
    });
  });
});
