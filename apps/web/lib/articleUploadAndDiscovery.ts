/**
 * Article Upload and Discovery System
 * 
 * Allows users to upload articles from websites and discover similar articles
 * based on their preferences and the uploaded content.
 */

import type { Article, UserProfile, LearningPreferences, ArticleFeatures } from './types';
import { analyzeArticleFeatures } from './realArticles';
import { selectOptimalFeatures } from './articleRecommendation';
import { determineOptimalDifficulty } from './curriculumLearning';
import { computeTopicPerformance } from './experienceSignals';
import { openai } from './openai';
import { detectLanguage as detectLang } from './languageValidation';

export interface UploadedArticle {
  id: string;
  url: string;
  title: string;
  titleTranslation?: string;
  content: string;
  contentTranslation?: string;
  source: string;
  uploadedAt: Date;
  userId: string;
  features: ArticleFeatures;
  topic: string;
  difficulty: number;
  language: string;
  wordCount: number;
  readingTime: number; // in minutes
}

export interface SimilarArticle {
  article: Article;
  similarityScore: number; // 0-100
  similarityReasons: string[];
  matchType: 'topic' | 'style' | 'difficulty' | 'content' | 'mixed';
}

export interface ArticleDiscovery {
  uploadedArticle: UploadedArticle;
  similarArticles: SimilarArticle[];
  recommendations: {
    topic: string;
    difficulty: number;
    style: string;
    reason: string;
  }[];
  userPreferences: {
    likedFeatures: string[];
    dislikedFeatures: string[];
    optimalDifficulty: number;
  };
}

/**
 * Upload an article from a URL
 */
