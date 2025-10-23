/**
 * Intelligent News Recommendation System
 * Integrates News Pulse with Thompson Sampling for personalized recommendations
 */

import { fetchNewsByInterests, NewsArticle, NewsCategory } from './newsRssFeed';
import { selectOptimalFeatures, updateArticlePreferences } from './articleRecommendation';
import { computeTopicPerformance } from './experienceSignals';
import { determineOptimalDifficulty } from './curriculumLearning';
import type { UserProfile, ArticleFeatures } from './types';

/**
 * STEP 1: Get personalized news recommendations using Thompson Sampling
 * This is where the AI gets smart - it learns what you like!
 */
export async function getIntelligentNewsRecommendations(
  userProfile: UserProfile,
  limit: number = 20
): Promise<NewsArticle[]> {
  // 1. Use Thompson Sampling to determine optimal article features
  const optimalFeatures = selectOptimalFeatures(userProfile.articlePreferences);

  console.log('🧠 AI Selected These Features:', {
    topics: optimalFeatures.topic,
    length: optimalFeatures.length,
    tone: optimalFeatures.tone,
    style: optimalFeatures.style,
  });

  // 2. Map optimal topics to news categories
  const newsCategories = optimalFeatures.topic.map(topic => topic as NewsCategory);

  // 3. Fetch news matching preferred categories
  const articles = await fetchNewsByInterests(newsCategories, limit * 2);

  // 4. Score and rank articles based on learned preferences
  const scoredArticles = articles.map(article => {
    const features: ArticleFeatures = {
      topic: article.category,
      length: article.content.length < 300 ? 'short' : article.content.length < 600 ? 'medium' : 'long',
      tone: 'casual', // News articles are typically casual
      style: 'news',
      visuallyRich: !!article.imageUrl,
      timeSensitive: isRecent(article.pubDate),
    };

    const score = scoreArticleWithPreferences(features, userProfile.articlePreferences);

    return { article, score, features };
  });

  // 5. Sort by score and return top results
  scoredArticles.sort((a, b) => b.score - a.score);

  return scoredArticles.slice(0, limit).map(item => item.article);
}

/**
 * STEP 2: Record user engagement to update the AI
 * This is how the system learns and gets smarter!
 */
export function recordNewsEngagement(
  article: NewsArticle,
  engagement: {
    read: boolean;          // Did they read it?
    timeSpent: number;      // How long (seconds)?
    completed: boolean;     // Did they finish?
    listened: boolean;      // Did they use TTS?
    liked: boolean | null;  // ❤️ or 🙅
  }
) {
  // Determine if this was a successful recommendation
  const success = calculateEngagementSuccess(engagement);

  // Extract article features
  const features: ArticleFeatures = {
    topic: article.category,
    length: article.content.length < 300 ? 'short' : article.content.length < 600 ? 'medium' : 'long',
    tone: 'casual',
    style: 'news',
    visuallyRich: !!article.imageUrl,
    timeSensitive: isRecent(article.pubDate),
  };

  // Update Thompson Sampling preferences
  updateArticlePreferences(features, success);

  console.log('📊 Updated AI preferences:', {
    article: article.title,
    features,
    success,
    message: success
      ? '✅ AI will show more like this!'
      : '❌ AI will show less like this!',
  });
}

/**
 * Score an article based on learned preferences
 */
function scoreArticleWithPreferences(
  features: ArticleFeatures,
  preferences: any
): number {
  let score = 50; // Base score

  // Topic preference (40% weight)
  if (preferences.topic?.[features.topic]) {
    const topicPref = preferences.topic[features.topic];
    const successRate = topicPref.successes / (topicPref.successes + topicPref.failures);
    score += successRate * 40;
  }

  // Length preference (20% weight)
  if (preferences.length?.[features.length]) {
    const lengthPref = preferences.length[features.length];
    const successRate = lengthPref.successes / (lengthPref.successes + lengthPref.failures);
    score += successRate * 20;
  }

  // Tone preference (15% weight)
  if (preferences.tone?.[features.tone]) {
    const tonePref = preferences.tone[features.tone];
    const successRate = tonePref.successes / (tonePref.successes + tonePref.failures);
    score += successRate * 15;
  }

  // Style preference (15% weight)
  if (preferences.style?.[features.style]) {
    const stylePref = preferences.style[features.style];
    const successRate = stylePref.successes / (stylePref.successes + stylePref.failures);
    score += successRate * 15;
  }

  // Visual content bonus (5% weight)
  if (features.visuallyRich && preferences.visuallyRich) {
    const visualPref = preferences.visuallyRich;
    const successRate = visualPref.successes / (visualPref.successes + visualPref.failures);
    score += successRate * 5;
  }

  // Recency bonus (5% weight)
  if (features.timeSensitive && preferences.timeSensitive) {
    const timePref = preferences.timeSensitive;
    const successRate = timePref.successes / (timePref.successes + timePref.failures);
    score += successRate * 5;
  }

  return score;
}

