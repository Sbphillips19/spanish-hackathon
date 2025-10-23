import type { Flashcard } from './types';

/**
 * Calculate next review date using SM-2 algorithm
 * quality: 0-5 (0 = total blackout, 5 = perfect response)
 */
export function calculateNextReview(card: Flashcard, quality: number): Partial<Flashcard> {
  let { interval, easeFactor, reviewCount } = card;

  // Increment review count
  reviewCount += 1;

  // Update ease factor (SM-2 algorithm)
  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));

  // Calculate next interval
  if (quality < 3) {
    // If the answer is incorrect, restart
    interval = 1;
  } else {
    if (reviewCount === 1) {
      interval = 1;
    } else if (reviewCount === 2) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
  }

  // Calculate next review date
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + interval);

  return {
    interval,
    easeFactor,
    reviewCount,
    nextReview,
  };
}
