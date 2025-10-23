'use client';

import { useLearningStore } from '@/lib/store';
import {
  identifyUncertainFeatures,
  identifyAmbiguousFeatures,
  generateUncertaintyInsights,
  shouldRequestFeedback,
} from '@/lib/activeLearning';
import { useState } from 'react';

export default function ActiveLearningPanel() {
  const { lessons, feedback, articlePreferences, profile } = useLearningStore();
  const [showDetails, setShowDetails] = useState(false);

  if (!profile || lessons.length < 3) {
    return null; // Don't show until we have enough data
  }

  const uncertainFeatures = identifyUncertainFeatures(articlePreferences, 0);
  const ambiguousFeatures = identifyAmbiguousFeatures(articlePreferences, 3);
  const uncertaintyInsights = generateUncertaintyInsights(
    articlePreferences,
    lessons,
    feedback
  );

  const { shouldAsk, query } = shouldRequestFeedback(
    lessons,
    feedback,
    articlePreferences
  );

  // Calculate overall confidence score
  const totalFeatures = Object.keys(articlePreferences).length;
  const confidentFeatures = Object.values(articlePreferences).filter((pref) => {
    const total = pref.successCount + pref.failureCount;
    const variance = total > 0 ? (pref.successCount * pref.failureCount) / (total * total * (total + 1)) : 1;
    return total >= 3 && variance < 0.05;
  }).length;

  const confidenceScore = totalFeatures > 0 ? (confidentFeatures / totalFeatures) * 100 : 0;

  return (
    <div className="rounded-2xl border border-blue-200/70 bg-white/80 p-8 shadow-xl space-y-6 dark:border-blue-500/25 dark:bg-zinc-900/70">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-sky-500 to-indigo-500 text-2xl text-white shadow-lg">
            🎓
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
              Active learning system
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Prioritizing what to ask you next
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-sm font-semibold text-sky-600 transition hover:-translate-y-0.5 hover:text-sky-500 dark:text-sky-300"
        >
          {showDetails ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {/* Feedback Query */}
      {shouldAsk && query && (
        <div className="rounded-2xl border border-cyan-200/70 bg-gradient-to-r from-cyan-50/80 via-sky-50/80 to-blue-50/80 p-5 shadow-inner dark:border-cyan-500/25 dark:from-cyan-500/10 dark:via-sky-500/10 dark:to-blue-500/10">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div className="flex-1">
              <div className="text-sm font-semibold text-cyan-700 dark:text-cyan-300 mb-1">
                Learning Opportunity
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                {query.message}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs px-2 py-1 bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 rounded">
                  Priority: {query.priority}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {query.reason}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confidence Score */}
      <div className="rounded-2xl border border-zinc-200/70 bg-white/70 p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Overall Confidence
          </span>
          <span className="text-lg font-bold text-cyan-600 dark:text-cyan-400">
            {Math.round(confidenceScore)}%
          </span>
        </div>
        <div className="w-full h-3 bg-zinc-200 dark:bg-zinc-600 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
            style={{ width: `${confidenceScore}%` }}
          />
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2">
          {confidenceScore < 30
            ? '🌱 Early exploration phase - learning rapidly'
            : confidenceScore < 60
            ? '🧠 Building confidence in your preferences'
            : confidenceScore < 85
            ? '🎯 Strong understanding, fine-tuning details'
            : '🚀 Expert-level understanding of your style'}
        </p>
      </div>

      {/* Uncertainty Insights */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          What I&apos;m Still Learning
        </h3>
        {uncertaintyInsights.length > 0 ? (
          <div className="space-y-1">
            {uncertaintyInsights.map((insight, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl border border-zinc-200/60 bg-white/70 px-4 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300"
              >
                <span className="mt-0.5">{insight.split(' ')[0]}</span>
                <span>{insight.split(' ').slice(1).join(' ')}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            I have enough data on all explored features! 🎉
          </p>
        )}
      </div>

      {/* Detailed Stats */}
      {showDetails && (
        <div className="space-y-4 rounded-2xl border border-zinc-200/70 bg-white/70 p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70">
          {/* Uncertain Features */}
          {uncertainFeatures.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-2">
                High Uncertainty Features
              </h4>
              <div className="space-y-2">
                {uncertainFeatures.slice(0, 5).map((uf) => (
                  <div
                    key={uf.feature}
                    className="flex items-center justify-between rounded-lg border border-zinc-200/60 bg-white/70 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900/70"
                  >
                    <span className="text-zinc-700 dark:text-zinc-300">
                      {uf.feature.split(':')[1]}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-zinc-200 dark:bg-zinc-600 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500"
                          style={{ width: `${uf.uncertainty * 100}%` }}
                        />
                      </div>
                      <span className="text-orange-600 dark:text-orange-400 w-10 text-right">
                        {Math.round(uf.uncertainty * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ambiguous Features */}
          {ambiguousFeatures.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-2">
                Mixed Signal Features
              </h4>
              <div className="space-y-2">
                {ambiguousFeatures.slice(0, 5).map((af) => (
                  <div
                    key={af.feature}
                    className="flex items-center justify-between rounded-lg border border-zinc-200/60 bg-white/70 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900/70"
                  >
                    <span className="text-zinc-700 dark:text-zinc-300">
                      {af.feature.split(':')[1]}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {af.sampleSize} trials
                      </span>
                      <div className="w-20 h-2 bg-zinc-200 dark:bg-zinc-600 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-yellow-500"
                          style={{ width: `${af.uncertainty * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Explanation */}
      <div className="rounded-2xl border border-blue-200/60 bg-blue-50/70 p-4 text-xs text-blue-700 shadow-inner dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-200">
        <strong>Active learning:</strong> Rather than guessing, I probe the areas where I’m least sure.
        Precision questions give me high-signal feedback so your next lessons feel sharper.
      </div>
    </div>
  );
}
