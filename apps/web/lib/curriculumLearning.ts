import type { Lesson, FeedbackEvent } from './types';

/**
 * CURRICULUM LEARNING: Adaptive Difficulty Progression
 *
 * Automatically adjusts content difficulty based on performance, keeping the user
 * in the "Zone of Proximal Development" - challenging but not frustrating.
 *
 * Key concepts:
 * 1. Zone of Proximal Development (ZPD): Sweet spot between too easy and too hard
 * 2. Mastery-based progression: Don't advance until current level is mastered
 * 3. Adaptive pacing: Speed up or slow down based on performance
 * 4. Spiral curriculum: Revisit concepts at increasing difficulty
 */

export interface DifficultyStats {
  level: number;
  attempts: number;
  successes: number;
  failures: number;
  successRate: number;
  recentSuccessRate: number; // Last 5 attempts
  mastery: 'struggling' | 'learning' | 'mastering' | 'mastered';
}

export interface CurriculumState {
  currentDifficulty: number; // 1-5
  optimalDifficulty: number; // Recommended next level
  progressionRate: 'slow' | 'steady' | 'fast'; // How quickly to increase difficulty
  needsReview: boolean; // Should review easier content
  readyToAdvance: boolean; // Ready for harder content
}

export interface DifficultyRecommendation {
  targetDifficulty: number;
  reason: string;
  confidence: number;
  adjustmentType: 'increase' | 'decrease' | 'maintain' | 'review';
}

/**
 * Calculate statistics for each difficulty level
 */
export function calculateDifficultyStats(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): Record<number, DifficultyStats> {
  const stats: Record<number, DifficultyStats> = {};

  // Initialize stats for all difficulty levels
  for (let level = 1; level <= 5; level++) {
    stats[level] = {
      level,
      attempts: 0,
      successes: 0,
      failures: 0,
      successRate: 0,
      recentSuccessRate: 0,
      mastery: 'learning',
    };
  }

  // Calculate stats from lessons
  lessons.forEach((lesson) => {
    const difficulty = lesson.difficulty;
    const fb = feedback.find((f) => f.lessonId === lesson.id);

    if (fb && stats[difficulty]) {
      stats[difficulty].attempts++;
      if (fb.reaction === 'love') {
        stats[difficulty].successes++;
      } else {
        stats[difficulty].failures++;
      }
    }
  });

  // Calculate success rates and mastery levels
  for (const level of Object.keys(stats)) {
    const stat = stats[Number(level)];

    if (stat.attempts > 0) {
      stat.successRate = stat.successes / stat.attempts;

      // Recent success rate (last 5 of this difficulty)
      const recentLessons = lessons
        .filter((l) => l.difficulty === Number(level))
        .slice(-5);

      const recentFeedback = recentLessons
        .map((l) => feedback.find((f) => f.lessonId === l.id))
        .filter((f) => f !== undefined);

      const recentSuccesses = recentFeedback.filter(
        (f) => f?.reaction === 'love'
      ).length;

      stat.recentSuccessRate =
        recentFeedback.length > 0
          ? recentSuccesses / recentFeedback.length
          : stat.successRate;

      // Determine mastery level
      if (stat.attempts < 3) {
        stat.mastery = 'learning';
      } else if (stat.recentSuccessRate < 0.4) {
        stat.mastery = 'struggling';
      } else if (stat.recentSuccessRate < 0.7) {
        stat.mastery = 'learning';
      } else if (stat.recentSuccessRate < 0.85) {
        stat.mastery = 'mastering';
      } else {
        stat.mastery = 'mastered';
      }
    }
  }

  return stats;
}

/**
 * Determine optimal difficulty based on Zone of Proximal Development
 * Target: 70-80% success rate (challenging but achievable)
 */
