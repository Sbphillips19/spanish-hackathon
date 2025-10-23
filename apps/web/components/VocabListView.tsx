'use client';

import { useState } from 'react';
import type { VocabList } from '@/lib/types';

interface VocabListViewProps {
  vocabList: VocabList;
  onComplete: () => void;
}

export default function VocabListView({ vocabList, onComplete }: VocabListViewProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-3 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-500/80 dark:text-emerald-300/80">
            Personal vocab lab
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-900 dark:text-white">
            {vocabList.topic.charAt(0).toUpperCase() + vocabList.topic.slice(1)} essentials
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {vocabList.words.length} words to anchor your {vocabList.topic} conversations.
          </p>
        </div>
        <span className="inline-flex items-center justify-center rounded-full border border-emerald-200/70 bg-emerald-100/60 px-4 py-2 text-sm font-semibold text-emerald-600 shadow-inner dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
          🎯 Curated for you
        </span>
      </div>

      <div className="space-y-4">
        {vocabList.words.map((word, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-emerald-200/60 bg-white/80 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-emerald-500/20 dark:bg-zinc-900/70"
          >
            <button
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              className="flex w-full items-center justify-between px-6 py-5 text-left transition"
            >
              <div className="flex items-center gap-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 text-sm font-semibold text-white shadow-md">
                  {index + 1}
                </div>
                <div>
                  <div className="text-lg font-semibold text-zinc-900 dark:text-white">
                    {word.spanish}
                  </div>
                  <div className="text-sm text-zinc-600 dark:text-zinc-400">
                    {word.english}
                  </div>
                </div>
              </div>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200/70 bg-emerald-50/80 text-emerald-600 transition-transform dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200 ${
                  expandedIndex === index ? 'rotate-180' : ''
                }`}
              >
                ▼
              </div>
            </button>

            {expandedIndex === index && word.example && (
              <div className="space-y-3 border-t border-emerald-200/60 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/70 px-6 py-5 text-sm leading-relaxed text-zinc-700 dark:border-emerald-500/20 dark:from-emerald-500/15 dark:via-transparent dark:to-teal-500/15 dark:text-zinc-200">
                <div className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-300">
                  Example
                </div>
                <div className="text-base font-medium text-zinc-900 dark:text-white">
                  “{word.example}”
                </div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400">
                  “{word.exampleTranslation}”
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Review these again whenever you like—your mastery unlocks richer stories.
        </p>
        <button
          onClick={onComplete}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl"
        >
          Lock it in &amp; continue
          <span>🚀</span>
        </button>
      </div>
    </div>
  );
}
