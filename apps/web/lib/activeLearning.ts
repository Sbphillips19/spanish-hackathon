import type { Lesson, FeedbackEvent, ArticlePreference } from './types';

/**
 * ACTIVE LEARNING: Strategic Feedback Requests
 *
 * Instead of waiting for passive feedback, actively query the user on examples
 * where the AI is most uncertain. This maximizes information gain per interaction.
 *
 * Key concepts:
 * 1. Uncertainty Sampling: Request feedback where confidence is lowest
 * 2. Query-by-Committee: Ask when multiple strategies disagree
 * 3. Expected Model Change: Prioritize examples that would most change beliefs
 * 4. Entropy-Based: Target areas with highest entropy (uncertainty)
 */

export interface UncertaintyScore {
  feature: string;
  uncertainty: number; // 0-1, higher = more uncertain
  sampleSize: number;
  reason: string;
}

export interface FeedbackQuery {
  message: string;
  reason: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  lessonType?: string;
  topic?: string;
  feature?: string;
}

/**
 * Calculate uncertainty for an article preference using Beta distribution variance
 * Higher variance = more uncertainty
 */
export function calculatePreferenceUncertainty(
  preference: ArticlePreference
): number {
  const alpha = preference.successCount + 1;
  const beta = preference.failureCount + 1;

  // Beta distribution variance
  const variance = (alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1));

  // Normalize to 0-1 scale (max variance is 0.0625 when alpha=beta=1)
  return Math.sqrt(variance / 0.0625);
}

/**
 * Identify features with highest uncertainty
 * These are the areas where feedback would be most valuable
 */
export function identifyUncertainFeatures(
  articlePreferences: Record<string, ArticlePreference>,
  minTrials: number = 1
): UncertaintyScore[] {
  const uncertainties: UncertaintyScore[] = [];

  for (const [feature, pref] of Object.entries(articlePreferences)) {
    const totalTrials = pref.successCount + pref.failureCount;

    if (totalTrials < minTrials) {
      // Untried or very few trials = maximum uncertainty
      uncertainties.push({
        feature,
        uncertainty: 1.0,
        sampleSize: totalTrials,
        reason: totalTrials === 0 ? 'Never tried' : 'Very few trials',
      });
    } else {
      const uncertainty = calculatePreferenceUncertainty(pref);

      if (uncertainty > 0.3) { // Only include moderate to high uncertainty
        uncertainties.push({
          feature,
          uncertainty,
          sampleSize: totalTrials,
          reason: 'High variance in feedback',
        });
      }
    }
  }

  return uncertainties.sort((a, b) => b.uncertainty - a.uncertainty);
}

/**
 * Calculate entropy of a preference distribution
 * Entropy measures how "mixed" or uncertain the outcomes are
 * Max entropy = 1 (50/50 split), Min entropy = 0 (100% one way)
 */
export function calculateEntropy(preference: ArticlePreference): number {
  const total = preference.successCount + preference.failureCount;
  if (total === 0) return 1; // Maximum uncertainty

  const p = preference.successCount / total;
  const q = preference.failureCount / total;

  // Shannon entropy
  const entropy =
    -(p > 0 ? p * Math.log2(p) : 0) - (q > 0 ? q * Math.log2(q) : 0);

  return entropy; // Returns 0-1
}

/**
 * Identify features with highest entropy (most ambiguous feedback)
 */
export function identifyAmbiguousFeatures(
  articlePreferences: Record<string, ArticlePreference>,
  minTrials: number = 3
): UncertaintyScore[] {
  const ambiguous: UncertaintyScore[] = [];

  for (const [feature, pref] of Object.entries(articlePreferences)) {
    const totalTrials = pref.successCount + pref.failureCount;

    if (totalTrials >= minTrials) {
      const entropy = calculateEntropy(pref);

      // High entropy (close to 1) means mixed signals
      if (entropy > 0.7) {
        ambiguous.push({
          feature,
          uncertainty: entropy,
          sampleSize: totalTrials,
          reason: 'Mixed feedback signals',
        });
      }
    }
  }

  return ambiguous.sort((a, b) => b.uncertainty - a.uncertainty);
}

/**
 * Calculate disagreement between different lesson types
 * High disagreement = uncertain which type to use
 */
export function calculateContentTypeDisagreement(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): UncertaintyScore[] {
  const typeStats: Record<
    string,
    { loved: number; disliked: number; total: number }
  > = {};

  lessons.forEach((lesson) => {
    const fb = feedback.find((f) => f.lessonId === lesson.id);
    if (!fb) return;

    if (!typeStats[lesson.type]) {
      typeStats[lesson.type] = { loved: 0, disliked: 0, total: 0 };
    }

    typeStats[lesson.type].total++;
    if (fb.reaction === 'love') typeStats[lesson.type].loved++;
    if (fb.reaction === 'dislike') typeStats[lesson.type].disliked++;
  });

  const uncertainties: UncertaintyScore[] = [];

  for (const [type, stats] of Object.entries(typeStats)) {
    if (stats.total < 3) continue;

    const successRate = stats.loved / stats.total;

    // Uncertainty is highest near 50%
    const uncertainty = 1 - Math.abs(successRate - 0.5) * 2;

    if (uncertainty > 0.5) {
      uncertainties.push({
        feature: `type:${type}`,
        uncertainty,
        sampleSize: stats.total,
        reason: `Success rate near 50% (${Math.round(successRate * 100)}%)`,
      });
    }
  }

  return uncertainties.sort((a, b) => b.uncertainty - a.uncertainty);
}

/**
 * Generate a feedback query for a high-uncertainty area
 * This is what we'll show the user to get targeted feedback
 */