export function determineOptimalDifficulty(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): DifficultyRecommendation {
  if (lessons.length < 3) {
    return {
      targetDifficulty: 2, // Start at beginner-intermediate
      reason: 'Starting at beginner level to establish baseline',
      confidence: 0.5,
      adjustmentType: 'maintain',
    };
  }

  const stats = calculateDifficultyStats(lessons, feedback);

  // Get current difficulty (most recent lesson)
  const currentDifficulty = lessons[lessons.length - 1].difficulty;
  const currentStats = stats[currentDifficulty];

  // Not enough data at current level
  if (currentStats.attempts < 3) {
    return {
      targetDifficulty: currentDifficulty,
      reason: 'Gathering more data at current level',
      confidence: 0.6,
      adjustmentType: 'maintain',
    };
  }

  // Struggling at current level (< 40% recent success)
  if (currentStats.recentSuccessRate < 0.4) {
    const newDifficulty = Math.max(1, currentDifficulty - 1);
    return {
      targetDifficulty: newDifficulty,
      reason: `Recent success rate too low (${Math.round(currentStats.recentSuccessRate * 100)}%). Reducing difficulty to build confidence.`,
      confidence: 0.85,
      adjustmentType: 'decrease',
    };
  }

  // Mastering current level (> 85% recent success)
  if (
    currentStats.recentSuccessRate > 0.85 &&
    currentStats.attempts >= 5
  ) {
    const newDifficulty = Math.min(5, currentDifficulty + 1);
    return {
      targetDifficulty: newDifficulty,
      reason: `Strong mastery at level ${currentDifficulty} (${Math.round(currentStats.recentSuccessRate * 100)}% success). Ready for more challenge!`,
      confidence: 0.9,
      adjustmentType: 'increase',
    };
  }

  // In optimal zone (40-85% success)
  return {
    targetDifficulty: currentDifficulty,
    reason: `Optimal challenge level (${Math.round(currentStats.recentSuccessRate * 100)}% success). Maintaining current difficulty.`,
    confidence: 0.75,
    adjustmentType: 'maintain',
  };
}

/**
 * Calculate curriculum state
 */
export function calculateCurriculumState(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): CurriculumState {
  const stats = calculateDifficultyStats(lessons, feedback);
  const recommendation = determineOptimalDifficulty(lessons, feedback);

  const currentDifficulty =
    lessons.length > 0 ? lessons[lessons.length - 1].difficulty : 2;

  // Determine progression rate based on performance trend
  const recentLessons = lessons.slice(-10);
  const recentFeedback = recentLessons
    .map((l) => feedback.find((f) => f.lessonId === l.id))
    .filter((f) => f !== undefined);

  const recentSuccessRate =
    recentFeedback.length > 0
      ? recentFeedback.filter((f) => f?.reaction === 'love').length /
        recentFeedback.length
      : 0.5;

  let progressionRate: 'slow' | 'steady' | 'fast' = 'steady';
  if (recentSuccessRate > 0.85) {
    progressionRate = 'fast';
  } else if (recentSuccessRate < 0.5) {
    progressionRate = 'slow';
  }

  // Check if needs review (struggling at any level tried recently)
  const needsReview = Object.values(stats).some(
    (s) => s.attempts >= 3 && s.mastery === 'struggling'
  );

  // Ready to advance if mastered current level
  const currentStats = stats[currentDifficulty];
  const readyToAdvance =
    currentStats.attempts >= 5 && currentStats.mastery === 'mastered';

  return {
    currentDifficulty,
    optimalDifficulty: recommendation.targetDifficulty,
    progressionRate,
    needsReview,
    readyToAdvance,
  };
}

/**
 * Generate difficulty adjustment message for the AI
 */
