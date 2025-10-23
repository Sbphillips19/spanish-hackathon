'use client';

import { useMemo } from 'react';
import { useLearningStore } from '@/lib/store';
import { lessonModeOptions, type LessonMode } from '@/lib/lessonModes';

interface AdaptiveCoachPanelProps {
  onSelectMode: (mode: LessonMode) => void;
  isLoading: boolean;
  activeMode: LessonMode;
}

const modeLabelMap: Record<string, LessonMode> = {
  vocab: 'vocab-list',
  articles: 'article',
  flashcards: 'flashcard',
  simple: 'simple',
};

const reactionCopy: Record<'love' | 'dislike', { label: string; tone: string; icon: string }> = {
  love: {
    label: 'Loved',
    tone: 'text-emerald-600 dark:text-emerald-200',
    icon: '❤️',
  },
  dislike: {
    label: 'Not for me',
    tone: 'text-orange-600 dark:text-orange-200',
    icon: '🙅',
  },
};

export default function AdaptiveCoachPanel({
  onSelectMode,
  isLoading,
  activeMode,
}: AdaptiveCoachPanelProps) {
  const {
    profile,
    lessons,
    feedback,
    preferences,
    teachingStrategy,
    getEngagementRate,
    getRecentPerformance,
    getDueFlashcards,
  } = useLearningStore();

  const engagementRate = getEngagementRate();
  const recentPerformance = getRecentPerformance();
  const dueFlashcards = getDueFlashcards();

  const recentFeedback = useMemo(() => {
    return feedback.slice(-3).reverse().map((entry) => {
      const lesson = lessons.find((l) => l.id === entry.lessonId);
      return {
        ...entry,
        lesson,
      };
    });
  }, [feedback, lessons]);

  const dominantMix = useMemo(() => {
    const entries = Object.entries(teachingStrategy.contentMix);
    if (entries.length === 0) return null;
    const [key, value] = entries.sort((a, b) => b[1] - a[1])[0];
    const mapped = modeLabelMap[key] ?? 'simple';

    const option = lessonModeOptions.find((item) => item.id === mapped);
    return option
      ? {
          option,
          weight: value,
        }
      : null;
  }, [teachingStrategy.contentMix]);

  const recommendations = useMemo(() => {
    const suggestions: Array<{
      id: LessonMode;
      reason: string;
    }> = [];

    if (dueFlashcards.length > 0) {
      suggestions.push({
        id: 'flashcard',
        reason: `${dueFlashcards.length} card${dueFlashcards.length === 1 ? '' : 's'} waiting`,
      });
    }

    if (preferences.likedTopics.length > 0) {
      suggestions.push({
        id: 'simple',
        reason: `Lean into ${preferences.likedTopics[0]}`,
      });
    }

    if (dominantMix) {
      suggestions.push({
        id: dominantMix.option.id,
        reason: `Coach mix ${Math.round(dominantMix.weight * 100)}%`,
      });
    }

    return suggestions;
  }, [dueFlashcards.length, preferences.likedTopics, dominantMix]);

  const highlightMode = recommendations[0]?.id ?? dominantMix?.option.id ?? 'simple';

  return (
    <div className="rounded-2xl border border-purple-200/60 bg-white/85 p-8 shadow-xl dark:border-purple-500/25 dark:bg-zinc-900/70">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-purple-500/80 dark:text-purple-200/80">
            Adaptive Spanish Coach
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-white">
            Guided focus for your next reps
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            I analyze feedback, difficulty, and open loops to keep your practice sharp and personal.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-xs font-semibold text-purple-600 dark:border-white/10 dark:bg-white/10 dark:text-purple-200">
          <span>🧠</span>
          Engagement {engagementRate}%
          <span className="h-3 w-px bg-purple-200/70 dark:bg-purple-500/40" />
          Recent {recentPerformance.loved}/{recentPerformance.total}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-purple-200/60 bg-white/70 p-5 shadow-sm dark:border-purple-500/25 dark:bg-purple-500/10">
          <header className="mb-4 flex items-center justify-between text-sm font-semibold text-purple-600 dark:text-purple-200">
            <span>Learning focus</span>
            <span className="text-xs text-purple-400 dark:text-purple-300">
              {profile?.name ? `Tailored for ${profile.name}` : 'Personalized'}
            </span>
          </header>
          <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300">
            <div className="rounded-xl border border-white/60 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-white/5">
              <p className="text-xs uppercase tracking-[0.3em] text-purple-500 dark:text-purple-200">
                Spotlight topic
              </p>
              <p className="mt-1 text-base font-semibold text-zinc-900 dark:text-white">
                {preferences.likedTopics[0] ?? profile?.interests?.[0] ?? 'Exploration'}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Based on your ❤️ reactions
              </p>
            </div>

            <div className="rounded-xl border border-white/60 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-white/5">
              <p className="text-xs uppercase tracking-[0.3em] text-purple-500 dark:text-purple-200">
                Growth path
              </p>
              <p className="mt-1 text-base font-semibold text-zinc-900 dark:text-white">
                {dominantMix ? dominantMix.option.label : 'Balanced mix'}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {dominantMix
                  ? `Coach content mix favors this (${Math.round(dominantMix.weight * 100)}%)`
                  : 'Even spread across lesson types'}
              </p>
            </div>

            <div className="rounded-xl border border-white/60 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-white/5">
              <p className="text-xs uppercase tracking-[0.3em] text-purple-500 dark:text-purple-200">
                Open loops
              </p>
              <p className="mt-1 text-base font-semibold text-zinc-900 dark:text-white">
                {dueFlashcards.length} flashcard
                {dueFlashcards.length === 1 ? '' : 's'} waiting
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Clear those to keep retention high
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-emerald-200/60 bg-emerald-50/80 p-5 shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <header className="mb-4 flex items-center justify-between text-sm font-semibold text-emerald-600 dark:text-emerald-200">
            <span>Feedback loop</span>
            <span className="text-xs text-emerald-500/70 dark:text-emerald-200/70">Latest signals</span>
          </header>

          <div className="space-y-3">
            {recentFeedback.length > 0 ? (
              recentFeedback.map(({ lesson, reaction, lessonId, timestamp }, index) => {
                if (!lesson) {
                  return (
                    <div
                      key={`feedback-${lessonId}-${index}`}
                      className="rounded-xl border border-emerald-200/70 bg-white/70 px-4 py-3 text-sm text-zinc-600 shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-50"
                    >
                      Logged feedback on a previous session
                    </div>
                  );
                }

                const copy = reactionCopy[reaction];
                return (
                  <div
                    key={`feedback-${lessonId}-${new Date(timestamp).getTime()}-${index}`}
                    className="flex items-start gap-3 rounded-xl border border-white/60 bg-white/75 px-4 py-3 shadow-sm dark:border-white/15 dark:bg-white/10"
                  >
                    <div className="text-lg">{copy.icon}</div>
                    <div className="flex-1">
                      <p className={`${copy.tone} text-xs font-semibold uppercase tracking-[0.3em]`}>
                        {copy.label}
                      </p>
                      <p className="text-sm font-medium text-zinc-900 dark:text-white">
                        {lesson.topic}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {lesson.type} • Difficulty {lesson.difficulty}/5
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-xl border border-dashed border-emerald-300/60 bg-white/60 px-4 py-6 text-center text-sm text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                Take a lesson and react with ❤️ or 🙅 to teach me faster.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200/60 bg-white/75 p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70">
          <header className="mb-4 flex items-center justify-between text-sm font-semibold text-zinc-600 dark:text-zinc-300">
            <span>Coach nudges</span>
            {recommendations.length > 0 && (
              <span className="rounded-full border border-orange-200/60 bg-orange-100/70 px-3 py-1 text-xs font-semibold text-orange-600 dark:border-orange-500/20 dark:bg-orange-500/15 dark:text-orange-200">
                Recommended: {lessonModeOptions.find((opt) => opt.id === highlightMode)?.label}
              </span>
            )}
          </header>

          <div className="grid gap-3">
            {lessonModeOptions.map((option) => {
              const isRecommended = option.id === highlightMode;
              const isActive = option.id === activeMode;
              const reason = recommendations.find((item) => item.id === option.id)?.reason;

              const classNames = [
                'flex items-center justify-between rounded-xl border px-4 py-3 text-left transition',
              ];

              if (isActive) {
                classNames.push(
                  'border-orange-300/70 bg-gradient-to-r from-orange-100/70 via-pink-100/70 to-purple-100/70 shadow-lg dark:border-orange-500/25 dark:from-orange-500/15 dark:via-pink-500/15 dark:to-purple-500/15',
                );
              } else {
                classNames.push(
                  'border-zinc-200/70 bg-white/70 hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-900/70',
                );
                if (isRecommended) {
                  classNames.push('ring-2 ring-orange-100/80 dark:ring-orange-500/30');
                }
              }

              if (isLoading) {
                classNames.push('cursor-wait opacity-75');
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectMode(option.id)}
                  disabled={isLoading}
                  className={classNames.join(' ')}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg text-white shadow ${option.accent}`}
                    >
                      {option.icon}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                        {option.label}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {reason ?? option.description}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-orange-500 dark:text-orange-200">
                    {isActive ? 'Active' : isRecommended ? 'Suggested' : 'Start'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
