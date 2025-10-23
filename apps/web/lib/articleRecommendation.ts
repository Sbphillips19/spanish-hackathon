import type {
  Article,
  ArticlePreference,
  ArticleFeatures,
  LearningPreferences,
  TopicPerformance,
  UserProfile,
} from './types';
import { rankTopicsByExperience } from './experienceSignals';

/**
 * Thompson Sampling for article feature selection
 * Based on Beta distribution for exploration-exploitation balance
 */
export function thompsonSample(preference: ArticlePreference): number {
  // Beta distribution parameters (Bayesian approach)
  const alpha = preference.successCount + 1; // Prior: start at 1
  const beta = preference.failureCount + 1;

  // Sample from Beta(alpha, beta) using simplified approximation
  // In production, would use proper Beta sampling
  const mean = alpha / (alpha + beta);
  const variance = (alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1));
  const stdDev = Math.sqrt(variance);

  // Add random exploration bonus
  const sample = mean + (Math.random() - 0.5) * stdDev * 2;

  return Math.max(0, Math.min(1, sample));
}

/**
 * Calculate exploration bonus for underexplored features
 * UCB (Upper Confidence Bound) approach
 */
export function calculateExplorationBonus(
  preference: ArticlePreference,
  totalArticles: number
): number {
  const totalTrials = preference.successCount + preference.failureCount;

  if (totalTrials === 0) return 1.0; // Maximal exploration for untried features

  // UCB formula: sqrt(2 * ln(total) / trials)
  const bonus = Math.sqrt((2 * Math.log(totalArticles + 1)) / totalTrials);

  return Math.min(bonus, 1.0);
}

/**
 * Score an article based on learned preferences
 * Uses Thompson Sampling for each feature
 */
export function scoreArticle(
  article: Article,
  articlePreferences: Record<string, ArticlePreference>,
  totalArticles: number,
  explorationRate: number = 0.1
): number {
  if (!article.features) return 0.5; // Neutral score if no features

  const features = article.features;
  const featureKeys = [
    `length:${features.length}`,
    `tone:${features.tone}`,
    `style:${features.style}`,
    `topic:${article.topic}`,
    `difficulty:${article.difficulty}`,
  ];

  let totalScore = 0;
  let featureCount = 0;

  for (const featureKey of featureKeys) {
    const preference = articlePreferences[featureKey] || {
      feature: featureKey,
      successCount: 0,
      failureCount: 0,
      explorationBonus: 1.0,
    };

    // Thompson Sampling score for this feature
    const sampledScore = thompsonSample(preference);

    // Add exploration bonus
    const explorationBonus = calculateExplorationBonus(preference, totalArticles);

    // Weighted combination
    const featureScore = sampledScore * (1 - explorationRate) + explorationBonus * explorationRate;

    totalScore += featureScore;
    featureCount++;
  }

  return featureCount > 0 ? totalScore / featureCount : 0.5;
}

/**
 * Update preferences based on user feedback
 */
export function updateArticlePreferences(
  article: Article,
  liked: boolean,
  currentPreferences: Record<string, ArticlePreference>
): Record<string, ArticlePreference> {
  if (!article.features) return currentPreferences;

  const features = article.features;
  const featureKeys = [
    `length:${features.length}`,
    `tone:${features.tone}`,
    `style:${features.style}`,
    `topic:${article.topic}`,
    `difficulty:${article.difficulty}`,
  ];

  const updated = { ...currentPreferences };

  for (const featureKey of featureKeys) {
    if (!updated[featureKey]) {
      updated[featureKey] = {
        feature: featureKey,
        successCount: 0,
        failureCount: 0,
        explorationBonus: 1.0,
      };
    }

    // Update counts based on feedback
    if (liked) {
      updated[featureKey].successCount++;
    } else {
      updated[featureKey].failureCount++;
    }
  }

  return updated;
}

/**
 * Select best article features to generate based on current preferences
 * Returns feature recommendations for AI generation
 */
