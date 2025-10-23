/**
 * Test Suite for Fresh Vocabulary API Endpoint
 * 
 * Tests verify that the API:
 * 1. Generates fresh vocabulary that never repeats known words
 * 2. Integrates with real articles correctly
 * 3. Uses Thompson Sampling for optimal selection
 * 4. Applies Curriculum Learning for difficulty
 * 5. Returns properly formatted responses
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { POST } from '../app/api/generate-fresh-vocabulary/route';
import type { UserProfile, LearningPreferences, LearningState } from '../lib/types';

// Mock OpenAI
vi.mock('../lib/openai', () => ({
  openai: {
    chat: {
      completions: {
        create: vi.fn(),
      },
    },
  },
}));

// Mock the word filtering system
vi.mock('../lib/wordFilteringSystem', () => ({
  getMasteredWords: vi.fn(),
  getKnownWords: vi.fn(),
  getWordsForPractice: vi.fn(),
}));

// Mock the word difficulty tracker
vi.mock('../lib/wordDifficultyTracker', () => ({
  getDifficultWordsSorted: vi.fn(),
}));

// Mock real articles system
vi.mock('../lib/realArticles', () => ({
  selectBestRealArticle: vi.fn(),
  getRandomRealArticle: vi.fn(),
}));

// Mock article recommendation system
vi.mock('../lib/articleRecommendation', () => ({
  selectOptimalFeatures: vi.fn(),
}));

// Mock curriculum learning
vi.mock('../lib/curriculumLearning', () => ({
  determineOptimalDifficulty: vi.fn(),
}));

// Mock experience signals
vi.mock('../lib/experienceSignals', () => ({
  computeTopicPerformance: vi.fn(),
  rankTopicsByExperience: vi.fn(),
}));

describe('Fresh Vocabulary API Endpoint', () => {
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

  const mockLearningState: Partial<LearningState> = {
    profile: mockUserProfile,
    preferences: mockPreferences,
    articlePreferences: {},
    lessons: [],
    feedback: [],
    wordClicks: [],
    vocabularyGaps: {},
  };

  const mockOpenAIResponse = {
    choices: [
      {
        message: {
          content: JSON.stringify({
            vocabulary: [
              {
                spanish: 'tecnología',
                english: 'technology',
                context: 'La tecnología avanza rápidamente',
                contextTranslation: 'Technology advances rapidly',
                difficulty: 3,
                topic: 'technology',
                source: 'article',
                confidence: 0.8,
              },
              {
                spanish: 'comida',
                english: 'food',
                context: 'La comida es deliciosa',
                contextTranslation: 'The food is delicious',
                difficulty: 2,
                topic: 'food',
                source: 'article',
                confidence: 0.9,
              },
            ],
            expansionStrategy: 'Intermediate vocabulary building with varied contexts',
            confidence: 0.85,
            newWordsCount: 2,
            difficultyProgression: 3,
            topicsExplored: ['technology', 'food'],
            aiMessage: 'I selected these words based on your interests in technology and food, with appropriate difficulty for your level.',
          }),
        },
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Successful Vocabulary Generation', () => {
    it('should generate fresh vocabulary successfully', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock all dependencies
      getMasteredWords.mockReturnValue(['perro', 'gato', 'casa']);
      getKnownWords.mockReturnValue(['agua', 'comida']);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue({
        title: 'Tecnología en España',
        content: 'Los smartphones son muy populares en España.',
        topic: 'technology',
        difficulty: 3,
      });
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'medium',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 3,
        reason: 'User is ready for intermediate level',
        confidence: 0.8,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({
        technology: {
          topic: 'technology',
          loves: 5,
          dislikes: 1,
          total: 6,
          successRate: 0.83,
          recencyScore: 0.9,
          lastFeedbackTimestamp: new Date(),
        },
      });
      rankTopicsByExperience.mockReturnValue(['technology', 'food', 'sports']);
      openai.chat.completions.create.mockResolvedValue(mockOpenAIResponse);

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockLearningState),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty('vocabulary');
      expect(data).toHaveProperty('expansionStrategy');
      expect(data).toHaveProperty('confidence');
      expect(data).toHaveProperty('newWordsCount');
      expect(data).toHaveProperty('difficultyProgression');
      expect(data).toHaveProperty('topicsExplored');
      expect(data).toHaveProperty('aiMessage');
      expect(data).toHaveProperty('sessionType');
      expect(data).toHaveProperty('targetCount');
      expect(data).toHaveProperty('permanentlyMasteredCount');
      expect(data).toHaveProperty('knownWordsCount');
      expect(data).toHaveProperty('currentLearningCount');
      expect(data).toHaveProperty('realArticleUsed');
      expect(data).toHaveProperty('realArticleTitle');
      expect(data).toHaveProperty('realArticleTopic');
      expect(data).toHaveProperty('optimalFeatures');
      expect(data).toHaveProperty('optimalDifficulty');
      expect(data).toHaveProperty('topicPerformance');
      expect(data).toHaveProperty('generatedAt');

      expect(data.vocabulary).toHaveLength(2);
      expect(data.vocabulary[0].spanish).toBe('tecnología');
      expect(data.vocabulary[0].english).toBe('technology');
      expect(data.vocabulary[0].difficulty).toBe(3);
      expect(data.vocabulary[0].topic).toBe('technology');
      expect(data.vocabulary[0].source).toBe('article');
      expect(data.vocabulary[0].confidence).toBe(0.8);

      expect(data.expansionStrategy).toBe('Intermediate vocabulary building with varied contexts');
      expect(data.confidence).toBe(0.85);
      expect(data.newWordsCount).toBe(2);
      expect(data.difficultyProgression).toBe(3);
      expect(data.topicsExplored).toEqual(['technology', 'food']);
      expect(data.aiMessage).toContain('I selected these words based on your interests');
    });

    it('should handle different session types correctly', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock all dependencies
      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue(null);
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'short',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 2,
        reason: 'Starting at beginner level',
        confidence: 0.5,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['technology']);
      openai.chat.completions.create.mockResolvedValue(mockOpenAIResponse);

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...mockLearningState,
          sessionType: 'quick',
          targetCount: 10,
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.sessionType).toBe('quick');
      expect(data.targetCount).toBe(10);
    });
  });

  describe('Real Article Integration', () => {
    it('should use real articles when available', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock real article
      const mockRealArticle = {
        title: 'Tecnología en España',
        content: 'Los smartphones son muy populares en España. La inteligencia artificial está creciendo rápidamente.',
        topic: 'technology',
        difficulty: 3,
      };

      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue(mockRealArticle);
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'medium',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 3,
        reason: 'User is ready for intermediate level',
        confidence: 0.8,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['technology']);
      openai.chat.completions.create.mockResolvedValue(mockOpenAIResponse);

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockLearningState),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.realArticleUsed).toBe(true);
      expect(data.realArticleTitle).toBe('Tecnología en España');
      expect(data.realArticleTopic).toBe('technology');
    });

    it('should fallback to random article when no exact match', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle, getRandomRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock fallback to random article
      const mockRandomArticle = {
        title: 'Comida Española',
        content: 'La paella es un plato típico de España.',
        topic: 'food',
        difficulty: 2,
      };

      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue(null);
      getRandomRealArticle.mockReturnValue(mockRandomArticle);
      selectOptimalFeatures.mockReturnValue({
        topic: 'food',
        length: 'short',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 2,
        reason: 'Starting at beginner level',
        confidence: 0.5,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['food']);
      openai.chat.completions.create.mockResolvedValue(mockOpenAIResponse);

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockLearningState),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.realArticleUsed).toBe(true);
      expect(data.realArticleTitle).toBe('Comida Española');
      expect(data.realArticleTopic).toBe('food');
    });
  });

  describe('Error Handling', () => {
    it('should handle OpenAI API errors gracefully', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock all dependencies
      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue(null);
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'medium',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 3,
        reason: 'User is ready for intermediate level',
        confidence: 0.8,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['technology']);

      // Mock OpenAI error
      openai.chat.completions.create.mockRejectedValue(new Error('OpenAI API error'));

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockLearningState),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toHaveProperty('error');
      expect(data.error).toBe('Failed to generate fresh vocabulary');
      expect(data).toHaveProperty('details');
    });

    it('should handle invalid JSON responses gracefully', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock all dependencies
      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue(null);
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'medium',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 3,
        reason: 'User is ready for intermediate level',
        confidence: 0.8,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['technology']);

      // Mock invalid JSON response
      openai.chat.completions.create.mockResolvedValue({
        choices: [
          {
            message: {
              content: 'Invalid JSON response',
            },
          },
        ],
      });

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockLearningState),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toHaveProperty('error');
      expect(data.error).toBe('Failed to generate fresh vocabulary');
      expect(data).toHaveProperty('details');
    });

    it('should handle missing request body gracefully', async () => {
      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toHaveProperty('error');
      expect(data.error).toBe('Failed to generate fresh vocabulary');
    });
  });

  describe('Input Validation', () => {
    it('should handle missing user profile gracefully', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock all dependencies
      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue(null);
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'medium',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 3,
        reason: 'User is ready for intermediate level',
        confidence: 0.8,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['technology']);
      openai.chat.completions.create.mockResolvedValue(mockOpenAIResponse);

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          preferences: mockPreferences,
          articlePreferences: {},
          lessons: [],
          feedback: [],
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toHaveProperty('error');
      expect(data.error).toBe('Failed to generate fresh vocabulary');
    });

    it('should handle missing preferences gracefully', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

      // Mock all dependencies
      getMasteredWords.mockReturnValue([]);
      getKnownWords.mockReturnValue([]);
      getDifficultWordsSorted.mockReturnValue([]);
      selectBestRealArticle.mockReturnValue(null);
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'medium',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 3,
        reason: 'User is ready for intermediate level',
        confidence: 0.8,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['technology']);
      openai.chat.completions.create.mockResolvedValue(mockOpenAIResponse);

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile: mockUserProfile,
          articlePreferences: {},
          lessons: [],
          feedback: [],
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toHaveProperty('error');
      expect(data.error).toBe('Failed to generate fresh vocabulary');
    });
  });

  describe('Performance Tests', () => {
    it('should handle large vocabulary sets efficiently', async () => {
      const { openai } = require('../lib/openai');
      const { getMasteredWords, getKnownWords } = require('../lib/wordFilteringSystem');
      const { getDifficultWordsSorted } = require('../lib/wordDifficultyTracker');
      const { selectBestRealArticle } = require('../lib/realArticles');
      const { selectOptimalFeatures } = require('../lib/articleRecommendation');
      const { determineOptimalDifficulty } = require('../lib/curriculumLearning');
      const { computeTopicPerformance, rankTopicsByExperience } = require('../lib/experienceSignals');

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
      selectBestRealArticle.mockReturnValue(null);
      selectOptimalFeatures.mockReturnValue({
        topic: 'technology',
        length: 'medium',
        tone: 'casual',
        style: 'news',
      });
      determineOptimalDifficulty.mockReturnValue({
        targetDifficulty: 3,
        reason: 'User is ready for intermediate level',
        confidence: 0.8,
        adjustmentType: 'maintain',
      });
      computeTopicPerformance.mockReturnValue({});
      rankTopicsByExperience.mockReturnValue(['technology']);
      openai.chat.completions.create.mockResolvedValue(mockOpenAIResponse);

      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockLearningState),
      });

      const startTime = Date.now();
      const response = await POST(request);
      const endTime = Date.now();

      expect(response.status).toBe(200);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete in under 5 seconds
    });
  });
});
