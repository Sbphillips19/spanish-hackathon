'use client';

import { useRouter } from 'next/navigation';
import { useLearningStore } from '@/lib/store';
import TeachingStrategyView from '@/components/TeachingStrategyView';
import AIInsightsPanel from '@/components/AIInsightsPanel';
import AIEvolutionTimeline from '@/components/AIEvolutionTimeline';
import ArticleRecommendationInsights from '@/components/ArticleRecommendationInsights';
import LearningStyleProfile from '@/components/LearningStyleProfile';
import ActiveLearningPanel from '@/components/ActiveLearningPanel';
import CurriculumLearningPanel from '@/components/CurriculumLearningPanel';
import VocabularyGapsPanel from '@/components/VocabularyGapsPanel';

export default function DashboardPage() {
  const router = useRouter();
  const { profile, lessons, feedback, preferences } = useLearningStore();

  if (!profile) {
    router.push('/onboarding');
    return null;
  }

  const lovedLessons = feedback.filter(f => f.reaction === 'love').length;
  const totalFeedback = feedback.length;
  const engagementRate = totalFeedback > 0 ? Math.round((lovedLessons / totalFeedback) * 100) : 0;

  return (
    <div className="relative min-h-screen pb-24 pt-14">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5">
        <header className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push('/learn')}
              className="inline-flex items-center gap-2 rounded-xl border border-orange-200/70 bg-white/80 px-4 py-2 text-sm font-semibold text-orange-600 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-200"
            >
              ← Back to learning
            </button>
            <button
              onClick={() => router.push('/paradigms')}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-white/80 px-4 py-2 text-sm font-semibold text-emerald-600 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200"
            >
              Browse paradigms
            </button>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-orange-500/80 dark:text-orange-300/80">
              Adaptive intelligence
            </p>
            <h1 className="mt-3 text-4xl font-semibold text-zinc-900 dark:text-white">
              How I&apos;m learning {profile.name}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
              A living dossier of how I tune content, difficulty, and strategy around your reactions.
            </p>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-orange-200/70 bg-white/80 p-6 shadow-lg dark:border-orange-500/25 dark:bg-orange-500/10">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-500/80 dark:text-orange-200">
              Lessons together
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-semibold text-orange-500 dark:text-orange-300">
                {lessons.length}
              </span>
              <span className="text-sm text-orange-500/80 dark:text-orange-200/80">
                sessions crafted for you
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-pink-200/70 bg-white/80 p-6 shadow-lg dark:border-pink-500/25 dark:bg-pink-500/10">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-pink-500/80 dark:text-pink-200">
              Loved responses
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-semibold text-pink-500 dark:text-pink-200">
                {lovedLessons}
              </span>
              <span className="text-sm text-pink-500/80 dark:text-pink-200/80">
                lessons you celebrated
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-purple-200/70 bg-white/80 p-6 shadow-lg dark:border-purple-500/25 dark:bg-purple-500/10">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-purple-500/80 dark:text-purple-200">
              Engagement rate
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-semibold text-purple-500 dark:text-purple-200">
                {engagementRate}%
              </span>
              <span className="text-sm text-purple-500/80 dark:text-purple-200/80">
                of sessions hit the mark
              </span>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <AIInsightsPanel />
          </div>
          <div className="lg:col-span-5">
            <AIEvolutionTimeline />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <LearningStyleProfile />
          </div>
          <div className="lg:col-span-6">
            <TeachingStrategyView />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ArticleRecommendationInsights />
          </div>
          <div className="lg:col-span-6">
            <ActiveLearningPanel />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CurriculumLearningPanel />
          </div>
          <div className="lg:col-span-5">
            <VocabularyGapsPanel />
          </div>
        </section>

        {preferences.likedTopics.length > 0 || preferences.dislikedTopics.length > 0 ? (
          <section className="rounded-2xl border border-zinc-200/70 bg-white/80 p-8 shadow-xl dark:border-zinc-700 dark:bg-zinc-900/70">
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">
              What lights you up (and what doesn&apos;t)
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-6 dark:border-emerald-500/20 dark:bg-emerald-500/15">
                <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-200">
                  <span className="text-2xl">❤️</span>
                  <h3 className="text-lg font-semibold">You light up for</h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {preferences.likedTopics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-white/50 bg-white/60 px-4 py-1 text-sm font-semibold text-emerald-600 dark:border-white/10 dark:bg-white/10 dark:text-emerald-200"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm text-emerald-600/80 dark:text-emerald-200/80">
                  I&apos;ll keep weaving these themes into lessons and stories.
                </p>
              </div>
              <div className="rounded-2xl border border-orange-200/70 bg-orange-50/70 p-6 dark:border-orange-500/20 dark:bg-orange-500/15">
                <div className="flex items-center gap-3 text-orange-600 dark:text-orange-200">
                  <span className="text-2xl">🙅</span>
                  <h3 className="text-lg font-semibold">Not your vibe</h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {preferences.dislikedTopics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-white/50 bg-white/60 px-4 py-1 text-sm font-semibold text-orange-600 dark:border-white/10 dark:bg-white/10 dark:text-orange-200"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm text-orange-600/80 dark:text-orange-200/80">
                  I’m phasing these out so everything feels energizing.
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {lessons.length > 0 && (
          <section className="rounded-2xl border border-zinc-200/70 bg-white/80 p-8 shadow-xl dark:border-zinc-700 dark:bg-zinc-900/70">
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">
              Recent moments we shared
            </h2>
            <div className="mt-6 space-y-3">
              {lessons.slice(-6).reverse().map((lesson) => {
                const lessonFeedback = feedback.find(f => f.lessonId === lesson.id);
                return (
                  <div
                    key={lesson.id}
                    className="flex items-start gap-4 rounded-2xl border border-zinc-200/70 bg-white/70 px-5 py-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-900/70"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-pink-500 to-purple-500 text-xl text-white shadow-md">
                      {lessonFeedback?.reaction === 'love'
                        ? '❤️'
                        : lessonFeedback?.reaction === 'dislike'
                        ? '🙅'
                        : '⏳'}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                        <span className="font-semibold text-orange-500 dark:text-orange-300">
                          {lesson.topic}
                        </span>
                        <span>• {lesson.type}</span>
                        <span>• Difficulty {lesson.difficulty}/5</span>
                      </div>
                      <p className="mt-2 text-base text-zinc-800 dark:text-zinc-100">
                        {lesson.content}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="rounded-2xl border border-orange-200/70 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 p-8 text-white shadow-2xl">
          <h2 className="text-2xl font-semibold">I’m getting sharper every day</h2>
          <p className="mt-2 text-base text-white/85">
            Every ❤️ and 🙅 teaches me exactly how to delight you next. Keep the feedback coming and I&apos;ll keep tailoring Spanish to your universe.
          </p>
        </section>
      </div>
    </div>
  );
}
