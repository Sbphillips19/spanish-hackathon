/**
 * Test Suite for Article Verification and Upload System
 * 
 * Tests verify that:
 * 1. Articles are properly verified as real vs AI-generated
 * 2. Article upload from URLs works correctly
 * 3. Similar article discovery functions properly
 * 4. Source credibility is accurately assessed
 * 5. User preferences are learned from uploaded articles
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  verifyArticleAuthenticity,
  getArticleVerificationStatus,
  getVerifiedSources,
  isSourceVerified,
  getSourceCredibility,
} from '../lib/articleVerification';
import {
  uploadArticleFromUrl,
  findSimilarArticles,
  generateArticleDiscovery,
  calculateSimilarityScore,
  determineArticleTopic,
  calculateArticleDifficulty,
} from '../lib/articleUploadAndDiscovery';
import type { Article, UserProfile, LearningPreferences, UploadedArticle, SimilarArticle } from '../lib/types';

// Mock fetch for URL testing
global.fetch = vi.fn();

describe('Article Verification System', () => {
  const mockArticle: Article = {
    id: 'test-article-1',
    title: 'Tecnología en España',
    titleTranslation: 'Technology in Spain',
    content: 'Los smartphones son muy populares en España. La inteligencia artificial está creciendo rápidamente.',
    contentTranslation: 'Smartphones are very popular in Spain. Artificial intelligence is growing rapidly.',
    source: 'El País',
    topic: 'technology',
    difficulty: 3,
    url: 'https://elpais.com/tecnologia/2024/01/15/smartphones-espana.html',
    features: {
      length: 'medium',
      tone: 'casual',
      style: 'news',
      visuallyRich: false,
      timeSensitive: true,
    },
  };

  const mockUserProfile: UserProfile = {
    name: 'Test User',
    interests: ['technology', 'food'],
    nativeLanguage: 'English',
    learningStyle: 'visual',
  };

  const mockPreferences: LearningPreferences = {
    likedTopics: ['technology'],
    dislikedTopics: ['politics'],
    strugglingWith: [],
    masteringQuickly: ['basic vocabulary'],
    preferredContentLength: 'medium',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Article Authenticity Verification', () => {
    it('should verify articles from verified sources', () => {
      const verification = verifyArticleAuthenticity(mockArticle);
      
      expect(verification.isReal).toBe(true);
      expect(verification.source).toBe('El País');
      expect(verification.credibilityScore).toBe(90); // High credibility
      expect(verification.verificationMethod).toBe('rss');
      expect(verification.metadata.topic).toBe('technology');
      expect(verification.metadata.difficulty).toBe(3);
      expect(verification.metadata.wordCount).toBeGreaterThan(0);
    });

    it('should identify unverified sources', () => {
      const unverifiedArticle: Article = {
        ...mockArticle,
        source: 'Unknown Source',
        url: 'https://unknown-site.com/article',
      };

      const verification = verifyArticleAuthenticity(unverifiedArticle);
      
      expect(verification.isReal).toBe(true); // Still real, just unverified
      expect(verification.credibilityScore).toBe(70); // Medium credibility
      expect(verification.verificationMethod).toBe('scraped');
    });

    it('should handle articles without URLs', () => {
      const articleWithoutUrl: Article = {
        ...mockArticle,
        url: undefined,
        source: 'curated',
      };

      const verification = verifyArticleAuthenticity(articleWithoutUrl);
      
      expect(verification.isReal).toBe(true);
      expect(verification.credibilityScore).toBe(85); // High credibility for curated
      expect(verification.verificationMethod).toBe('curated');
    });

    it('should calculate reading level correctly', () => {
      const verification = verifyArticleAuthenticity(mockArticle);
      
      expect(verification.metadata.readingLevel).toBeGreaterThan(0);
      expect(verification.metadata.language).toBe('es');
      expect(verification.metadata.wordCount).toBeGreaterThan(0);
    });
  });

  describe('Verification Status Display', () => {
    it('should return correct status for high credibility articles', () => {
      const verification = verifyArticleAuthenticity(mockArticle);
      const status = getArticleVerificationStatus(verification);
      
      expect(status.status).toBe('verified');
      expect(status.message).toContain('El País');
      expect(status.icon).toBe('✅');
      expect(status.color).toBe('green');
    });

    it('should return correct status for medium credibility articles', () => {
      const mediumCredibilityArticle: Article = {
        ...mockArticle,
        source: 'Medium Credibility Source',
        url: 'https://medium-source.com/article',
      };

      const verification = verifyArticleAuthenticity(mediumCredibilityArticle);
      const status = getArticleVerificationStatus(verification);
      
      expect(status.status).toBe('verified');
      expect(status.message).toContain('medium credibility');
      expect(status.icon).toBe('⚠️');
      expect(status.color).toBe('yellow');
    });

    it('should return correct status for low credibility articles', () => {
      const lowCredibilityArticle: Article = {
        ...mockArticle,
        source: 'Low Credibility Source',
        url: 'https://low-source.com/article',
      };

      const verification = verifyArticleAuthenticity(lowCredibilityArticle);
      const status = getArticleVerificationStatus(verification);
      
      expect(status.status).toBe('unverified');
      expect(status.message).toContain('not verified');
      expect(status.icon).toBe('❓');
      expect(status.color).toBe('orange');
    });
  });

  describe('Verified Sources Management', () => {
    it('should return all verified sources', () => {
      const sources = getVerifiedSources();
      
      expect(sources).toHaveLength(6); // Based on the mock data
      expect(sources[0]).toHaveProperty('name');
      expect(sources[0]).toHaveProperty('url');
      expect(sources[0]).toHaveProperty('rssUrl');
      expect(sources[0]).toHaveProperty('credibility');
      expect(sources[0]).toHaveProperty('language');
      expect(sources[0]).toHaveProperty('category');
    });

    it('should identify verified sources correctly', () => {
      expect(isSourceVerified('El País')).toBe(true);
      expect(isSourceVerified('BBC Mundo')).toBe(true);
      expect(isSourceVerified('Unknown Source')).toBe(false);
    });

    it('should return correct credibility for sources', () => {
      expect(getSourceCredibility('El País')).toBe('high');
      expect(getSourceCredibility('BBC Mundo')).toBe('high');
      expect(getSourceCredibility('Unknown Source')).toBe(null);
    });
  });

  describe('Article Upload from URL', () => {
    it('should upload article from URL successfully', async () => {
      // Mock fetch response
      (global.fetch as any).mockResolvedValue({
        ok: true,
        text: () => Promise.resolve(`
          <html>
            <head><title>Tecnología en España</title></head>
            <body>
              <main>
                <h1>Tecnología en España</h1>
                <p>Los smartphones son muy populares en España. La inteligencia artificial está creciendo rápidamente.</p>
              </main>
            </body>
          </html>
        `),
      });

      const uploadedArticle = await uploadArticleFromUrl(
        'https://example.com/article',
        mockUserProfile,
        mockPreferences
      );
      
      expect(uploadedArticle).toHaveProperty('id');
      expect(uploadedArticle).toHaveProperty('url');
      expect(uploadedArticle).toHaveProperty('title');
      expect(uploadedArticle).toHaveProperty('content');
      expect(uploadedArticle).toHaveProperty('source');
      expect(uploadedArticle).toHaveProperty('features');
      expect(uploadedArticle).toHaveProperty('topic');
      expect(uploadedArticle).toHaveProperty('difficulty');
      expect(uploadedArticle).toHaveProperty('language');
      expect(uploadedArticle).toHaveProperty('wordCount');
      expect(uploadedArticle).toHaveProperty('readingTime');
      
      expect(uploadedArticle.url).toBe('https://example.com/article');
      expect(uploadedArticle.title).toBe('Tecnología en España');
      expect(uploadedArticle.content).toContain('smartphones');
      expect(uploadedArticle.language).toBe('es');
      expect(uploadedArticle.wordCount).toBeGreaterThan(0);
    });

    it('should handle URL fetch errors gracefully', async () => {
      (global.fetch as any).mockRejectedValue(new Error('Network error'));

      await expect(
        uploadArticleFromUrl('https://invalid-url.com', mockUserProfile, mockPreferences)
      ).rejects.toThrow('Failed to upload article from URL');
    });

    it('should extract article metadata correctly', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        text: () => Promise.resolve(`
          <html>
            <head><title>Comida Española</title></head>
            <body>
              <main>
                <h1>Comida Española</h1>
                <p>La paella es un plato típico de España. Los ingredientes incluyen arroz, pollo, y azafrán.</p>
              </main>
            </body>
          </html>
        `),
      });

      const uploadedArticle = await uploadArticleFromUrl(
        'https://food-site.com/paella',
        mockUserProfile,
        mockPreferences
      );
      
      expect(uploadedArticle.title).toBe('Comida Española');
      expect(uploadedArticle.content).toContain('paella');
      expect(uploadedArticle.topic).toBe('food');
      expect(uploadedArticle.source).toBe('food-site.com');
    });
  });

  describe('Similar Article Discovery', () => {
    const mockExistingArticles: Article[] = [
      {
        id: 'article-1',
        title: 'Smartphones en España',
        titleTranslation: 'Smartphones in Spain',
        content: 'Los smartphones son muy populares en España.',
        contentTranslation: 'Smartphones are very popular in Spain.',
        source: 'El País',
        topic: 'technology',
        difficulty: 3,
        url: 'https://elpais.com/smartphones',
        features: {
          length: 'short',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: true,
        },
      },
      {
        id: 'article-2',
        title: 'Comida Española',
        titleTranslation: 'Spanish Food',
        content: 'La comida española es deliciosa.',
        contentTranslation: 'Spanish food is delicious.',
        source: 'BBC Mundo',
        topic: 'food',
        difficulty: 2,
        url: 'https://bbc.com/comida',
        features: {
          length: 'short',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: false,
        },
      },
    ];

    it('should find similar articles based on topic', async () => {
      const uploadedArticle: UploadedArticle = {
        id: 'uploaded-1',
        url: 'https://example.com/tech',
        title: 'Tecnología en España',
        content: 'Los smartphones son muy populares en España.',
        source: 'Test Source',
        uploadedAt: new Date(),
        userId: 'test-user',
        features: {
          length: 'short',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: true,
        },
        topic: 'technology',
        difficulty: 3,
        language: 'es',
        wordCount: 10,
        readingTime: 1,
      };

      const similarArticles = await findSimilarArticles(
        uploadedArticle,
        mockUserProfile,
        mockPreferences,
        mockExistingArticles
      );
      
      expect(similarArticles).toHaveLength(1);
      expect(similarArticles[0].article.topic).toBe('technology');
      expect(similarArticles[0].similarityScore).toBeGreaterThan(30);
      expect(similarArticles[0].similarityReasons).toContain('Same topic');
    });

    it('should calculate similarity scores correctly', () => {
      const uploadedArticle: UploadedArticle = {
        id: 'uploaded-1',
        url: 'https://example.com/tech',
        title: 'Tecnología en España',
        content: 'Los smartphones son muy populares en España.',
        source: 'Test Source',
        uploadedAt: new Date(),
        userId: 'test-user',
        features: {
          length: 'short',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: true,
        },
        topic: 'technology',
        difficulty: 3,
        language: 'es',
        wordCount: 10,
        readingTime: 1,
      };

      const existingArticle: Article = {
        id: 'article-1',
        title: 'Smartphones en España',
        titleTranslation: 'Smartphones in Spain',
        content: 'Los smartphones son muy populares en España.',
        contentTranslation: 'Smartphones are very popular in Spain.',
        source: 'El País',
        topic: 'technology',
        difficulty: 3,
        url: 'https://elpais.com/smartphones',
        features: {
          length: 'short',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: true,
        },
      };

      const similarityScore = calculateSimilarityScore(uploadedArticle, existingArticle);
      
      expect(similarityScore).toBe(100); // Perfect match
    });

    it('should generate article discovery recommendations', async () => {
      const uploadedArticle: UploadedArticle = {
        id: 'uploaded-1',
        url: 'https://example.com/tech',
        title: 'Tecnología en España',
        content: 'Los smartphones son muy populares en España.',
        source: 'Test Source',
        uploadedAt: new Date(),
        userId: 'test-user',
        features: {
          length: 'short',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: true,
        },
        topic: 'technology',
        difficulty: 3,
        language: 'es',
        wordCount: 10,
        readingTime: 1,
      };

      const discovery = await generateArticleDiscovery(
        uploadedArticle,
        mockUserProfile,
        mockPreferences,
        mockExistingArticles
      );
      
      expect(discovery).toHaveProperty('uploadedArticle');
      expect(discovery).toHaveProperty('similarArticles');
      expect(discovery).toHaveProperty('recommendations');
      expect(discovery).toHaveProperty('userPreferences');
      
      expect(discovery.uploadedArticle).toEqual(uploadedArticle);
      expect(Array.isArray(discovery.similarArticles)).toBe(true);
      expect(Array.isArray(discovery.recommendations)).toBe(true);
      expect(discovery.userPreferences).toHaveProperty('likedFeatures');
      expect(discovery.userPreferences).toHaveProperty('dislikedFeatures');
      expect(discovery.userPreferences).toHaveProperty('optimalDifficulty');
    });
  });

  describe('Content Analysis', () => {
    it('should determine article topic correctly', () => {
      expect(determineArticleTopic('Los smartphones son populares', 'Tecnología')).toBe('technology');
      expect(determineArticleTopic('La paella es deliciosa', 'Comida')).toBe('food');
      expect(determineArticleTopic('El fútbol es emocionante', 'Deportes')).toBe('sports');
      expect(determineArticleTopic('Texto genérico', 'Título genérico')).toBe('general');
    });

    it('should calculate article difficulty correctly', () => {
      const shortContent = 'Texto corto.';
      const longContent = 'Este es un texto mucho más largo con múltiples oraciones que contienen más palabras y son más complejas de entender para los estudiantes de español.';
      
      const shortFeatures = {
        length: 'short' as const,
        tone: 'casual' as const,
        style: 'news' as const,
        visuallyRich: false,
        timeSensitive: false,
      };
      
      const longFeatures = {
        length: 'long' as const,
        tone: 'formal' as const,
        style: 'opinion' as const,
        visuallyRich: false,
        timeSensitive: false,
      };
      
      const shortDifficulty = calculateArticleDifficulty(shortContent, shortFeatures);
      const longDifficulty = calculateArticleDifficulty(longContent, longFeatures);
      
      expect(shortDifficulty).toBeLessThan(longDifficulty);
      expect(shortDifficulty).toBeGreaterThanOrEqual(1);
      expect(longDifficulty).toBeLessThanOrEqual(5);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid URLs gracefully', async () => {
      (global.fetch as any).mockRejectedValue(new Error('Invalid URL'));

      await expect(
        uploadArticleFromUrl('invalid-url', mockUserProfile, mockPreferences)
      ).rejects.toThrow('Failed to upload article from URL');
    });

    it('should handle empty content gracefully', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        text: () => Promise.resolve('<html><body></body></html>'),
      });

      const uploadedArticle = await uploadArticleFromUrl(
        'https://empty-site.com',
        mockUserProfile,
        mockPreferences
      );
      
      expect(uploadedArticle.title).toBe('Untitled');
      expect(uploadedArticle.content).toBe('');
      expect(uploadedArticle.wordCount).toBe(0);
    });

    it('should handle missing user profile gracefully', async () => {
      const emptyProfile: UserProfile = {
        name: '',
        interests: [],
        nativeLanguage: 'English',
      };

      (global.fetch as any).mockResolvedValue({
        ok: true,
        text: () => Promise.resolve(`
          <html>
            <head><title>Test Article</title></head>
            <body><main><p>Test content</p></main></body>
          </html>
        `),
      });

      const uploadedArticle = await uploadArticleFromUrl(
        'https://example.com',
        emptyProfile,
        mockPreferences
      );
      
      expect(uploadedArticle).toHaveProperty('id');
      expect(uploadedArticle).toHaveProperty('title');
      expect(uploadedArticle).toHaveProperty('content');
    });
  });

  describe('Performance Tests', () => {
    it('should handle large article sets efficiently', async () => {
      const largeArticleSet: Article[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `article-${i}`,
        title: `Article ${i}`,
        titleTranslation: `Article ${i}`,
        content: `Content for article ${i}`,
        contentTranslation: `Content for article ${i}`,
        source: 'Test Source',
        topic: 'technology',
        difficulty: 3,
        url: `https://example.com/article-${i}`,
        features: {
          length: 'medium',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: false,
        },
      }));

      const uploadedArticle: UploadedArticle = {
        id: 'uploaded-1',
        url: 'https://example.com/tech',
        title: 'Tecnología en España',
        content: 'Los smartphones son muy populares en España.',
        source: 'Test Source',
        uploadedAt: new Date(),
        userId: 'test-user',
        features: {
          length: 'medium',
          tone: 'casual',
          style: 'news',
          visuallyRich: false,
          timeSensitive: true,
        },
        topic: 'technology',
        difficulty: 3,
        language: 'es',
        wordCount: 10,
        readingTime: 1,
      };

      const startTime = Date.now();
      const similarArticles = await findSimilarArticles(
        uploadedArticle,
        mockUserProfile,
        mockPreferences,
        largeArticleSet
      );
      const endTime = Date.now();
      
      expect(similarArticles.length).toBeGreaterThan(0);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete in under 5 seconds
    });
  });
});
