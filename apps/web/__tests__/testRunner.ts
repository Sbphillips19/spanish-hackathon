/**
 * Comprehensive Test Runner for Self-Improving Vocabulary System
 * 
 * This test runner verifies the entire system works correctly:
 * 1. Unit tests for all components
 * 2. Integration tests for API endpoints
 * 3. End-to-end tests for complete user flows
 * 4. Performance tests for large datasets
 * 5. Error handling tests for edge cases
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { runTests } from 'vitest/runner';

// Import all test modules
import './selfImprovingVocabulary.test';
import './enhancedFlashcardSystem.test';
import './generate-fresh-vocabulary.test';

describe('Complete Self-Improving Vocabulary System Test Suite', () => {
  describe('System Integration Tests', () => {
    it('should integrate all components correctly', async () => {
      // Test that all components work together
      const { generateFreshVocabularyContent } = await import('../lib/selfImprovingVocabulary');
      const { createPersonalizedSession } = await import('../lib/enhancedFlashcardSystem');
      
      // Mock dependencies
      vi.mock('../lib/wordFilteringSystem', () => ({
        getMasteredWords: vi.fn().mockReturnValue(['perro', 'gato']),
        getKnownWords: vi.fn().mockReturnValue(['casa']),
        getWordsForPractice: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/wordDifficultyTracker', () => ({
        getDifficultWordsSorted: vi.fn().mockReturnValue([]),
        recordWordInteraction: vi.fn(),
      }));
      
      const mockUserProfile = {
        name: 'Test User',
        interests: ['technology', 'food'],
        nativeLanguage: 'English',
        learningStyle: 'visual',
      };
      
      const mockPreferences = {
        likedTopics: ['technology'],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };
      
      // Test vocabulary generation
      const vocabulary = await generateFreshVocabularyContent(
        mockUserProfile,
        mockPreferences,
        10
      );
      
      expect(vocabulary).toHaveProperty('newWords');
      expect(vocabulary).toHaveProperty('expansionStrategy');
      expect(vocabulary).toHaveProperty('confidence');
      
      // Test session creation
      const session = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'focused'
      );
      
      expect(session).toHaveProperty('session');
      expect(session).toHaveProperty('expansionStrategy');
      expect(session).toHaveProperty('confidence');
    });

    it('should handle real article integration correctly', async () => {
      // Test that the system works with real articles
      const { expandVocabularyFromArticle } = await import('../lib/selfImprovingVocabulary');
      
      const mockArticle = {
        id: 'test-article',
        title: 'Tecnología en España',
        titleTranslation: 'Technology in Spain',
        content: 'Los smartphones son muy populares en España. La inteligencia artificial está creciendo rápidamente.',
        contentTranslation: 'Smartphones are very popular in Spain. Artificial intelligence is growing rapidly.',
        source: 'Test Source',
        topic: 'technology',
        difficulty: 3,
        url: 'https://example.com',
      };
      
      const mockUserProfile = {
        name: 'Test User',
        interests: ['technology'],
        nativeLanguage: 'English',
        learningStyle: 'visual',
      };
      
      const mockPreferences = {
        likedTopics: ['technology'],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };
      
      // Mock dependencies
      vi.mock('../lib/wordFilteringSystem', () => ({
        getMasteredWords: vi.fn().mockReturnValue([]),
        getKnownWords: vi.fn().mockReturnValue([]),
        getWordsForPractice: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/wordDifficultyTracker', () => ({
        getDifficultWordsSorted: vi.fn().mockReturnValue([]),
      }));
      
      const expansion = await expandVocabularyFromArticle(
        mockArticle,
        mockUserProfile,
        mockPreferences
      );
      
      expect(expansion).toHaveProperty('newWords');
      expect(expansion).toHaveProperty('relatedWords');
      expect(expansion).toHaveProperty('difficultyLevel');
      expect(expansion).toHaveProperty('topic');
      expect(expansion).toHaveProperty('source');
      expect(expansion).toHaveProperty('confidence');
      
      expect(expansion.topic).toBe('technology');
      expect(expansion.source).toBe('article');
    });
  });

  describe('End-to-End User Flow Tests', () => {
    it('should complete a full learning session without repeating words', async () => {
      // Test the complete user flow from start to finish
      const { createPersonalizedSession } = await import('../lib/enhancedFlashcardSystem');
      const { trackLearningProgress } = await import('../lib/enhancedFlashcardSystem');
      
      const mockUserProfile = {
        name: 'Test User',
        interests: ['technology', 'food'],
        nativeLanguage: 'English',
        learningStyle: 'visual',
      };
      
      const mockPreferences = {
        likedTopics: ['technology', 'food'],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };
      
      // Mock dependencies
      vi.mock('../lib/wordFilteringSystem', () => ({
        getMasteredWords: vi.fn().mockReturnValue(['perro', 'gato']),
        getKnownWords: vi.fn().mockReturnValue(['casa']),
        getWordsForPractice: vi.fn().mockReturnValue([]),
        markWordAsMastered: vi.fn(),
        recordWordPracticed: vi.fn(),
      }));
      
      vi.mock('../lib/wordDifficultyTracker', () => ({
        getDifficultWordsSorted: vi.fn().mockReturnValue([]),
        recordWordInteraction: vi.fn(),
      }));
      
      vi.mock('../lib/selfImprovingVocabulary', () => ({
        generateFreshVocabularyContent: vi.fn().mockResolvedValue({
          newWords: [
            {
              spanish: 'tecnología',
              english: 'technology',
              context: 'La tecnología avanza',
              difficulty: 3,
              topic: 'technology',
            },
            {
              spanish: 'comida',
              english: 'food',
              context: 'La comida es rica',
              difficulty: 2,
              topic: 'food',
            },
          ],
          expansionStrategy: 'Intermediate vocabulary building',
          confidence: 0.8,
        }),
      }));
      
      // Create a learning session
      const session = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'focused'
      );
      
      expect(session.session.cards).toHaveLength(2);
      expect(session.session.cards[0].spanish).toBe('tecnología');
      expect(session.session.cards[1].spanish).toBe('comida');
      
      // Verify no mastered words are included
      const masteredWords = ['perro', 'gato', 'casa'];
      session.session.cards.forEach(card => {
        expect(masteredWords).not.toContain(card.spanish.toLowerCase());
      });
      
      // Test progress tracking
      const progress = await trackLearningProgress();
      expect(progress).toHaveProperty('totalWordsLearned');
      expect(progress).toHaveProperty('wordsThisWeek');
      expect(progress).toHaveProperty('masteryRate');
      expect(progress).toHaveProperty('vocabularySize');
      expect(progress).toHaveProperty('growthRate');
    });

    it('should handle multiple sessions without word repetition', async () => {
      // Test that multiple sessions don't repeat words
      const { createPersonalizedSession } = await import('../lib/enhancedFlashcardSystem');
      
      const mockUserProfile = {
        name: 'Test User',
        interests: ['technology'],
        nativeLanguage: 'English',
        learningStyle: 'visual',
      };
      
      const mockPreferences = {
        likedTopics: ['technology'],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };
      
      // Mock dependencies
      vi.mock('../lib/wordFilteringSystem', () => ({
        getMasteredWords: vi.fn().mockReturnValue(['perro', 'gato']),
        getKnownWords: vi.fn().mockReturnValue(['casa']),
        getWordsForPractice: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/wordDifficultyTracker', () => ({
        getDifficultWordsSorted: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/selfImprovingVocabulary', () => ({
        generateFreshVocabularyContent: vi.fn()
          .mockResolvedValueOnce({
            newWords: [
              {
                spanish: 'tecnología',
                english: 'technology',
                context: 'La tecnología avanza',
                difficulty: 3,
                topic: 'technology',
              },
            ],
            expansionStrategy: 'First session',
            confidence: 0.8,
          })
          .mockResolvedValueOnce({
            newWords: [
              {
                spanish: 'computadora',
                english: 'computer',
                context: 'La computadora es rápida',
                difficulty: 3,
                topic: 'technology',
              },
            ],
            expansionStrategy: 'Second session',
            confidence: 0.8,
          }),
      }));
      
      // Create first session
      const session1 = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'quick'
      );
      
      // Create second session
      const session2 = await createPersonalizedSession(
        mockUserProfile,
        mockPreferences,
        'quick'
      );
      
      // Verify different words in each session
      expect(session1.session.cards[0].spanish).toBe('tecnología');
      expect(session2.session.cards[0].spanish).toBe('computadora');
      expect(session1.session.cards[0].spanish).not.toBe(session2.session.cards[0].spanish);
    });
  });

  describe('Performance and Scalability Tests', () => {
    it('should handle large vocabulary sets efficiently', async () => {
      const { generateFreshVocabularyContent } = await import('../lib/selfImprovingVocabulary');
      
      // Mock large vocabulary sets
      const largeMasteredSet = Array.from({ length: 1000 }, (_, i) => `word${i}`);
      const largeKnownSet = Array.from({ length: 500 }, (_, i) => `known${i}`);
      
      vi.mock('../lib/wordFilteringSystem', () => ({
        getMasteredWords: vi.fn().mockReturnValue(largeMasteredSet),
        getKnownWords: vi.fn().mockReturnValue(largeKnownSet),
        getWordsForPractice: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/wordDifficultyTracker', () => ({
        getDifficultWordsSorted: vi.fn().mockReturnValue([]),
      }));
      
      const mockUserProfile = {
        name: 'Test User',
        interests: ['technology'],
        nativeLanguage: 'English',
        learningStyle: 'visual',
      };
      
      const mockPreferences = {
        likedTopics: ['technology'],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };
      
      const startTime = Date.now();
      const result = await generateFreshVocabularyContent(
        mockUserProfile,
        mockPreferences,
        20
      );
      const endTime = Date.now();
      
      expect(result).toHaveProperty('newWords');
      expect(result).toHaveProperty('expansionStrategy');
      expect(result).toHaveProperty('confidence');
      expect(endTime - startTime).toBeLessThan(2000); // Should complete in under 2 seconds
    });

    it('should handle concurrent requests efficiently', async () => {
      const { createPersonalizedSession } = await import('../lib/enhancedFlashcardSystem');
      
      const mockUserProfile = {
        name: 'Test User',
        interests: ['technology'],
        nativeLanguage: 'English',
        learningStyle: 'visual',
      };
      
      const mockPreferences = {
        likedTopics: ['technology'],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };
      
      // Mock dependencies
      vi.mock('../lib/wordFilteringSystem', () => ({
        getMasteredWords: vi.fn().mockReturnValue([]),
        getKnownWords: vi.fn().mockReturnValue([]),
        getWordsForPractice: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/wordDifficultyTracker', () => ({
        getDifficultWordsSorted: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/selfImprovingVocabulary', () => ({
        generateFreshVocabularyContent: vi.fn().mockResolvedValue({
          newWords: [
            {
              spanish: 'tecnología',
              english: 'technology',
              context: 'La tecnología avanza',
              difficulty: 3,
              topic: 'technology',
            },
          ],
          expansionStrategy: 'Concurrent test',
          confidence: 0.8,
        }),
      }));
      
      // Test concurrent session creation
      const startTime = Date.now();
      const promises = Array.from({ length: 10 }, () =>
        createPersonalizedSession(mockUserProfile, mockPreferences, 'quick')
      );
      
      const sessions = await Promise.all(promises);
      const endTime = Date.now();
      
      expect(sessions).toHaveLength(10);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete in under 5 seconds
      
      // Verify all sessions are different
      const sessionIds = sessions.map(s => s.session.id);
      const uniqueIds = new Set(sessionIds);
      expect(uniqueIds.size).toBe(10);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle missing dependencies gracefully', async () => {
      const { generateFreshVocabularyContent } = await import('../lib/selfImprovingVocabulary');
      
      // Mock missing dependencies
      vi.mock('../lib/wordFilteringSystem', () => ({
        getMasteredWords: vi.fn().mockReturnValue([]),
        getKnownWords: vi.fn().mockReturnValue([]),
        getWordsForPractice: vi.fn().mockReturnValue([]),
      }));
      
      vi.mock('../lib/wordDifficultyTracker', () => ({
        getDifficultWordsSorted: vi.fn().mockReturnValue([]),
      }));
      
      const mockUserProfile = {
        name: 'Test User',
        interests: [],
        nativeLanguage: 'English',
        learningStyle: 'visual',
      };
      
      const mockPreferences = {
        likedTopics: [],
        dislikedTopics: [],
        strugglingWith: [],
        masteringQuickly: [],
        preferredContentLength: 'medium',
      };
      
      const result = await generateFreshVocabularyContent(
        mockUserProfile,
        mockPreferences,
        10
      );
      
      expect(result).toHaveProperty('newWords');
      expect(result).toHaveProperty('expansionStrategy');
      expect(result).toHaveProperty('confidence');
    });

    it('should handle API errors gracefully', async () => {
      const { POST } = await import('../app/api/generate-fresh-vocabulary/route');
      
      // Mock OpenAI error
      vi.mock('../lib/openai', () => ({
        openai: {
          chat: {
            completions: {
              create: vi.fn().mockRejectedValue(new Error('API Error')),
            },
          },
        },
      }));
      
      const request = new Request('http://localhost:3000/api/generate-fresh-vocabulary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile: {
            name: 'Test User',
            interests: ['technology'],
            nativeLanguage: 'English',
            learningStyle: 'visual',
          },
          preferences: {
            likedTopics: ['technology'],
            dislikedTopics: [],
            strugglingWith: [],
            masteringQuickly: [],
            preferredContentLength: 'medium',
          },
        }),
      });
      
      const response = await POST(request);
      const data = await response.json();
      
      expect(response.status).toBe(500);
      expect(data).toHaveProperty('error');
      expect(data.error).toBe('Failed to generate fresh vocabulary');
    });
  });

  describe('Data Integrity Tests', () => {
    it('should maintain data consistency across components', async () => {
      const { getMasteredWords } = await import('../lib/wordFilteringSystem');
      const { getTrulyFreshWords } = await import('../lib/selfImprovingVocabulary');
      
      // Mock consistent data
      const masteredWords = ['perro', 'gato', 'casa'];
      getMasteredWords.mockReturnValue(masteredWords);
      
      const freshWords = await getTrulyFreshWords({
        excludeMastered: true,
        excludeKnown: true,
        excludeRecentlyPracticed: true,
      });
      
      // Verify no mastered words are included
      freshWords.forEach(word => {
        expect(masteredWords).not.toContain(word.word.toLowerCase());
      });
    });

    it('should preserve user progress across sessions', async () => {
      const { trackLearningProgress } = await import('../lib/enhancedFlashcardSystem');
      
      // Mock consistent progress data
      vi.mock('../lib/selfImprovingVocabulary', () => ({
        trackVocabularyGrowth: vi.fn().mockReturnValue({
          totalWordsLearned: 100,
          wordsThisWeek: 10,
          masteryRate: 0.8,
          vocabularySize: 150,
          growthRate: 0.1,
        }),
      }));
      
      const progress1 = await trackLearningProgress();
      const progress2 = await trackLearningProgress();
      
      expect(progress1.totalWordsLearned).toBe(progress2.totalWordsLearned);
      expect(progress1.wordsThisWeek).toBe(progress2.wordsThisWeek);
      expect(progress1.masteryRate).toBe(progress2.masteryRate);
    });
  });
});
