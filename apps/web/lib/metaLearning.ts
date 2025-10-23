import type { Lesson, FeedbackEvent, LearningState } from './types';

/**
 * META-LEARNING: Learning to Learn
 *
 * The AI doesn't just learn WHAT you like, it learns HOW to teach YOU specifically.
 * This is inspired by MAML (Model-Agnostic Meta-Learning) and few-shot learning.
 */

export interface MetaPattern {
  pattern: string;
  description: string;
  confidence: number;
  evidence: string[];
}

export interface TeachingApproach {
  name: string;
  characteristics: string[];
  successRate: number;
  sampleSize: number;
}

/**
 * Detect meta-patterns in learning behavior
 * Goes beyond "likes dogs" to "learns best through visual examples" or "needs repetition"
 */
export function detectMetaPatterns(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): MetaPattern[] {
  const patterns: MetaPattern[] = [];

  // Pattern 1: Learning style (quick vs deep)
  const quickLessons = lessons.filter(l => l.type === 'simple');
  const deepLessons = lessons.filter(l => l.type === 'article' || l.type === 'vocab-list');

  const quickSuccess = feedback.filter(f =>
    quickLessons.find(l => l.id === f.lessonId) && f.reaction === 'love'
  ).length;

  const deepSuccess = feedback.filter(f =>
    deepLessons.find(l => l.id === f.lessonId) && f.reaction === 'love'
  ).length;

  const quickRate = quickLessons.length > 0 ? quickSuccess / quickLessons.length : 0;
  const deepRate = deepLessons.length > 0 ? deepSuccess / deepLessons.length : 0;

  if (quickRate > deepRate + 0.2 && quickLessons.length >= 3) {
    patterns.push({
      pattern: 'rapid-fire-learner',
      description: 'Prefers quick, bite-sized lessons over deep dives',
      confidence: Math.min(0.95, quickRate),
      evidence: [`Quick lessons: ${Math.round(quickRate * 100)}% success`, `Deep lessons: ${Math.round(deepRate * 100)}% success`]
    });
  } else if (deepRate > quickRate + 0.2 && deepLessons.length >= 3) {
    patterns.push({
      pattern: 'deep-diver',
      description: 'Engages more with comprehensive, detailed content',
      confidence: Math.min(0.95, deepRate),
      evidence: [`Deep lessons: ${Math.round(deepRate * 100)}% success`, `Quick lessons: ${Math.round(quickRate * 100)}% success`]
    });
  }

  // Pattern 2: Consistency vs variety
  const topicCounts: Record<string, number> = {};
  lessons.forEach(l => {
    topicCounts[l.topic] = (topicCounts[l.topic] || 0) + 1;
  });

  const maxTopicCount = Math.max(...Object.values(topicCounts));
  const uniqueTopics = Object.keys(topicCounts).length;

  if (maxTopicCount > lessons.length * 0.5 && lessons.length >= 5) {
    patterns.push({
      pattern: 'specialist',
      description: 'Focuses deeply on specific topics rather than broad exploration',
      confidence: 0.8,
      evidence: [`${maxTopicCount}/${lessons.length} lessons on favorite topic`, `${uniqueTopics} unique topics explored`]
    });
  } else if (uniqueTopics >= lessons.length * 0.7 && lessons.length >= 5) {
    patterns.push({
      pattern: 'explorer',
      description: 'Enjoys variety and exploring different topics',
      confidence: 0.8,
      evidence: [`${uniqueTopics}/${lessons.length} unique topics`, 'High topic diversity']
    });
  }

  // Pattern 3: Speed of engagement
  // Look at time between lessons (would need timestamps)
  // For now, use lesson completion rate as proxy
  if (lessons.length >= 10) {
    const recentLessons = lessons.slice(-5);
    const recentFeedback = feedback.filter(f =>
      recentLessons.find(l => l.id === f.lessonId)
    );

    if (recentFeedback.length === recentLessons.length) {
      patterns.push({
        pattern: 'highly-engaged',
        description: 'Consistently completes lessons and provides feedback',
        confidence: 0.9,
        evidence: ['100% recent completion rate', 'Regular learning pattern']
      });
    }
  }

  // Pattern 4: Difficulty preference
  const easyLessons = lessons.filter(l => l.difficulty <= 2);
  const hardLessons = lessons.filter(l => l.difficulty >= 4);

  const easySuccess = feedback.filter(f =>
    easyLessons.find(l => l.id === f.lessonId) && f.reaction === 'love'
  ).length;

  const hardSuccess = feedback.filter(f =>
    hardLessons.find(l => l.id === f.lessonId) && f.reaction === 'love'
  ).length;

  const easyRate = easyLessons.length > 0 ? easySuccess / easyLessons.length : 0;
  const hardRate = hardLessons.length > 0 ? hardSuccess / hardLessons.length : 0;

  if (hardRate > easyRate + 0.15 && hardLessons.length >= 3) {
    patterns.push({
      pattern: 'challenge-seeker',
      description: 'Thrives on challenging, complex content',
      confidence: Math.min(0.9, hardRate),
      evidence: [`Hard lessons: ${Math.round(hardRate * 100)}% success`, 'Prefers intellectual challenge']
    });
  } else if (easyRate > hardRate + 0.15 && easyLessons.length >= 3) {
    patterns.push({
      pattern: 'confidence-builder',
      description: 'Prefers steady, achievable challenges',
      confidence: Math.min(0.9, easyRate),
      evidence: [`Easy lessons: ${Math.round(easyRate * 100)}% success`, 'Values mastery and confidence']
    });
  }

  return patterns;
}

/**
 * Adapt teaching approach based on meta-patterns
 * This is the "learning to learn" - adjusting HOW we teach, not just WHAT
 */