export async function uploadArticleFromUrl(
  url: string,
  userProfile: UserProfile,
  preferences: LearningPreferences
): Promise<UploadedArticle> {
  try {
    // Fetch article content from URL
    const articleData = await fetchArticleFromUrl(url);
    
    // Detect language and translate if needed
    const detectedLang = detectLang(articleData.content);
    const isEnglish = detectedLang === 'english';

    console.log('🔍 Language detection:', {
      url,
      detectedLanguage: detectedLang,
      titlePreview: articleData.title.substring(0, 100),
      contentPreview: articleData.content.substring(0, 150),
    });

    let finalContent = articleData.content;
    let finalTitle = articleData.title;
    let titleTranslation = '';
    let contentTranslation = '';

    if (isEnglish) {
      console.log('🌐 English detected - translating to Spanish...');

      // Call server API to translate
      const translateResponse = await fetch('/api/translate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: articleData.title,
          content: articleData.content,
        }),
      });

      if (translateResponse.ok) {
        const translated = await translateResponse.json();
        finalContent = translated.content;
        finalTitle = translated.title;
        titleTranslation = articleData.title; // Original English
        contentTranslation = articleData.content; // Original English

        console.log('✅ Translation complete:', {
          spanishTitle: finalTitle.substring(0, 100),
          spanishContentPreview: finalContent.substring(0, 150),
        });
      } else {
        console.error('❌ Translation API failed');
        // Keep original content as fallback
        titleTranslation = articleData.title;
        contentTranslation = articleData.content;
      }
    } else {
      console.log('✅ Spanish content detected - no translation needed');
    }
    
    // Analyze article features
    const features = analyzeArticleFeatures(finalContent, articleData.difficulty);
    
    // Determine topic and difficulty
    const topic = determineArticleTopic(finalContent, finalTitle);
    const difficulty = calculateArticleDifficulty(finalContent, features);
    
    const uploadedArticle: UploadedArticle = {
      id: `uploaded-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      url: url,
      title: finalTitle,
      titleTranslation: titleTranslation || undefined,
      content: finalContent,
      contentTranslation: contentTranslation || undefined,
      source: articleData.source,
      uploadedAt: new Date(),
      userId: userProfile.name, // Using name as userId for simplicity
      features,
      topic,
      difficulty,
      language: isEnglish ? 'en' : 'es',
      wordCount: finalContent.split(' ').length,
      readingTime: Math.ceil(finalContent.split(' ').length / 200), // 200 words per minute
    };
    
    return uploadedArticle;
  } catch (error) {
    throw new Error(`Failed to upload article from URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Find similar articles based on uploaded content
 */
export async function findSimilarArticles(
  uploadedArticle: UploadedArticle,
  userProfile: UserProfile,
  preferences: LearningPreferences,
  existingArticles: Article[]
): Promise<SimilarArticle[]> {
  const similarArticles: SimilarArticle[] = [];
  
  for (const article of existingArticles) {
    const similarityScore = calculateSimilarityScore(uploadedArticle, article);
    
    if (similarityScore > 30) { // Only include articles with >30% similarity
      const similarityReasons = getSimilarityReasons(uploadedArticle, article);
      const matchType = determineMatchType(uploadedArticle, article, similarityReasons);
      
      similarArticles.push({
        article,
        similarityScore,
        similarityReasons,
        matchType,
      });
    }
  }
  
  // Sort by similarity score
  return similarArticles.sort((a, b) => b.similarityScore - a.similarityScore);
}

/**
 * Generate article discovery recommendations
 */
export async function generateArticleDiscovery(
  uploadedArticle: UploadedArticle,
  userProfile: UserProfile,
  preferences: LearningPreferences,
  existingArticles: Article[]
): Promise<ArticleDiscovery> {
  const similarArticles = await findSimilarArticles(uploadedArticle, userProfile, preferences, existingArticles);
  
  // Analyze user preferences based on uploaded article
  const userPreferences = analyzeUserPreferencesFromUpload(uploadedArticle, preferences);
  
  // Generate recommendations
  const recommendations = generateRecommendations(uploadedArticle, userPreferences, similarArticles);
  
  return {
    uploadedArticle,
    similarArticles: similarArticles.slice(0, 10), // Top 10 similar articles
    recommendations,
    userPreferences,
  };
}

/**
 * Fetch article content from URL
 */
async function fetchArticleFromUrl(url: string): Promise<{
  title: string;
  content: string;
  source: string;
  difficulty: number;
}> {
  try {
    const response = await fetch('/api/fetch-article', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Calculate difficulty based on content
    const difficulty = calculateArticleDifficulty(data.content, { length: 'medium', tone: 'casual', style: 'news', visuallyRich: false, timeSensitive: false });
    
    return {
      title: data.title,
      content: data.content.substring(0, 2000), // Limit content length
      source: data.source,
      difficulty,
    };
  } catch (error) {
    throw new Error(`Failed to fetch article from URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Calculate similarity score between two articles
 */
function calculateSimilarityScore(uploadedArticle: UploadedArticle, article: Article): number {
  let score = 0;
  const factors = [];
  
  // Topic similarity (40% weight)
  if (uploadedArticle.topic === article.topic) {
    score += 40;
    factors.push('Same topic');
  }
  
  // Difficulty similarity (20% weight)
  const difficultyDiff = Math.abs(uploadedArticle.difficulty - article.difficulty);
  if (difficultyDiff <= 1) {
    score += 20;
    factors.push('Similar difficulty');
  }
  
  // Style similarity (20% weight)
  if (uploadedArticle.features.style === article.features?.style) {
    score += 20;
    factors.push('Same style');
  }
  
  // Tone similarity (10% weight)
  if (uploadedArticle.features.tone === article.features?.tone) {
    score += 10;
    factors.push('Same tone');
  }
  
  // Length similarity (10% weight)
  if (uploadedArticle.features.length === article.features?.length) {
    score += 10;
    factors.push('Same length');
  }
  
  return Math.min(100, score);
}

/**
 * Get reasons for similarity
 */
function getSimilarityReasons(uploadedArticle: UploadedArticle, article: Article): string[] {
  const reasons: string[] = [];
  
  if (uploadedArticle.topic === article.topic) {
    reasons.push('Same topic');
  }
  
  if (uploadedArticle.features.style === article.features?.style) {
    reasons.push('Same writing style');
  }
  
  if (uploadedArticle.features.tone === article.features?.tone) {
    reasons.push('Same tone');
  }
  
  if (uploadedArticle.features.length === article.features?.length) {
    reasons.push('Same length');
  }
  
  const difficultyDiff = Math.abs(uploadedArticle.difficulty - article.difficulty);
  if (difficultyDiff <= 1) {
    reasons.push('Similar difficulty level');
  }
  
  return reasons;
}

/**
 * Determine match type
 */
function determineMatchType(
  uploadedArticle: UploadedArticle, 
  article: Article, 
  reasons: string[]
): SimilarArticle['matchType'] {
  if (reasons.includes('Same topic') && reasons.length > 2) {
    return 'mixed';
  } else if (reasons.includes('Same topic')) {
    return 'topic';
  } else if (reasons.includes('Same writing style')) {
    return 'style';
  } else if (reasons.includes('Similar difficulty level')) {
    return 'difficulty';
  } else {
    return 'content';
  }
}

/**
 * Analyze user preferences from uploaded article
 */
function analyzeUserPreferencesFromUpload(
  uploadedArticle: UploadedArticle,
  preferences: LearningPreferences
): ArticleDiscovery['userPreferences'] {
  const likedFeatures: string[] = [];
  const dislikedFeatures: string[] = [];
  
  // Analyze features
  if (uploadedArticle.features.length === 'short') {
    likedFeatures.push('short articles');
  } else if (uploadedArticle.features.length === 'long') {
    likedFeatures.push('long articles');
  }
  
  if (uploadedArticle.features.tone === 'casual') {
    likedFeatures.push('casual tone');
  } else if (uploadedArticle.features.tone === 'formal') {
    likedFeatures.push('formal tone');
  }
  
  if (uploadedArticle.features.style === 'news') {
    likedFeatures.push('news style');
  } else if (uploadedArticle.features.style === 'story') {
    likedFeatures.push('story style');
  }
  
  return {
    likedFeatures,
    dislikedFeatures,
    optimalDifficulty: uploadedArticle.difficulty,
  };
}

/**
 * Generate recommendations based on uploaded article
 */
function generateRecommendations(
  uploadedArticle: UploadedArticle,
  userPreferences: ArticleDiscovery['userPreferences'],
  similarArticles: SimilarArticle[]
): ArticleDiscovery['recommendations'] {
  const recommendations: ArticleDiscovery['recommendations'] = [];
  
  // Topic recommendation
  recommendations.push({
    topic: uploadedArticle.topic,
    difficulty: uploadedArticle.difficulty,
    style: uploadedArticle.features.style,
    reason: `Based on your uploaded article about ${uploadedArticle.topic}`,
  });
  
  // Difficulty progression
  if (uploadedArticle.difficulty < 5) {
    recommendations.push({
      topic: uploadedArticle.topic,
      difficulty: uploadedArticle.difficulty + 1,
      style: uploadedArticle.features.style,
      reason: 'Try more challenging content in the same topic',
    });
  }
  
  // Style variation
  if (uploadedArticle.features.style === 'news') {
    recommendations.push({
      topic: uploadedArticle.topic,
      difficulty: uploadedArticle.difficulty,
      style: 'story',
      reason: 'Try story-style articles for variety',
    });
  }
  
  return recommendations;
}

/**
 * Determine article topic from content
 */
function determineArticleTopic(content: string, title: string): string {
  const text = `${title} ${content}`.toLowerCase();
  
  const topicKeywords = {
    technology: ['tecnología', 'tecnológico', 'digital', 'internet', 'smartphone', 'computadora', 'software', 'app'],
    food: ['comida', 'alimento', 'receta', 'cocina', 'restaurante', 'chef', 'sabor', 'ingrediente'],
    sports: ['deporte', 'fútbol', 'futbol', 'baloncesto', 'tenis', 'atleta', 'competencia', 'equipo'],
    travel: ['viaje', 'turismo', 'destino', 'ciudad', 'país', 'hotel', 'avión', 'vacaciones'],
    culture: ['cultura', 'tradición', 'festival', 'arte', 'música', 'danza', 'historia', 'patrimonio'],
    business: ['negocio', 'empresa', 'economía', 'mercado', 'inversión', 'finanzas', 'comercio'],
    health: ['salud', 'médico', 'hospital', 'enfermedad', 'tratamiento', 'bienestar', 'ejercicio'],
    environment: ['medio ambiente', 'naturaleza', 'ecología', 'sostenible', 'verde', 'clima', 'energía'],
  };
  
  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return topic;
    }
  }
  
  return 'general';
}

/**
 * Calculate article difficulty
 */
function calculateArticleDifficulty(content: string, features: ArticleFeatures): number {
  const words = content.split(' ').length;
  const sentences = content.split(/[.!?]+/).length;
  const avgWordsPerSentence = words / sentences;
  
  let difficulty = 1;
  
  // Length factor
  if (words > 500) difficulty += 1;
  if (words > 1000) difficulty += 1;
  
  // Sentence complexity
  if (avgWordsPerSentence > 15) difficulty += 1;
  if (avgWordsPerSentence > 20) difficulty += 1;
  
  // Style factor
  if (features.style === 'formal') difficulty += 1;
  if (features.tone === 'formal') difficulty += 1;
  
  return Math.min(5, Math.max(1, difficulty));
}

/**
 * Detect if content is in English
 */
function detectLanguage(content: string): boolean {
  // Simple language detection based on common English words
  const englishWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'a', 'an'];
  const words = content.toLowerCase().split(/\s+/);
  const englishWordCount = words.filter(word => englishWords.includes(word)).length;
  const totalWords = words.length;
  
  // If more than 30% of words are common English words, consider it English
  return (englishWordCount / totalWords) > 0.3;
}

/**
 * Translate English content to Spanish using OpenAI
 */
async function translateToSpanish(title: string, content: string): Promise<{ title: string; content: string }> {
  try {
    // Check if OpenAI is available
    if (!process.env.OPENAI_API_KEY) {
      console.warn('OpenAI API key not found. Using fallback translation.');
      return {
        title: `[Traducir] ${title}`,
        content: `[Este artículo necesita traducción del inglés al español]\n\n${content}`
      };
    }

    const systemPrompt = `You are a professional English-to-Spanish translator. Translate articles naturally while preserving the tone and style.

CRITICAL: Respond with JSON containing the Spanish translations.`;

    const userPrompt = `Translate this English article to Spanish:

Title: ${title}

Content: ${content.substring(0, 2000)}${content.length > 2000 ? '...' : ''}

Respond with JSON:
{
  "title": "Spanish translation of title",
  "content": "Spanish translation of full content"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const translated = JSON.parse(response.choices[0]?.message?.content || '{}');

    console.log('✅ Translation successful:', {
      originalTitle: title.substring(0, 50),
      translatedTitle: translated.title?.substring(0, 50),
    });

    return {
      title: translated.title || title,
      content: translated.content || content,
    };
  } catch (error) {
    console.error('❌ Translation failed:', error);
    // Return fallback content if translation fails
    return {
      title: `[Traducir] ${title}`,
      content: `[Este artículo necesita traducción del inglés al español]\n\n${content}`
    };
  }
}
