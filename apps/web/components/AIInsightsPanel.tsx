'use client';

import { useState, useEffect } from 'react';
import { useLearningStore } from '@/lib/store';
import type { AIInsight } from '@/lib/types';
import AIThinkingAnimation from './AIThinkingAnimation';
import AIImprovementCelebration from './AIImprovementCelebration';

export default function AIInsightsPanel() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [newInsightCount, setNewInsightCount] = useState(0);
  const { aiInsights, addAIInsight, updateTeachingStrategy, lessons, feedback } = useLearningStore();

  const recentInsights = aiInsights.slice(-5).reverse();

  const analyzePerformance = async () => {
    setIsAnalyzing(true);
    setIsExpanded(true);

    try {
      const state = useLearningStore.getState();
      const response = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      });

      const data = await response.json();

      if (data.insights) {
        setNewInsightCount(data.insights.length);
        data.insights.forEach((insight: AIInsight) => {
          addAIInsight(insight);
        });

        setTimeout(() => {
          setIsAnalyzing(false);
          setShowCelebration(true);
        }, 1600);
      } else {
        setIsAnalyzing(false);
      }

      if (data.strategyUpdate) {
        updateTeachingStrategy(data.strategyUpdate);
      }
    } catch (error) {
      console.error('Error analyzing performance:', error);
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (lessons.length > 0 && lessons.length % 5 === 0 && feedback.length >= 5) {
      analyzePerformance();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessons.length]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pattern': return '🔍';
      case 'preference': return '❤️';
      case 'improvement': return '📈';
      case 'strategy': return '🎯';
      default: return '💡';
    }
  };

  const getCategoryClass = (category: string) => {
    switch (category) {
      case 'pattern':
        return 'bg-blue-50/80 border-blue-200/70 text-blue-700 dark:bg-blue-500/10 dark:border-blue-400/20 dark:text-blue-200';
      case 'preference':
        return 'bg-pink-50/80 border-pink-200/70 text-pink-700 dark:bg-pink-500/10 dark:border-pink-400/25 dark:text-pink-200';
      case 'improvement':
        return 'bg-emerald-50/80 border-emerald-200/70 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-400/25 dark:text-emerald-200';
      case 'strategy':
        return 'bg-purple-50/80 border-purple-200/70 text-purple-700 dark:bg-purple-500/10 dark:border-purple-400/25 dark:text-purple-200';
      default:
        return 'bg-zinc-50/80 border-zinc-200/70 text-zinc-700 dark:bg-zinc-900/70 dark:border-zinc-700 dark:text-zinc-200';
    }
  };

  return (
    <>
      {showCelebration && (
        <AIImprovementCelebration
          insightCount={newInsightCount}
          onClose={() => setShowCelebration(false)}
        />
      )}

      <div className="rounded-2xl border border-purple-200/50 bg-white/80 p-6 shadow-xl transition dark:border-purple-500/25 dark:bg-zinc-900/70">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 text-2xl text-white shadow-lg">
                🧠
                {isAnalyzing && (
                  <span className="absolute inset-0 rounded-xl border border-white/50 animate-ping opacity-60" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
                  AI Learning Engine
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {isAnalyzing ? 'Analyzing your recent sessions…' : `${aiInsights.length} insights discovered`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <button
                onClick={() => setIsExpanded((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-purple-200/70 bg-white/80 px-4 py-2 text-sm font-semibold text-purple-600 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-purple-500/25 dark:bg-purple-500/10 dark:text-purple-200"
              >
                {isExpanded ? 'Hide insights' : 'Show insights'}
                <span className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
              </button>
              <button
                onClick={analyzePerformance}
                disabled={isAnalyzing || feedback.length < 3}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAnalyzing ? 'Analyzing…' : 'Reflect now'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-200/70 bg-white/70 px-3 py-1 font-semibold dark:border-purple-500/20 dark:bg-purple-500/10">
              🔄 Lessons studied: {lessons.length}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-200/70 bg-white/70 px-3 py-1 font-semibold dark:border-purple-500/20 dark:bg-purple-500/10">
              💡 Recent insights: {recentInsights.length}
            </span>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-6 space-y-5">
            {isAnalyzing && <AIThinkingAnimation />}

            {recentInsights.length > 0 ? (
              <div className="grid gap-4">
                {recentInsights.map((insight, index) => (
                  <div
                    key={insight.id}
                    className={`rounded-2xl border px-5 py-4 shadow-sm transition ${getCategoryClass(insight.category)} animate-slide-up`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xl">{getCategoryIcon(insight.category)}</span>
                      <div className="flex-1 space-y-2">
                        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
                          {insight.insight}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="rounded-full border border-white/40 bg-white/40 px-2 py-1 font-semibold uppercase tracking-[0.2em] text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200">
                            {insight.category}
                          </span>
                          <span>{Math.round(insight.confidence * 100)}% confident</span>
                          <span>{new Date(insight.timestamp).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-zinc-300/70 bg-zinc-50/60 px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-400">
                <span className="text-4xl">🤔</span>
                <p>I need a bit more data to uncover meaningful patterns. Keep sharing ❤️ and 🙅.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