export function adaptTeachingApproach(
  metaPatterns: MetaPattern[],
  currentApproach: TeachingApproach
): TeachingApproach {
  const newApproach: TeachingApproach = {
    name: 'adaptive',
    characteristics: [],
    successRate: currentApproach.successRate,
    sampleSize: currentApproach.sampleSize
  };

  // Meta-learning: Combine patterns to determine optimal teaching style
  const hasRapidFire = metaPatterns.find(p => p.pattern === 'rapid-fire-learner');
  const hasDeepDiver = metaPatterns.find(p => p.pattern === 'deep-diver');
  const hasSpecialist = metaPatterns.find(p => p.pattern === 'specialist');
  const hasExplorer = metaPatterns.find(p => p.pattern === 'explorer');
  const hasChallengeSeeker = metaPatterns.find(p => p.pattern === 'challenge-seeker');
  const hasConfidenceBuilder = metaPatterns.find(p => p.pattern === 'confidence-builder');

  // Build teaching characteristics based on meta-patterns
  if (hasRapidFire && hasRapidFire.confidence > 0.7) {
    newApproach.characteristics.push('Favor short, quick lessons');
    newApproach.characteristics.push('Rapid succession of simple concepts');
    newApproach.characteristics.push('Gamified, fast-paced interactions');
  }

  if (hasDeepDiver && hasDeepDiver.confidence > 0.7) {
    newApproach.characteristics.push('Provide comprehensive explanations');
    newApproach.characteristics.push('Include background context and examples');
    newApproach.characteristics.push('Longer reading materials and deep dives');
  }

  if (hasSpecialist && hasSpecialist.confidence > 0.7) {
    newApproach.characteristics.push('Focus on 1-2 favorite topics');
    newApproach.characteristics.push('Build mastery through repetition');
    newApproach.characteristics.push('Gradual complexity increase in familiar domains');
  }

  if (hasExplorer && hasExplorer.confidence > 0.7) {
    newApproach.characteristics.push('Introduce variety and new topics');
    newApproach.characteristics.push('Broad exposure across interests');
    newApproach.characteristics.push('Cross-topic connections and surprises');
  }

  if (hasChallengeSeeker && hasChallengeSeeker.confidence > 0.7) {
    newApproach.characteristics.push('Gradually increase difficulty');
    newApproach.characteristics.push('Introduce advanced concepts earlier');
    newApproach.characteristics.push('Stretch goals and complex challenges');
  }

  if (hasConfidenceBuilder && hasConfidenceBuilder.confidence > 0.7) {
    newApproach.characteristics.push('Maintain achievable difficulty');
    newApproach.characteristics.push('Celebrate small wins');
    newApproach.characteristics.push('Scaffold learning with clear steps');
  }

  // Assign a name based on dominant patterns
  if (hasRapidFire && hasExplorer) {
    newApproach.name = 'Agile Explorer';
  } else if (hasDeepDiver && hasSpecialist) {
    newApproach.name = 'Master Scholar';
  } else if (hasChallengeSeeker && hasDeepDiver) {
    newApproach.name = 'Intellectual Challenger';
  } else if (hasConfidenceBuilder && hasSpecialist) {
    newApproach.name = 'Steady Builder';
  } else if (hasRapidFire && hasChallengeSeeker) {
    newApproach.name = 'Quick Learner';
  } else {
    newApproach.name = 'Balanced Learner';
  }

  return newApproach;
}

/**
 * Calculate meta-learning improvement rate
 * How fast is the AI getting better at teaching THIS specific user?
 */
export function calculateMetaLearningRate(
  lessons: Lesson[],
  feedback: FeedbackEvent[]
): { rate: number; trend: 'improving' | 'stable' | 'declining' } {
  if (lessons.length < 10) {
    return { rate: 0, trend: 'stable' };
  }

  // Split into early vs recent
  const splitPoint = Math.floor(lessons.length / 2);
  const earlyLessons = lessons.slice(0, splitPoint);
  const recentLessons = lessons.slice(splitPoint);

  const earlySuccess = feedback.filter(f =>
    earlyLessons.find(l => l.id === f.lessonId) && f.reaction === 'love'
  ).length / earlyLessons.length;

  const recentSuccess = feedback.filter(f =>
    recentLessons.find(l => l.id === f.lessonId) && f.reaction === 'love'
  ).length / recentLessons.length;

  const improvement = recentSuccess - earlySuccess;

  let trend: 'improving' | 'stable' | 'declining';
  if (improvement > 0.1) {
    trend = 'improving';
  } else if (improvement < -0.1) {
    trend = 'declining';
  } else {
    trend = 'stable';
  }

  return {
    rate: improvement,
    trend
  };
}

/**
 * Generate meta-learning insight
 * Explain HOW the AI has learned to teach this user
 */
export function generateMetaLearningInsight(
  metaPatterns: MetaPattern[],
  teachingApproach: TeachingApproach,
  learningRate: { rate: number; trend: string }
): string {
  const dominant = metaPatterns
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 2);

  if (dominant.length === 0) {
    return "I'm still learning how you learn best. Keep giving me feedback!";
  }

  const insights: string[] = [];

  if (learningRate.trend === 'improving') {
    insights.push(`I'm getting ${Math.abs(Math.round(learningRate.rate * 100))}% better at teaching you!`);
  }

  insights.push(`I've identified you as a **${teachingApproach.name}**`);

  dominant.forEach(pattern => {
    insights.push(`${pattern.description} (${Math.round(pattern.confidence * 100)}% confident)`);
  });

  insights.push(`Adapting my strategy: ${teachingApproach.characteristics.slice(0, 2).join(', ')}`);

  return insights.join(' · ');
}
