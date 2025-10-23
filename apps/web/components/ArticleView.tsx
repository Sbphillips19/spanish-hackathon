'use client';

import { useState } from 'react';
import type { Article } from '@/lib/types';
import TranslatableText from '@/components/TranslatableText';

interface ArticleViewProps {
  article: Article;
  onComplete: () => void;
  lessonId?: string;
}

export default function ArticleView({ article, onComplete, lessonId }: ArticleViewProps) {
  const [showTranslation, setShowTranslation] = useState(false);
  const wordCount = article.content.split(/\s+/).filter(Boolean).length;
  const estimatedMinutes = Math.max(2, Math.round(wordCount / 190));

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-zinc-600 dark:text-zinc-300">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-100/70 px-4 py-1 text-blue-700 shadow-inner dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-200">
            📰 {article.source}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200/60 bg-orange-100/70 px-4 py-1 text-orange-700 shadow-inner dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-200">
            🏷️ {article.topic}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/60 bg-white/80 px-4 py-1 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-200">
            ⏱️ ~{estimatedMinutes} min read
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/60 bg-white/80 px-4 py-1 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-200">
            ⚡️ Difficulty {article.difficulty}/5
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-semibold leading-tight text-zinc-900 dark:text-white">
            {article.title}
          </h2>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 italic">
            {article.titleTranslation}
          </p>
        </div>
      </div>

  <TranslatableText
    text={article.content}
    className="rounded-3xl border border-zinc-200/60 bg-white/85 p-8 text-zinc-900 shadow-lg dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-white"
    textClassName="text-lg leading-relaxed"
    helperText="Tap any highlighted words to peek at the meaning instantly."
    lessonId={lessonId}
  />

      <div className="space-y-4">
        <button
          onClick={() => setShowTranslation((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl border border-blue-200/70 bg-white/80 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-200"
        >
          {showTranslation ? 'Hide English version' : 'Show English translation'}
        </button>

        {showTranslation && (
          <div className="space-y-3 rounded-2xl border border-blue-200/70 bg-blue-50/70 p-6 text-base leading-relaxed text-zinc-700 shadow-inner dark:border-blue-500/25 dark:bg-blue-500/15 dark:text-zinc-100">
            {article.contentTranslation.split('\n\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Ready for another perspective? I’ll queue up new reporting tuned to your interests.
        </p>
        <button
          onClick={onComplete}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl"
        >
          Next article
          <span>📰</span>
        </button>
      </div>
    </div>
  );
}