export function generateDifficultyMessage(
  recommendation: DifficultyRecommendation,
  userFirstName: string
): string {
  switch (recommendation.adjustmentType) {
    case 'increase':
      return `${userFirstName}, you're crushing it! 🎉 ${recommendation.reason} I'm increasing the challenge level to keep you growing.`;

    case 'decrease':
      return `Hey ${userFirstName}, let's take it down a notch. ${recommendation.reason} I want to make sure you're building solid foundations.`;

    case 'review':
      return `${userFirstName}, I think it would help to review some fundamentals. ${recommendation.reason} This will make the harder stuff click better!`;

    case 'maintain':
      return `You're in the sweet spot, ${userFirstName}! ${recommendation.reason}`;

    default:
      return recommendation.reason;
  }
}

/**
 * Should we show a difficulty adjustment notification?
 */
export function shouldShowDifficultyAdjustment(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): { shouldShow: boolean; message?: string; type?: string } {
  if (lessons.length < 5) {
    return { shouldShow: false };
  }

  const recommendation = determineOptimalDifficulty(lessons, feedback);
  const currentDifficulty = lessons[lessons.length - 1].difficulty;

  // Only show if we're changing difficulty
  if (recommendation.targetDifficulty !== currentDifficulty) {
    return {
      shouldShow: true,
      message: generateDifficultyMessage(recommendation, 'Hey'),
      type: recommendation.adjustmentType,
    };
  }

  return { shouldShow: false };
}

/**
 * Get next difficulty level with adaptive pacing
 * Implements gradual increases and immediate decreases when struggling
 */
export function getNextDifficultyLevel(
  lessons: Lesson[],
  feedback: FeedbackEvent[],
  requestedDifficulty?: number
): number {
  // If user requests specific difficulty, respect it
  if (requestedDifficulty !== undefined) {
    return requestedDifficulty;
  }

  const recommendation = determineOptimalDifficulty(lessons, feedback);
  return recommendation.targetDifficulty;
}

/**
 * Generate curriculum insights for dashboard
 */
export function generateCurriculumInsights(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): string[] {
  const insights: string[] = [];

  if (lessons.length < 3) {
    return ['📚 Building your learning foundation...'];
  }

  const stats = calculateDifficultyStats(lessons, feedback);
  const state = calculateCurriculumState(lessons, feedback);

  // Current level mastery
  const currentStats = stats[state.currentDifficulty];
  insights.push(
    `📊 Level ${state.currentDifficulty}: ${currentStats.mastery === 'mastered' ? '✅' : currentStats.mastery === 'mastering' ? '🎯' : currentStats.mastery === 'struggling' ? '😓' : '📖'} ${currentStats.mastery} (${Math.round(currentStats.recentSuccessRate * 100)}% recent success)`
  );

  // Progression rate
  if (state.progressionRate === 'fast') {
    insights.push('🚀 Rapid progression - you\'re a quick learner!');
  } else if (state.progressionRate === 'slow') {
    insights.push('🐢 Taking it slow - building solid foundations');
  }

  // Ready to advance?
  if (state.readyToAdvance) {
    insights.push(
      `✨ Ready for level ${state.optimalDifficulty} - you've mastered the current level!`
    );
  }

  // Needs review?
  if (state.needsReview) {
    const strugglingLevels = Object.values(stats)
      .filter((s) => s.mastery === 'struggling')
      .map((s) => s.level);
    insights.push(
      `🔄 Consider reviewing level ${strugglingLevels.join(', ')} to strengthen foundations`
    );
  }

  return insights;
}

/**
 * Calculate overall curriculum progress
 * Returns percentage of mastery across all difficulty levels
 */
export function calculateOverallProgress(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): number {
  const stats = calculateDifficultyStats(lessons, feedback);

  const masteryScores = Object.values(stats).map((s) => {
    if (s.attempts === 0) return 0;

    switch (s.mastery) {
      case 'mastered':
        return 1.0;
      case 'mastering':
        return 0.7;
      case 'learning':
        return 0.4;
      case 'struggling':
        return 0.2;
      default:
        return 0;
    }
  });

  const averageMastery =
    masteryScores.reduce((sum, score) => sum + score, 0) / masteryScores.length;

  return averageMastery * 100; // Return as percentage
}
