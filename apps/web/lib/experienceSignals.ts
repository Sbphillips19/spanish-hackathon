import type {
  FeedbackEvent,
  LearningPreferences,
  Lesson,
  TopicPerformance,
  VocabularyGap,
  WordClickEvent,
} from './types';

/**
 * Build a map of topic -> performance metrics derived from lessons and feedback.
 * Used to help the AI understand which topics resonate and where to explore next.
 */
export function computeTopicPerformance(
  lessons: Lesson[] = [],
  feedback: FeedbackEvent[] = []
): Record<string, TopicPerformance> {
  if (lessons.length === 0 || feedback.length === 0) {
    return {};
  }

  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const sortedFeedback = [...feedback].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const stats: Record<string, TopicPerformance> = {};

  sortedFeedback.forEach((event, index) => {
    const lesson = lessonById.get(event.lessonId);
    if (!lesson || !lesson.topic) {
      return;
    }

    const topicKey = lesson.topic;
    const recencyWeight = sortedFeedback.length > 0
      ? (index + 1) / sortedFeedback.length
      : 1;

    if (!stats[topicKey]) {
      stats[topicKey] = {
        topic: topicKey,
        loves: 0,
        dislikes: 0,
        total: 0,
        successRate: 0,
        recencyScore: 0,
        lastFeedbackTimestamp: null,
      };
    }

    const topicStats = stats[topicKey];
    topicStats.total += 1;

    if (event.reaction === 'love') {
      topicStats.loves += 1;
      topicStats.recencyScore += recencyWeight;
    } else if (event.reaction === 'dislike') {
      topicStats.dislikes += 1;
      topicStats.recencyScore -= recencyWeight;
    }

    topicStats.lastFeedbackTimestamp = event.timestamp;
  });

  Object.values(stats).forEach((topicStats) => {
    topicStats.successRate = topicStats.total > 0
      ? topicStats.loves / topicStats.total
      : 0;

    // Normalize recency score to -1..1
    const normalizedRecency = topicStats.total > 0
      ? topicStats.recencyScore / topicStats.total
      : 0;

    topicStats.recencyScore = Math.max(-1, Math.min(1, normalizedRecency));
  });

  return stats;
}

/**
 * Rank topics by combining interests with empirical performance and recency.
 * Returns topics in descending order of priority.
 */
export function rankTopicsByExperience(options: {
  interests?: string[];
  preferences?: LearningPreferences;
  topicPerformance?: Record<string, TopicPerformance>;
  explorationBias?: number; // 0-1 weighting for exploring under-represented interests
}): string[] {
  const {
    interests = [],
    preferences,
    topicPerformance = {},
    explorationBias = 0.2,
  } = options;

  const liked = new Set(preferences?.likedTopics ?? []);
  const disliked = new Set(preferences?.dislikedTopics ?? []);

  const topicCandidates = new Set([
    ...interests,
    ...(preferences?.likedTopics ?? []),
    ...(preferences?.dislikedTopics ?? []),
    ...Object.keys(topicPerformance),
  ]);

  const ranked = Array.from(topicCandidates).map((topic) => {
    const perf = topicPerformance[topic];
    let score = 0.5;

    if (interests.includes(topic)) score += 0.15;
    if (liked.has(topic)) score += 0.2;
    if (disliked.has(topic)) score -= 0.35;

    if (perf) {
      score += (perf.successRate - 0.5) * 0.6;
      score += perf.recencyScore * 0.25;
    }

    const trials = perf?.total ?? 0;
    if (trials === 0 && (interests.includes(topic) || liked.has(topic))) {
      score += explorationBias;
    }

    return {
      topic,
      score: Math.max(0, Math.min(1.2, score)),
      trials,
    };
  });

  ranked.sort((a, b) => {
    if (b.score === a.score) {
      return (b.trials ?? 0) - (a.trials ?? 0);
    }
    return b.score - a.score;
  });

  return ranked.map((entry) => entry.topic);
}

/**
 * Surface the vocabulary gaps that need the most attention.
 */
export function getTopVocabularyGaps(
  gaps: Record<string, VocabularyGap> = {},
  limit: number = 5
): VocabularyGap[] {
  return Object.values(gaps)
    .sort((a, b) => {
      if (b.needsReview !== a.needsReview) {
        return Number(b.needsReview) - Number(a.needsReview);
      }
      if (b.clickCount !== a.clickCount) {
        return b.clickCount - a.clickCount;
      }
      return new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime();
    })
    .slice(0, limit);
}

/**
 * Highlight recently clicked words to encourage follow-up practice.
 */
export function getRecentWordClicks(
  wordClicks: WordClickEvent[] = [],
  limit: number = 5
): WordClickEvent[] {
  return [...wordClicks]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
}

