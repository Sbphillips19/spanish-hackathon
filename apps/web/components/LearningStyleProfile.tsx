'use client';

import { useLearningStore } from '@/lib/store';
import type { MetaPattern } from '@/lib/types';

export default function LearningStyleProfile() {
  const { teachingStrategy } = useLearningStore();

  const metaPatterns = teachingStrategy.metaPatterns || [];
  const teachingApproach = teachingStrategy.teachingApproach;

  if (!teachingApproach || metaPatterns.length === 0) {
    return (
      <div className="rounded-2xl border border-purple-200/70 bg-white/80 p-8 shadow-xl dark:border-purple-500/25 dark:bg-zinc-900/70">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 text-2xl text-white shadow-lg">
            🧠
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Your learning style profile
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Meta-learning in progress
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          Keep exploring lessons—I’m gathering enough data to understand how you absorb Spanish best. 🌱
        </p>
      </div>
    );
  }

  // Get icon for pattern type
  const getPatternIcon = (pattern: string) => {
    if (pattern.includes('rapid-fire')) return '⚡';
    if (pattern.includes('deep-diver')) return '🤿';
    if (pattern.includes('specialist')) return '🎯';
    if (pattern.includes('explorer')) return '🗺️';
    if (pattern.includes('challenge-seeker')) return '🏔️';
    if (pattern.includes('confidence-builder')) return '🌟';
    if (pattern.includes('highly-engaged')) return '🔥';
    return '🧩';
  };

  return (
    <div className="rounded-2xl border border-purple-200/70 bg-white/80 p-8 shadow-xl space-y-6 dark:border-purple-500/25 dark:bg-zinc-900/70">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 text-2xl text-white shadow-lg">
            🧠
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Your learning style profile
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              How I&apos;ve learned to teach you
            </p>
          </div>
        </div>
        <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1 text-xs font-semibold text-purple-600 dark:border-white/10 dark:bg-white/10 dark:text-purple-200">
          Meta-learning active
        </span>
      </div>

      {/* Teaching Approach */}
      <div className="rounded-2xl border border-purple-200/60 bg-gradient-to-r from-purple-50/80 via-pink-50/80 to-orange-50/80 p-6 shadow-inner dark:border-purple-500/25 dark:from-purple-500/10 dark:via-pink-500/10 dark:to-orange-500/10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-sm text-purple-600 dark:text-purple-400 font-semibold">
              Your Learning Type
            </div>
            <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">
              {teachingApproach.name}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">Success Rate</div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {Math.round(teachingApproach.successRate * 100)}%
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-[0.3em]">
            Teaching Strategy for You
          </div>
          <div className="space-y-1">
            {teachingApproach.characteristics.slice(0, 4).map((char, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300"
              >
                <span className="text-purple-500">•</span>
                <span>{char}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Meta Patterns */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          Detected Learning Patterns
        </h3>
        {metaPatterns
          .sort((a, b) => b.confidence - a.confidence)
          .map((pattern, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-zinc-200/70 bg-white/70 px-5 py-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getPatternIcon(pattern.pattern)}</span>
                  <div>
                    <div className="text-sm font-semibold text-zinc-800 dark:text-white">
                      {pattern.pattern
                        .split('-')
                        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                        .join(' ')}
                    </div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">
                      {pattern.description}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                    {Math.round(pattern.confidence * 100)}%
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    confident
                  </div>
                </div>
              </div>

              {/* Evidence */}
              {pattern.evidence && pattern.evidence.length > 0 && (
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-600">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-[0.2em]">
                    Evidence:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pattern.evidence.map((ev, evIdx) => (
                      <span
                        key={evIdx}
                        className="text-xs px-2 py-1 rounded-full border border-purple-200/70 bg-purple-100/70 text-purple-700 dark:border-purple-500/25 dark:bg-purple-500/15 dark:text-purple-200"
                      >
                        {ev}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
      </div>

      {/* What This Means */}
      <div className="rounded-2xl border border-blue-200/60 bg-blue-50/70 p-5 text-xs text-blue-700 shadow-inner dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-200">
        <strong>Meta-learning in action:</strong> These patterns show how you absorb Spanish, not just what you like. I use them to adapt pacing, challenge, and storytelling in every mode.
      </div>
    </div>
  );
}
