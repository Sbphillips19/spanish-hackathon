'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLearningStore } from '@/lib/store';
import { calculateNextReview } from '@/lib/spacedRepetition';
import { generateUniqueId } from '@/lib/utils';
import type { Lesson, Flashcard } from '@/lib/types';
import VocabListView from '@/components/VocabListView';
import ArticleView from '@/components/ArticleView';
import FlashcardView from '@/components/FlashcardView';
import AIInsightsPanel from '@/components/AIInsightsPanel';
import AIThinkingAnimation from '@/components/AIThinkingAnimation';
import TranslatableText from '@/components/TranslatableText';
import AdaptiveCoachPanel from '@/components/AdaptiveCoachPanel';
import { lessonModeOptions, type LessonMode } from '@/lib/lessonModes';

const toTitleCase = (value: string) => value.replace(/\b\w/g, (char) => char.toUpperCase());

// Map Lesson type to LessonMode
const toLessonMode = (lessonType: string | undefined): LessonMode => {
  if (lessonType === 'vocab-list') return 'vocab-list';
  if (lessonType === 'article') return 'article';
  if (lessonType === 'flashcard') return 'flashcard';
  return 'simple'; // Default for all other types
};

export default function LearnPage() {
  const router = useRouter();
  const {
    profile,
    currentLesson,
    setCurrentLesson,
    addLesson,
    addFeedback,
    preferences,
    addFlashcard,
    updateFlashcard,
    addVocabList,
    updateArticlePreference,
    flashcards,
  } = useLearningStore();

  const [isLoading, setIsLoading] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [lessonMode, setLessonMode] = useState<LessonMode>('simple');

  const generateNewLesson = useCallback(async (mode: LessonMode) => {
    setIsLoading(true);
    setShowTranslation(false);
    setAiMessage('');
    setLessonMode(mode);

    try {
      let endpoint = '/api/generate-lesson';

      if (mode === 'vocab-list') {
        endpoint = '/api/generate-vocab';
      } else if (mode === 'article') {
        endpoint = '/api/generate-article';
      } else if (mode === 'flashcard') {
        endpoint = '/api/generate-flashcards';
      }

      const state = useLearningStore.getState();

      const requestBody: Record<string, unknown> = {
        profile,
        preferences,
        teachingStrategy: state.teachingStrategy,
        articlePreferences: state.articlePreferences, // Thompson Sampling data
        lessons: state.lessons, // For curriculum learning
        feedback: state.feedback, // For curriculum learning
        wordClicks: state.wordClicks,
        vocabularyGaps: state.vocabularyGaps,
      };

      if (mode === 'vocab-list') {
        const recentVocabHistory = state.vocabLists
          .slice(-5)
          .map((list) => ({
            topic: list.topic,
            words: list.words.map((word) => word.spanish),
          }));

        const existingVocabWords = state.vocabLists.flatMap((list) =>
          list.words.map((word) => word.spanish)
        );

        requestBody.recentVocabHistory = recentVocabHistory;
        requestBody.existingVocabWords = existingVocabWords;
      }

      if (mode === 'flashcard') {
        requestBody.existingFlashcards = state.flashcards.map((card) => card.spanish);
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (mode === 'vocab-list' && data.vocabList) {
        const lesson: Lesson = {
          id: generateUniqueId('lesson'),
          content: `Vocabulary list: ${data.vocabList.topic}`,
          translation: `${data.vocabList.words.length} words about ${data.vocabList.topic}`,
          topic: data.vocabList.topic,
          difficulty: 2,
          type: 'vocab-list',
          createdAt: new Date(),
          vocabList: data.vocabList,
        };
        addLesson(lesson);
        addVocabList(data.vocabList);
        setCurrentLesson(lesson);
        setAiMessage(data.aiMessage || '');
      } else if (mode === 'article' && data.article) {
        const lesson: Lesson = {
          id: generateUniqueId('lesson'),
          content: data.article.title,
          translation: data.article.titleTranslation,
          topic: data.article.topic,
          difficulty: data.article.difficulty,
          type: 'article',
          createdAt: new Date(),
          article: data.article,
        };
        addLesson(lesson);
        setCurrentLesson(lesson);
        setAiMessage(data.aiMessage || '');
      } else if (mode === 'flashcard' && data.flashcards) {
        type FlashcardResponse = Omit<Flashcard, 'nextReview'> & { nextReview: string | Date };
        interface FlashcardsApiResponse {
          flashcards?: FlashcardResponse[];
          aiMessage?: string;
        }

        const normalize = (value: string) => value.toLowerCase().trim();
        const normalizeDate = (dateValue: string | Date) =>
          typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
        const existingCards = useLearningStore.getState().flashcards;
        const baseSeen = new Set(existingCards.map((card) => normalize(card.spanish)));

        const processPayload = (payload: FlashcardsApiResponse) => {
          const incoming = (payload.flashcards ?? []).map<Flashcard>((card) => ({
            ...card,
            nextReview: normalizeDate(card.nextReview),
          }));

          const seen = new Set(baseSeen);
          const unique: Flashcard[] = [];

          incoming.forEach((card) => {
            const key = normalize(card.spanish);
            if (seen.has(key)) {
              return;
            }
            seen.add(key);
            unique.push(card);
          });

          return {
            lessonFlashcards: unique,
            incomingCount: incoming.length,
          };
        };

        let flashcardPayload: FlashcardsApiResponse = data;
        let { lessonFlashcards, incomingCount } = processPayload(flashcardPayload);

        // Retry once if we couldn't find any new cards but received some candidates
        if (lessonFlashcards.length === 0 && incomingCount > 0) {
          const retryResponse = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody),
          });
          const retryData = await retryResponse.json() as FlashcardsApiResponse;
          flashcardPayload = retryData;
          ({ lessonFlashcards, incomingCount } = processPayload(flashcardPayload));
        }

        if (lessonFlashcards.length === 0) {
          setAiMessage(
            'I tried to pull in fresh flashcards, but everything I generated overlapped with what you already studied. Try another topic or mode while I learn new material!',
          );
          setIsLoading(false);
          // Reset to previous lesson mode if we had a current lesson, otherwise default to simple
          const currentLessonType = useLearningStore.getState().currentLesson?.type;
          setLessonMode(toLessonMode(currentLessonType));
          return;
        }

        lessonFlashcards.forEach((card) => addFlashcard(card));

        const lesson: Lesson = {
          id: generateUniqueId('lesson'),
          content: `Flashcard practice: ${lessonFlashcards.length} cards`,
          translation: `Practice ${lessonFlashcards.length} flashcards`,
          topic: lessonFlashcards[0]?.topic || 'mixed',
          difficulty: 2,
          type: 'flashcard',
          createdAt: new Date(),
          flashcards: lessonFlashcards,
        };
        addLesson(lesson);
        setCurrentLesson(lesson);
        setAiMessage(flashcardPayload.aiMessage || '');
      } else if (data.lesson) {
        const lesson: Lesson = {
          ...data.lesson,
          id: generateUniqueId('lesson'),
          createdAt: new Date(),
        };
        addLesson(lesson);
        setCurrentLesson(lesson);
        setAiMessage(data.aiMessage || '');
      }
    } catch (error) {
      console.error('Error generating lesson:', error);
      // Reset to previous lesson mode on error
      const currentLessonType = useLearningStore.getState().currentLesson?.type;
      setLessonMode(toLessonMode(currentLessonType));
      setAiMessage('Failed to generate lesson. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [profile, preferences, addLesson, addVocabList, setCurrentLesson, addFlashcard]);

  useEffect(() => {
    if (!profile) {
      router.push('/onboarding');
      return;
    }

    if (!currentLesson) {
      generateNewLesson('simple');
    }
  }, [profile, currentLesson, router, generateNewLesson]);

  const handleFeedback = async (reaction: 'love' | 'dislike') => {
    if (!currentLesson) return;

    addFeedback({
      lessonId: currentLesson.id,
      reaction,
      timestamp: new Date(),
    });

    // Update article preferences if this was an article lesson
    if (currentLesson.type === 'article' && currentLesson.article) {
      updateArticlePreference(currentLesson.article, reaction === 'love');
    }

    // Generate adaptive response
    try {
      const response = await fetch('/api/adapt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          preferences,
          lesson: currentLesson,
          reaction,
        }),
      });

      const data = await response.json();
      if (data.message) {
        setAiMessage(data.message);
      }
    } catch (error) {
      console.error('Error getting adaptive response:', error);
    }

    // Wait a bit to show the response, then generate next lesson
    setTimeout(() => {
      generateNewLesson(lessonMode);
    }, 3000);
  };

  const handleFlashcardReview = (cardId: string, quality: number) => {
    const card = useLearningStore.getState().flashcards.find(c => c.id === cardId);
    if (!card) return;

    const updates = calculateNextReview(card, quality);
    updateFlashcard(cardId, updates);
  };

  if (!profile) {
    return null;
  }

  const dueFlashcardCount = flashcards.filter(
    (card) => new Date(card.nextReview) <= new Date()
  ).length;

  const lovedTopics = preferences.likedTopics;
  const dislikedTopics = preferences.dislikedTopics;

  return (
    <div className="relative min-h-screen pb-24 pt-14">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-orange-500/80 dark:text-orange-300/80">
              Today’s Session
            </p>
            <h1 className="mt-2 text-4xl font-semibold text-zinc-900 dark:text-white">
              ¡Hola, {profile.name}! 👋
            </h1>
            <p className="mt-3 max-w-xl text-base text-zinc-600 dark:text-zinc-400">
              Choose how you want to train right now. I’ll tune the tone, difficulty, and topics instantly.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/60 bg-white/70 px-4 py-1 shadow-sm backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/70">
                <span>❤️</span>
                {lovedTopics.length} topics loved
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/60 bg-white/70 px-4 py-1 shadow-sm backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/70">
                <span>🙅</span>
                {dislikedTopics.length} on the avoid list
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/60 bg-white/70 px-4 py-1 shadow-sm backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/70">
                <span>🔁</span>
                {dueFlashcardCount} flashcards due
              </span>
            </div>
          </div>
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <button
              onClick={() => router.push('/my-lessons')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/60 bg-white/75 px-5 py-3 text-sm font-semibold text-zinc-700 shadow-lg backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-xl dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100"
            >
              <span>📚</span>
              My Lessons
            </button>
            <button
              onClick={() => router.push('/upload-simple')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/60 bg-white/75 px-5 py-3 text-sm font-semibold text-zinc-700 shadow-lg backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-xl dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100"
            >
              <span>📰</span>
              Upload Article
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/60 bg-white/75 px-5 py-3 text-sm font-semibold text-zinc-700 shadow-lg backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-xl dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100"
            >
              <span>📊</span>
              View progress
            </button>
            <button
              onClick={() => generateNewLesson(lessonMode)}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>⟳</span>
              Refresh lesson
            </button>
          </div>
        </header>

        <AdaptiveCoachPanel
          onSelectMode={generateNewLesson}
          isLoading={isLoading}
          activeMode={lessonMode}
        />

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {lessonModeOptions.map((option) => {
            const isActive = lessonMode === option.id;
            return (
              <button
                key={option.id}
                onClick={() => generateNewLesson(option.id)}
                disabled={isLoading}
                className={`group relative overflow-hidden rounded-2xl border border-white/60 bg-white/75 p-5 text-left shadow-md transition-all backdrop-blur-xl dark:border-zinc-800/60 dark:bg-zinc-900/60 ${
                  isActive
                    ? 'scale-[1.02] shadow-2xl ring-2 ring-orange-200/70 ring-offset-2 ring-offset-white dark:ring-orange-500/30 dark:ring-offset-zinc-950'
                    : 'hover:-translate-y-1 hover:shadow-xl'
                } ${isLoading ? 'cursor-wait opacity-70' : ''}`}
              >
                <div
                  className={`absolute inset-0 ${option.highlight} ${
                    isActive ? 'opacity-20' : 'opacity-0'
                  } transition-opacity duration-300 group-hover:opacity-20`}
                />
                <div className="relative z-10 flex h-full flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl text-white shadow-lg ${option.accent}`}
                    >
                      {option.icon}
                    </div>
                    {isActive && (
                      <span className="rounded-full bg-orange-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-orange-500 dark:bg-orange-500/25 dark:text-orange-200">
                        Active
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                      {option.label}
                    </h3>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      {option.description}
                    </p>
                  </div>
                  <div className="mt-auto h-1 rounded-full bg-zinc-100/70 dark:bg-zinc-800/60">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${option.highlight} ${
                        isActive
                          ? 'w-full opacity-100'
                          : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-80'
                      }`}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        <section>
          <div className="glass-panel p-10 shadow-2xl">
            {isLoading ? (
              <div className="flex flex-col items-center gap-6 py-16 text-center">
                <AIThinkingAnimation />
                <p className="max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                  Designing a fresh lesson using your latest reactions and curiosity signals…
                </p>
              </div>
            ) : currentLesson ? (
              <div className="space-y-10">
                {aiMessage && (
                  <div className="rounded-2xl border border-orange-200/70 bg-gradient-to-r from-orange-100/70 via-white to-pink-100/70 p-5 shadow-inner dark:border-orange-400/25 dark:from-orange-500/10 dark:via-transparent dark:to-pink-500/10">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">🤖</span>
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-500/80 dark:text-orange-200/80">
                          Adaptive insight
                        </p>
                        <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-100">
                          {aiMessage}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {currentLesson.type === 'vocab-list' && currentLesson.vocabList ? (
                  <div className="animate-fade-in">
                    <VocabListView
                      vocabList={currentLesson.vocabList}
                      onComplete={() => generateNewLesson(lessonMode)}
                    />
                  </div>
                ) : currentLesson.type === 'article' && currentLesson.article ? (
                  <div className="animate-fade-in">
                    <ArticleView
                      article={currentLesson.article}
                      onComplete={() => generateNewLesson(lessonMode)}
                      lessonId={currentLesson.id}
                    />
                  </div>
                ) : currentLesson.type === 'flashcard' && currentLesson.flashcards ? (
                  <div className="animate-fade-in">
                    <FlashcardView
                      flashcards={currentLesson.flashcards}
                      onComplete={() => generateNewLesson(lessonMode)}
                      onCardReview={handleFlashcardReview}
                    />
                  </div>
                ) : (
                  <div className="space-y-8 animate-fade-in">
                    <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                      <span className="inline-flex items-center gap-2 rounded-full border border-orange-200/60 bg-orange-100/80 px-4 py-1 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-200">
                        <span>🔥</span>
                        {toTitleCase(currentLesson.topic)}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/60 bg-white/80 px-3 py-1 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-200">
                        <span>🎯</span>
                        {toTitleCase(currentLesson.type)}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/60 bg-white/80 px-3 py-1 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-200">
                        <span>⚡️</span>
                        Difficulty {currentLesson.difficulty}/5
                      </span>
                    </div>

                    <TranslatableText
                      text={currentLesson.content}
                      className="rounded-3xl border border-zinc-200/60 bg-white/85 p-8 text-zinc-900 shadow-lg dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-white"
                      textClassName="text-3xl font-semibold leading-relaxed"
                      helperText="Tap highlighted words for instant translations."
                      lessonId={currentLesson.id}
                    />

                    <div className="space-y-4">
                      <button
                        onClick={() => setShowTranslation((prev) => !prev)}
                        className="inline-flex items-center gap-2 rounded-xl border border-orange-200/70 bg-white/80 px-4 py-2 text-sm font-semibold text-orange-600 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-200"
                      >
                        {showTranslation ? 'Hide English translation' : 'Reveal English translation'}
                      </button>

                      {showTranslation && (
                        <div className="rounded-2xl border border-zinc-200/60 bg-white/85 p-6 text-lg leading-relaxed text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100">
                          {currentLesson.translation}
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-zinc-200/60 bg-zinc-50/80 p-6 text-center shadow-inner dark:border-zinc-700 dark:bg-zinc-900/60">
                      <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        How did this lesson land?
                      </p>
                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <button
                          onClick={() => handleFeedback('love')}
                          className="inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-pink-500 via-orange-500 to-amber-500 px-6 py-4 text-lg font-semibold text-white shadow-xl transition hover:shadow-2xl"
                        >
                          <span className="text-2xl">❤️</span>
                          Love it
                        </button>
                        <button
                          onClick={() => handleFeedback('dislike')}
                          className="inline-flex items-center justify-center gap-3 rounded-xl border border-zinc-200/70 bg-white/80 px-6 py-4 text-lg font-semibold text-zinc-700 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-200"
                        >
                          <span className="text-2xl">🙅</span>
                          Not for me
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-16 text-center">
                <p className="text-lg text-zinc-600 dark:text-zinc-400">
                  Ready when you are. I’ll spin up something personal instantly.
                </p>
                <button
                  onClick={() => generateNewLesson('simple')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 px-6 py-3 text-base font-semibold text-white shadow-xl transition hover:shadow-2xl"
                >
                  <span>🚀</span>
                  Start your first lesson
                </button>
              </div>
            )}
          </div>
        </section>

        <section>
          <AIInsightsPanel />
        </section>

        <section className="glass-panel p-8 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
              Your interest palette
            </h3>
            <button
              onClick={() => router.push('/onboarding?edit=interests')}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold dark:text-blue-400"
            >
              Edit Interests
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center gap-2 rounded-full border border-orange-200/70 bg-orange-100/70 px-4 py-2 text-sm font-medium text-orange-700 shadow-inner dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-200"
              >
                <span>✨</span>
                {toTitleCase(interest)}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
