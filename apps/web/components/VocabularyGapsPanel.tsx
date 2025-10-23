'use client';

import { useLearningStore } from '@/lib/store';
import { useState } from 'react';

export default function VocabularyGapsPanel() {
  const { getVocabularyGaps, markWordAsKnown, addFlashcard } = useLearningStore();
  const [showAll, setShowAll] = useState(false);

  const vocabularyGaps = getVocabularyGaps();
  const displayedGaps = showAll ? vocabularyGaps : vocabularyGaps.slice(0, 5);

  if (vocabularyGaps.length === 0) {
    return (
      <div className="rounded-2xl border border-purple-200/70 bg-white/80 p-8 shadow-xl dark:border-purple-500/25 dark:bg-zinc-900/70">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 text-2xl text-white shadow-lg">
            📖
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Vocabulary gaps
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Words you tap for translation will appear here
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          Explore more articles and tap tricky words—I’ll begin tracking what to reinforce next.
        </p>
      </div>
    );
  }

  const handleAddToFlashcards = (word: string, english: string) => {
    const flashcard = {
      id: `vocab-gap-${Date.now()}`,
      spanish: word,
      english,
      topic: 'vocabulary-gaps',
      nextReview: new Date(),
      interval: 1,
      easeFactor: 2.5,
      reviewCount: 0,
    };
    addFlashcard(flashcard);
  };

  return (
    <div className="rounded-2xl border border-purple-200/70 bg-white/80 p-8 shadow-xl space-y-6 dark:border-purple-500/25 dark:bg-zinc-900/70">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 text-2xl text-white shadow-lg">
            📖
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Vocabulary gaps
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {vocabularyGaps.length} {vocabularyGaps.length === 1 ? 'word' : 'words'} flagged for reinforcement
            </p>
          </div>
        </div>
        {vocabularyGaps.length > 5 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-sm font-semibold text-purple-600 transition hover:-translate-y-0.5 hover:text-purple-500 dark:text-purple-200"
          >
            {showAll ? 'Show less' : 'Show all'}
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-purple-200/60 bg-purple-50/80 p-5 text-sm text-purple-700 shadow-inner dark:border-purple-500/25 dark:bg-purple-500/10 dark:text-purple-200">
        Every time you tap a word for translation, I log it as a learning opportunity. These words surface first in future flashcards and lessons.
      </div>

      <div className="space-y-3">
        {displayedGaps.map((gap) => (
          <div
            key={gap.spanish}
            className="rounded-2xl border border-zinc-200/60 bg-white/70 px-5 py-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xl font-semibold text-purple-600 dark:text-purple-200">
                  {gap.spanish}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  → {gap.english}
                </p>
              </div>
              <span className="rounded-full border border-orange-200/60 bg-orange-50/70 px-3 py-1 text-xs font-semibold text-orange-600 dark:border-orange-500/25 dark:bg-orange-500/15 dark:text-orange-200">
                Looked up {gap.clickCount}×
              </span>
            </div>

            {gap.contexts && gap.contexts.length > 0 && (
              <p className="mt-3 text-xs italic text-zinc-500 dark:text-zinc-400">
                Last seen in: “{gap.contexts[gap.contexts.length - 1].substring(0, 60)}...”
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <button
                onClick={() => markWordAsKnown(gap.spanish)}
                className="rounded-full border border-emerald-200/60 bg-emerald-50/70 px-3 py-1 font-semibold text-emerald-600 transition hover:-translate-y-0.5 hover:shadow-md dark:border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-200"
              >
                ✓ I know this now
              </button>
              <button
                onClick={() => handleAddToFlashcards(gap.spanish, gap.english)}
                className="rounded-full border border-blue-200/60 bg-blue-50/70 px-3 py-1 font-semibold text-blue-600 transition hover:-translate-y-0.5 hover:shadow-md dark:border-blue-500/20 dark:bg-blue-500/15 dark:text-blue-200"
              >
                + Add to flashcards
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-purple-200/60 bg-white/70 p-4 text-xs text-zinc-500 shadow-inner dark:border-purple-500/20 dark:bg-zinc-900/70 dark:text-zinc-400">
        <strong>Pro tip:</strong> Mark words you’ve mastered to keep this list fresh. Anything still here will echo in personalized drills and quizzes.
      </div>
    </div>
  );
}
