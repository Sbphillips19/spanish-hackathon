'use client';

import { useLearningStore } from '@/lib/store';
import {
  calculateDifficultyStats,
  calculateCurriculumState,
  determineOptimalDifficulty,
  calculateOverallProgress,
  generateCurriculumInsights,
} from '@/lib/curriculumLearning';
import { useState } from 'react';

export default function CurriculumLearningPanel() {
  const { lessons, feedback, profile } = useLearningStore();
  const [showDetails, setShowDetails] = useState(false);

  if (!profile || lessons.length < 3) {
    return null;
  }

  const difficultyStats = calculateDifficultyStats(lessons, feedback);
  const curriculumState = calculateCurriculumState(lessons, feedback);
  const recommendation = determineOptimalDifficulty(lessons, feedback);
  const overallProgress = calculateOverallProgress(lessons, feedback);
  const insights = generateCurriculumInsights(lessons, feedback);

  // Get mastery emoji
  const getMasteryEmoji = (mastery: string) => {
    switch (mastery) {
      case 'mastered':
        return '✅';
      case 'mastering':
        return '🎯';
      case 'learning':
        return '📖';
      case 'struggling':
        return '😓';
      default:
        return '⏳';
    }
  };

  // Get mastery color
  const getMasteryColor = (mastery: string) => {
    switch (mastery) {
      case 'mastered':
        return 'text-green-600 dark:text-green-400';
      case 'mastering':
        return 'text-blue-600 dark:text-blue-400';
      case 'learning':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'struggling':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-zinc-400';
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200/70 bg-white/80 p-8 shadow-xl space-y-6 dark:border-emerald-500/25 dark:bg-zinc-900/70">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-2xl text-white shadow-lg">
            📚
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Curriculum learning
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Adaptive difficulty progression
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-sm font-semibold text-emerald-600 transition hover:-translate-y-0.5 hover:text-emerald-500 dark:text-emerald-300"
        >
          {showDetails ? 'Hide details' : 'Show details'}
        </button>
      </div>

      <div className="rounded-2xl border border-emerald-200/60 bg-gradient-to-r from-emerald-50/80 via-green-50/80 to-teal-50/80 p-6 shadow-inner dark:border-emerald-500/20 dark:from-emerald-500/10 dark:via-green-500/10 dark:to-teal-500/10">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-200">
            Overall mastery progress
          </span>
          <span className="text-2xl font-semibold text-emerald-600 dark:text-emerald-200">
            {Math.round(overallProgress)}%
          </span>
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-white/60 dark:bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 transition-all duration-500"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-zinc-200/60 bg-white/70 px-4 py-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Current level</p>
          <p className="text-2xl font-semibold text-zinc-900 dark:text-white">
            {curriculumState.currentDifficulty}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/60 bg-white/70 px-4 py-3 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-500/10">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Optimal target</p>
          <p className="text-2xl font-semibold text-emerald-600 dark:text-emerald-200">
            {curriculumState.optimalDifficulty}
          </p>
        </div>
      </div>

      {recommendation.adjustmentType !== 'maintain' && (
        <div
          className={`rounded-2xl border px-5 py-4 ${
            recommendation.adjustmentType === 'increase'
              ? 'border-emerald-200/70 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/10'
              : recommendation.adjustmentType === 'decrease'
              ? 'border-orange-200/70 bg-orange-50/70 dark:border-orange-500/25 dark:bg-orange-500/10'
              : 'border-blue-200/70 bg-blue-50/70 dark:border-blue-500/25 dark:bg-blue-500/10'
          }`}
        >
          <div className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300">
            <span className="text-2xl">
              {recommendation.adjustmentType === 'increase'
                ? '⬆️'
                : recommendation.adjustmentType === 'decrease'
                ? '⬇️'
                : '🔄'}
            </span>
            <div className="space-y-2">
              <p className="font-semibold capitalize text-zinc-800 dark:text-zinc-100">
                {recommendation.adjustmentType} difficulty
              </p>
              <p>{recommendation.reason}</p>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white/70 px-2 py-1 text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                  Confidence {Math.round(recommendation.confidence * 100)}%
                </span>
                <span className="rounded-full bg-white/70 px-2 py-1 text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                  {curriculumState.progressionRate} progression
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          Learning signals
        </h3>
        <div className="space-y-2">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-xl border border-zinc-200/60 bg-white/70 px-4 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300"
            >
              <span className="mt-0.5 text-lg">•</span>
              <span>{insight}</span>
            </div>
          ))}
        </div>
      </div>

      {showDetails && (
        <div className="space-y-3 rounded-2xl border border-zinc-200/70 bg-white/70 p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70">
          <h4 className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
            Mastery by difficulty level
          </h4>
          {[1, 2, 3, 4, 5].map((level) => {
            const stats = difficultyStats[level];
            return (
              <div
                key={level}
                className="rounded-2xl border border-zinc-200/60 bg-white/70 px-4 py-3 space-y-2 dark:border-zinc-700 dark:bg-zinc-900/70"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getMasteryEmoji(stats.mastery)}</span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                        Level {level}
                        {level === curriculumState.currentDifficulty && (
                          <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-200">
                            Current
                          </span>
                        )}
                      </p>
                      <p className={`text-xs capitalize ${getMasteryColor(stats.mastery)}`}>
                        {stats.mastery}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-sm font-semibold text-zinc-800 dark:text-white">
                    {stats.attempts > 0 ? Math.round(stats.recentSuccessRate * 100) : 0}%
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {stats.attempts} attempts
                    </div>
                  </div>
                </div>
                {stats.attempts > 0 && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        stats.mastery === 'mastered'
                          ? 'bg-emerald-500'
                          : stats.mastery === 'mastering'
                          ? 'bg-blue-500'
                          : stats.mastery === 'learning'
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${stats.recentSuccessRate * 100}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap gap-2 text-xs">
        {curriculumState.readyToAdvance && (
          <span className="rounded-full border border-emerald-200/60 bg-emerald-50/70 px-3 py-1 font-semibold text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-200">
            ✨ Ready to advance
          </span>
        )}
        {curriculumState.needsReview && (
          <span className="rounded-full border border-orange-200/60 bg-orange-50/70 px-3 py-1 font-semibold text-orange-600 dark:border-orange-500/25 dark:bg-orange-500/15 dark:text-orange-200">
            🔄 Review recommended
          </span>
        )}
        <span className="rounded-full border border-zinc-200/60 bg-white/70 px-3 py-1 font-semibold text-zinc-600 capitalize dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300">
          {curriculumState.progressionRate} pace
        </span>
      </div>

      <div className="rounded-2xl border border-emerald-200/60 bg-emerald-50/70 p-4 text-xs text-emerald-700 shadow-inner dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
        <strong>Curriculum learning:</strong> I aim for a 70-80% success sweet spot. If you’re crushing a level (85%+), I nudge the difficulty up. If success dips below 40%, I reinforce foundations before moving forward.
      </div>
    </div>
  );
}
