'use client';

import { useLearningStore } from '@/lib/store';

export default function AIEvolutionTimeline() {
  const { aiInsights, lessons } = useLearningStore();

  if (aiInsights.length === 0) return null;

  const milestones = [
    { lessons: 0, title: '🌱 Born', description: 'Knows nothing about you' },
    { lessons: 5, title: '👀 First Insights', description: 'Starting to notice patterns' },
    { lessons: 10, title: '🧠 Learning', description: 'Understanding your preferences' },
    { lessons: 20, title: '🎯 Optimizing', description: 'Fine-tuning teaching strategy' },
    { lessons: 50, title: '🚀 Expert', description: 'Mastered teaching you' },
  ];

  const currentMilestone = milestones
    .filter(m => lessons.length >= m.lessons)
    .pop() || milestones[0];

  const nextMilestone = milestones.find(m => m.lessons > lessons.length);

  const progress = nextMilestone
    ? ((lessons.length - currentMilestone.lessons) / (nextMilestone.lessons - currentMilestone.lessons)) * 100
    : 100;

  return (
    <div className="rounded-2xl border border-emerald-200/70 bg-white/80 p-8 shadow-xl space-y-6 dark:border-emerald-500/25 dark:bg-zinc-900/70">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-xl text-white shadow-lg">
          {currentMilestone.title.split(' ')[0]}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
            AI evolution timeline
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            How I’m leveling up with you
          </p>
        </div>
      </div>

      {/* Current Stage */}
      <div className="space-y-2 rounded-2xl border border-emerald-200/60 bg-gradient-to-r from-emerald-50/80 via-green-50/80 to-teal-50/80 p-6 shadow-inner dark:border-emerald-500/25 dark:from-emerald-500/10 dark:via-green-500/10 dark:to-teal-500/10">
        <div className="text-2xl font-semibold text-emerald-700 dark:text-emerald-200">
          {currentMilestone.title}
        </div>
        <div className="text-sm text-emerald-600 dark:text-emerald-300">
          {currentMilestone.description}
        </div>
      </div>

      {/* Progress to Next */}
      {nextMilestone && (
        <div className="space-y-2">
        <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400">
          <span>
            Progress to {nextMilestone.title}
          </span>
          <span className="font-semibold text-zinc-700 dark:text-zinc-200">
            {lessons.length} / {nextMilestone.lessons} lessons
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 italic">
            {nextMilestone.lessons - lessons.length} more lessons to next evolution
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="space-y-3">
        <div className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          Evolution Path
        </div>
        <div className="space-y-2">
          {milestones.map((milestone, index) => {
            const isCompleted = lessons.length >= milestone.lessons;
            const isCurrent = milestone === currentMilestone;

            return (
              <div
                key={index}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                  isCompleted
                    ? 'border-emerald-200/70 bg-white/80 dark:border-emerald-500/25 dark:bg-emerald-500/10'
                    : 'border-zinc-200/60 bg-white/60 opacity-60 dark:border-zinc-700 dark:bg-zinc-900/60'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    isCompleted
                      ? 'bg-gradient-to-br from-green-500 to-emerald-500 text-white'
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-500'
                  } ${isCurrent ? 'ring-4 ring-emerald-200/60 dark:ring-emerald-500/20 scale-110' : ''}`}
                >
                  {isCompleted ? '✓' : milestone.lessons}
                </div>
                <div className="flex-1">
                  <div className={`text-sm font-medium ${isCompleted ? 'text-zinc-800 dark:text-white' : 'text-zinc-500'}`}>
                    {milestone.title}
                  </div>
                  <div className={`text-xs ${isCompleted ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-400'}`}>
                    {milestone.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Insights Badge */}
      <div className="rounded-2xl border border-purple-200/70 bg-purple-50/80 px-4 py-3 text-sm font-semibold text-purple-700 shadow-inner dark:border-purple-500/25 dark:bg-purple-500/15 dark:text-purple-200">
        Insights discovered: {aiInsights.length}
      </div>
    </div>
  );
}