export function generateFeedbackQuery(
  uncertainScore: UncertaintyScore,
  userFirstName: string
): FeedbackQuery {
  const [category, value] = uncertainScore.feature.split(':');

  // Critical priority if never tried
  if (uncertainScore.sampleSize === 0) {
    return {
      message: `Hey ${userFirstName}, I've never tried giving you ${category === 'type' ? value + ' lessons' : value + ' ' + category}. Mind if I experiment with this to see if you like it?`,
      reason: uncertainScore.reason,
      priority: 'critical',
      feature: uncertainScore.feature,
    };
  }

  // High priority for mixed signals
  if (uncertainScore.reason.includes('Mixed feedback')) {
    return {
      message: `${userFirstName}, I'm getting mixed signals on ${value} ${category}. You've loved it sometimes and disliked it other times. Let me try again so I can learn more precisely what works for you.`,
      reason: uncertainScore.reason,
      priority: 'high',
      feature: uncertainScore.feature,
    };
  }

  // Medium priority for high variance
  return {
    message: `I'm still learning whether you prefer ${value} ${category}. Can I try another one to get more confident in my understanding?`,
    reason: uncertainScore.reason,
    priority: 'medium',
    feature: uncertainScore.feature,
  };
}

/**
 * Determine if we should request explicit feedback
 * Returns true if there are high-value learning opportunities
 */
export function shouldRequestFeedback(
  lessons: Lesson[],
  feedback: FeedbackEvent[],
  articlePreferences: Record<string, ArticlePreference>
): { shouldAsk: boolean; query?: FeedbackQuery } {
  // Don't ask too early
  if (lessons.length < 3) {
    return { shouldAsk: false };
  }

  // Identify uncertain areas
  const uncertainFeatures = identifyUncertainFeatures(articlePreferences, 0);
  const ambiguousFeatures = identifyAmbiguousFeatures(articlePreferences, 3);
  const contentDisagreements = calculateContentTypeDisagreement(
    lessons,
    feedback
  );

  // Prioritize critical uncertainties (never tried)
  const criticalUncertainties = uncertainFeatures.filter(
    (u) => u.sampleSize === 0
  );
  if (criticalUncertainties.length > 0 && Math.random() < 0.3) {
    // 30% chance to ask about untried features
    const uncertain = criticalUncertainties[0];
    return {
      shouldAsk: true,
      query: generateFeedbackQuery(uncertain, 'Hey'),
    };
  }

  // Next priority: high ambiguity (mixed signals)
  if (ambiguousFeatures.length > 0 && Math.random() < 0.2) {
    // 20% chance
    const ambiguous = ambiguousFeatures[0];
    return {
      shouldAsk: true,
      query: generateFeedbackQuery(ambiguous, 'Hey'),
    };
  }

  // Next: content type disagreements
  if (contentDisagreements.length > 0 && Math.random() < 0.15) {
    // 15% chance
    const disagreement = contentDisagreements[0];
    return {
      shouldAsk: true,
      query: generateFeedbackQuery(disagreement, 'Hey'),
    };
  }

  return { shouldAsk: false };
}

/**
 * Select next lesson type that maximizes information gain
 * Balances between exploration (high uncertainty) and exploitation (known success)
 */
export function selectNextLessonForLearning(
  lessons: Lesson[],
  feedback: FeedbackEvent[],
  articlePreferences: Record<string, ArticlePreference>,
  explorationRate: number = 0.25 // 25% exploration by default
): {
  recommendedType: string;
  reason: string;
  expectedInformationGain: number;
} {
  const contentDisagreements = calculateContentTypeDisagreement(
    lessons,
    feedback
  );

  // If we have high-uncertainty content types, prioritize them during exploration
  if (contentDisagreements.length > 0 && Math.random() < explorationRate) {
    const mostUncertain = contentDisagreements[0];
    const type = mostUncertain.feature.split(':')[1];

    return {
      recommendedType: type,
      reason: `High uncertainty about your preference for ${type} content (${Math.round(mostUncertain.uncertainty * 100)}% uncertain). This will help me learn faster.`,
      expectedInformationGain: mostUncertain.uncertainty,
    };
  }

  // Otherwise, use standard strategy
  return {
    recommendedType: 'article', // Default
    reason: 'Using standard teaching strategy',
    expectedInformationGain: 0.1,
  };
}

/**
 * Generate insights about current uncertainty state
 * Shows user what the AI is still learning about them
 */
export function generateUncertaintyInsights(
  articlePreferences: Record<string, ArticlePreference>,
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): string[] {
  const insights: string[] = [];

  const uncertainFeatures = identifyUncertainFeatures(articlePreferences, 1);
  const ambiguousFeatures = identifyAmbiguousFeatures(articlePreferences, 3);

  // Untried features
  const untried = uncertainFeatures.filter((u) => u.sampleSize === 0);
  if (untried.length > 0) {
    insights.push(
      `📍 Still exploring: I haven't tried ${untried.slice(0, 2).map((u) => u.feature.split(':')[1]).join(', ')} yet`
    );
  }

  // Ambiguous features
  if (ambiguousFeatures.length > 0) {
    insights.push(
      `🤔 Mixed signals on: ${ambiguousFeatures.slice(0, 2).map((a) => a.feature.split(':')[1]).join(', ')} (need more data to be confident)`
    );
  }

  // High confidence features
  const confident = Object.entries(articlePreferences)
    .filter(([_, pref]) => {
      const total = pref.successCount + pref.failureCount;
      return total >= 5 && calculatePreferenceUncertainty(pref) < 0.2;
    })
    .map(([feature]) => feature);

  if (confident.length > 0) {
    insights.push(
      `✅ Very confident about: ${confident.slice(0, 2).map((f) => f.split(':')[1]).join(', ')}`
    );
  }

  return insights;
}
