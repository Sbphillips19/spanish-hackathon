'use client';

import { useLearningStore } from '@/lib/store';
import { getTopFeatures } from '@/lib/articleRecommendation';

export default function ArticleRecommendationInsights() {
  const { articlePreferences } = useLearningStore();

  const topFeatures = getTopFeatures(articlePreferences, 5);

  if (topFeatures.length === 0) {
    return (
      <div className="rounded-2xl border border-blue-200/70 bg-white/80 p-8 shadow-xl dark:border-blue-500/25 dark:bg-zinc-900/70">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-blue-500 to-indigo-500 text-2xl text-white shadow-lg">
            🎯
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Article recommendation engine
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Thompson Sampling warming up
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          Read a few more articles and I’ll start mapping which tones and topics keep you hooked. 📰
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-blue-200/70 bg-white/80 p-8 shadow-xl space-y-6 dark:border-blue-500/25 dark:bg-zinc-900/70">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-blue-500 to-indigo-500 text-2xl text-white shadow-lg">
            🎯
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Article recommendation engine
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Multi-armed bandit dialing in your tastes
            </p>
          </div>
        </div>
        <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1 text-xs font-semibold text-blue-600 dark:border-white/10 dark:bg-white/10 dark:text-blue-200">
          {topFeatures.length} signals tracked
        </span>
      </div>

      <div className="rounded-2xl border border-blue-200/60 bg-blue-50/70 p-5 text-sm text-blue-700 shadow-inner dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-200">
        Using <strong>Thompson Sampling</strong> to balance exploration (trying surprising article styles) with exploitation (serving what you loved).
        Every ❤️ or 🙅 updates my Bayesian belief about what should come next.
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          Top performing article features
        </h3>
        {topFeatures.map((feature, index) => {
          const [category, value] = feature.feature.split(':');
          const successRate = Math.round(feature.successRate * 100);

          return (
            <div
              key={feature.feature}
              className="rounded-2xl border border-zinc-200/70 bg-white/70 px-5 py-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '📊'}
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
                      {category}
                    </p>
                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{value}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-blue-600 dark:text-blue-300">{successRate}%</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{feature.trials} trials</p>
                </div>
              </div>
              <div className="mt-3 h-2 w-full rounded-full bg-zinc-200/70 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${successRate}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-zinc-200/70 bg-white/70 p-4 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-400">
        <strong>How it works:</strong> Every article trait (length, tone, style, topic) maintains a success/failure history. Thompson Sampling samples from those Beta distributions to choose the next mix—just like Spotify or Netflix.
      </div>
    </div>
  );
}