/**
 * Calculate if engagement was successful
 */
function calculateEngagementSuccess(engagement: {
  read: boolean;
  timeSpent: number;
  completed: boolean;
  listened: boolean;
  liked: boolean | null;
}): boolean {
  // Explicit feedback (most important)
  if (engagement.liked !== null) {
    return engagement.liked;
  }

  // Implicit feedback based on behavior
  let score = 0;

  if (engagement.read) score += 30;
  if (engagement.completed) score += 40;
  if (engagement.listened) score += 15;

  // Time spent (15 points)
  if (engagement.timeSpent > 120) score += 15; // 2+ minutes
  else if (engagement.timeSpent > 60) score += 10; // 1+ minute
  else if (engagement.timeSpent > 30) score += 5; // 30+ seconds

  // Success if score >= 60
  return score >= 60;
}

/**
 * Check if article is recent
 */
function isRecent(pubDate: Date): boolean {
  const daysSince = (Date.now() - pubDate.getTime()) / (1000 * 60 * 60 * 24);
  return daysSince < 2; // Published within last 2 days
}

/**
 * Get explanation of why an article was recommended
 */
export function explainRecommendation(
  article: NewsArticle,
  userProfile: UserProfile
): string {
  const features: ArticleFeatures = {
    topic: article.category,
    length: article.content.length < 300 ? 'short' : 'medium',
    tone: 'casual',
    style: 'news',
    visuallyRich: !!article.imageUrl,
    timeSensitive: isRecent(article.pubDate),
  };

  const reasons: string[] = [];

  // Topic preference
  const topicPref = userProfile.articlePreferences.topic?.[features.topic];
  if (topicPref) {
    const rate = (topicPref.successes / (topicPref.successes + topicPref.failures)) * 100;
    if (rate > 70) {
      reasons.push(`You engage with ${features.topic} articles ${Math.round(rate)}% of the time`);
    }
  }

  // Length preference
  const lengthPref = userProfile.articlePreferences.length?.[features.length];
  if (lengthPref) {
    const rate = (lengthPref.successes / (lengthPref.successes + lengthPref.failures)) * 100;
    if (rate > 70) {
      reasons.push(`You prefer ${features.length} articles (${Math.round(rate)}% success rate)`);
    }
  }

  // Recency
  if (features.timeSensitive) {
    reasons.push('This is breaking news from the last 48 hours');
  }

  return reasons.length > 0
    ? `Recommended because: ${reasons.join('; ')}`
    : 'Recommended to explore your preferences';
}

/**
 * Get learning progress summary
 */
export interface LearningProgress {
  totalArticlesRead: number;
  confidenceLevel: number; // 0-100
  topPreferences: Array<{ feature: string; value: string; confidence: number }>;
  learningStatus: 'exploring' | 'learning' | 'confident';
}

export function getLearningProgress(userProfile: UserProfile): LearningProgress {
  const prefs = userProfile.articlePreferences;

  // Count total interactions
  let totalInteractions = 0;
  Object.values(prefs.topic || {}).forEach((p: any) => {
    totalInteractions += p.successes + p.failures;
  });

  // Calculate confidence (based on number of interactions)
  const confidence = Math.min(100, (totalInteractions / 50) * 100);

  // Determine learning status
  let status: 'exploring' | 'learning' | 'confident';
  if (totalInteractions < 10) status = 'exploring';
  else if (totalInteractions < 30) status = 'learning';
  else status = 'confident';

  // Get top preferences
  const topPreferences: Array<{ feature: string; value: string; confidence: number }> = [];

  // Topics
  Object.entries(prefs.topic || {}).forEach(([topic, data]: [string, any]) => {
    const total = data.successes + data.failures;
    if (total >= 3) {
      const conf = (data.successes / total) * 100;
      topPreferences.push({ feature: 'topic', value: topic, confidence: Math.round(conf) });
    }
  });

  // Length
  Object.entries(prefs.length || {}).forEach(([length, data]: [string, any]) => {
    const total = data.successes + data.failures;
    if (total >= 3) {
      const conf = (data.successes / total) * 100;
      topPreferences.push({ feature: 'length', value: length, confidence: Math.round(conf) });
    }
  });

  topPreferences.sort((a, b) => b.confidence - a.confidence);

  return {
    totalArticlesRead: totalInteractions,
    confidenceLevel: Math.round(confidence),
    topPreferences: topPreferences.slice(0, 5),
    learningStatus: status,
  };
}
