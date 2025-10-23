'use client';

import { useLearningStore } from '@/lib/store';

export default function TeachingStrategyView() {
  const { teachingStrategy, preferences } = useLearningStore();

  const { contentMix, difficultyTrend, focusTopics, avoidTopics } = teachingStrategy;

  const getMaxContentType = () => {
    const entries = Object.entries(contentMix);
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0];
  };

  const [preferredType, preferredValue] = getMaxContentType();

  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white/80 p-8 shadow-xl space-y-6 dark:border-zinc-700 dark:bg-zinc-900/70">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-pink-500 to-purple-500 text-xl text-white shadow-lg">
            ⚙️
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              My teaching strategy
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              How I’m sequencing lessons for you
            </p>
          </div>
        </div>
        <span className="rounded-full border border-orange-200/60 bg-white/70 px-3 py-1 text-xs font-semibold text-orange-500 dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-200">
          Updated {new Date(teachingStrategy.lastUpdated).toLocaleDateString()}
        </span>
      </div>

      {/* Content Mix */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          Content distribution
        </h3>
        <div className="space-y-3">
          {Object.entries(contentMix).map(([type, value]) => (
            <div key={type} className="space-y-2">
              <div className="flex justify-between text-sm text-zinc-600 dark:text-zinc-300">
                <span className="capitalize">{type}</span>
                <span>{Math.round(value * 100)}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-zinc-200/80 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    type === 'vocab'
                      ? 'bg-gradient-to-r from-blue-400 via-sky-500 to-cyan-500'
                      : type === 'articles'
                      ? 'bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500'
                      : type === 'flashcards'
                      ? 'bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500'
                      : 'bg-gradient-to-r from-orange-500 via-amber-500 to-pink-500'
                  }`}
                  style={{ width: `${value * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Currently favoring <strong className="text-orange-500 dark:text-orange-200">{preferredType}</strong> ({Math.round(preferredValue * 100)}% of lessons)
        </p>
      </div>

      {/* Difficulty Trend */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          Difficulty adjustment
        </h3>
        <div
          className={`rounded-2xl border px-5 py-4 ${
            difficultyTrend === 'increasing'
              ? 'border-emerald-200/70 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/10'
              : difficultyTrend === 'decreasing'
              ? 'border-amber-200/70 bg-amber-50/70 dark:border-amber-500/25 dark:bg-amber-500/10'
              : 'border-blue-200/70 bg-blue-50/70 dark:border-blue-500/25 dark:bg-blue-500/10'
          }`}
        >
          <div className="flex items-start gap-3 text-sm">
            <span className="text-xl">
              {difficultyTrend === 'increasing' ? '📈' : difficultyTrend === 'decreasing' ? '📉' : '➡️'}
            </span>
            <div className="space-y-1">
              <p className="font-semibold text-zinc-800 dark:text-zinc-100">
                {difficultyTrend === 'increasing'
                  ? 'Gradually increasing difficulty'
                  : difficultyTrend === 'decreasing'
                  ? 'Lightening up for retention'
                  : 'Holding steady at your sweet spot'}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {difficultyTrend === 'increasing'
                  ? "You're mastering quickly, so I'm stretching the challenge."
                  : difficultyTrend === 'decreasing'
                  ? 'Dialing things back until concepts feel solid.'
                  : 'Keeping the flow just right based on recent feedback.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Focus & Avoid Topics */}
      {(focusTopics.length > 0 || avoidTopics.length > 0) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {focusTopics.length > 0 && (
            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-200">
                Prioritizing for you
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {focusTopics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full border border-white/50 bg-white/60 px-3 py-1 text-xs font-semibold text-emerald-600 dark:border-white/10 dark:bg-white/10 dark:text-emerald-200"
                  >
                    ✓ {topic}
                  </span>
                ))}
              </div>
            </div>
          )}
          {avoidTopics.length > 0 && (
            <div className="rounded-2xl border border-orange-200/70 bg-orange-50/70 p-4 dark:border-orange-500/20 dark:bg-orange-500/10">
              <h3 className="text-sm font-semibold text-orange-600 dark:text-orange-200">
                Minimizing
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {avoidTopics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full border border-white/50 bg-white/60 px-3 py-1 text-xs font-semibold text-orange-600 dark:border-white/10 dark:bg-white/10 dark:text-orange-200"
                  >
                    ✕ {topic}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