export function selectOptimalFeatures(
  articlePreferences: Record<string, ArticlePreference>,
  userProfile: UserProfile,
  learningPreferences: LearningPreferences | undefined,
  topicPerformance: Record<string, TopicPerformance> | undefined,
  totalArticles: number,
  explorationRate: number = 0.1
): Partial<ArticleFeatures> & { topic: string } {
  const lengthOptions = ['short', 'medium', 'long'] as const;
  const toneOptions = ['casual', 'formal', 'humorous'] as const;
  const styleOptions = ['news', 'opinion', 'tutorial', 'story'] as const;

  const lengthPriority =
    learningPreferences?.preferredContentLength
      ? { [`length:${learningPreferences.preferredContentLength}`]: 0.12 }
      : undefined;

  // Score each option using Thompson Sampling
  const bestLength = selectBest(
    lengthOptions.map(l => `length:${l}`),
    articlePreferences,
    totalArticles,
    lengthPriority
  );

  const bestTone = selectBest(
    toneOptions.map(t => `tone:${t}`),
    articlePreferences,
    totalArticles
  );

  const bestStyle = selectBest(
    styleOptions.map(s => `style:${s}`),
    articlePreferences,
    totalArticles
  );

  const rankedTopics = rankTopicsByExperience({
    interests: userProfile.interests,
    preferences: learningPreferences,
    topicPerformance,
  });

  const topicCandidates = rankedTopics.length > 0
    ? rankedTopics
    : [...userProfile.interests];

  const topicScores = topicCandidates.map(topic => {
    let score = scoreFeature(`topic:${topic}`, articlePreferences, totalArticles);

    const perf = topicPerformance?.[topic];
    if (perf) {
      score = score * (1 - explorationRate) + perf.successRate * explorationRate;
      score += perf.recencyScore * 0.1;
    }

    if (learningPreferences?.likedTopics?.includes(topic)) {
      score += 0.08;
    }

    if (learningPreferences?.dislikedTopics?.includes(topic)) {
      score *= 0.4;
    }

    return {
      topic,
      score,
    };
  });

  topicScores.sort((a, b) => b.score - a.score);
  const bestTopic =
    topicScores[0]?.topic ||
    learningPreferences?.likedTopics?.[0] ||
    userProfile.interests[0];

  return {
    length: bestLength?.split(':')[1] as 'short' | 'medium' | 'long',
    tone: bestTone?.split(':')[1] as 'casual' | 'formal' | 'humorous',
    style: bestStyle?.split(':')[1] as 'news' | 'opinion' | 'tutorial' | 'story',
    topic: bestTopic,
  };
}

function selectBest(
  options: string[],
  preferences: Record<string, ArticlePreference>,
  totalArticles: number,
  priorityBoosts?: Record<string, number>
): string {
  const scored = options.map(option => ({
    option,
    score: scoreFeature(option, preferences, totalArticles) +
      (priorityBoosts?.[option] ?? 0),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored[0].option;
}

function scoreFeature(
  featureKey: string,
  preferences: Record<string, ArticlePreference>,
  totalArticles: number
): number {
  const preference = preferences[featureKey] || {
    feature: featureKey,
    successCount: 0,
    failureCount: 0,
    explorationBonus: 1.0,
  };

  const sampledScore = thompsonSample(preference);
  const explorationBonus = calculateExplorationBonus(preference, totalArticles);

  // Favor exploration for untried features
  return sampledScore * 0.7 + explorationBonus * 0.3;
}

/**
 * Get top performing article features for insights
 */
export function getTopFeatures(
  preferences: Record<string, ArticlePreference>,
  topN: number = 5
): Array<{ feature: string; successRate: number; trials: number }> {
  const features = Object.values(preferences)
    .map(pref => ({
      feature: pref.feature,
      successRate: pref.successCount / Math.max(1, pref.successCount + pref.failureCount),
      trials: pref.successCount + pref.failureCount,
    }))
    .filter(f => f.trials > 0)
    .sort((a, b) => b.successRate - a.successRate)
    .slice(0, topN);

  return features;
}
