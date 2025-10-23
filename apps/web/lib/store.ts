import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LearningState, UserProfile, Lesson, FeedbackEvent, LearningPreferences, Flashcard, VocabList, AIInsight, TeachingStrategy, Article, ArticlePreference, WordClickEvent, VocabularyGap } from './types';
import { updateArticlePreferences } from './articleRecommendation';

interface LearningStore extends LearningState {
  setProfile: (profile: UserProfile) => void;
  addLesson: (lesson: Lesson) => void;
  setCurrentLesson: (lesson: Lesson | null) => void;
  addFeedback: (feedback: FeedbackEvent) => void;
  updatePreferences: (preferences: Partial<LearningPreferences>) => void;
  addFlashcard: (flashcard: Flashcard) => void;
  updateFlashcard: (id: string, updates: Partial<Flashcard>) => void;
  getDueFlashcards: () => Flashcard[];
  addVocabList: (vocabList: VocabList) => void;
  addAIInsight: (insight: AIInsight) => void;
  updateTeachingStrategy: (strategy: Partial<TeachingStrategy>) => void;
  updateArticlePreference: (article: Article, liked: boolean) => void;
  trackWordClick: (spanish: string, english: string, lessonId: string, context?: string) => void;
  markWordAsKnown: (spanish: string) => void;
  isWordKnown: (spanish: string) => boolean;
  getVocabularyGaps: () => VocabularyGap[];
  getEngagementRate: () => number;
  getRecentPerformance: () => { loved: number; total: number };
  reset: () => void;
}

const initialState: LearningState = {
  profile: null,
  preferences: {
    likedTopics: [],
    dislikedTopics: [],
    strugglingWith: [],
    masteringQuickly: [],
    preferredContentLength: 'short',
  },
  lessons: [],
  feedback: [],
  currentLesson: null,
  streak: 0,
  flashcards: [],
  vocabLists: [],
  aiInsights: [],
  teachingStrategy: {
    contentMix: {
      vocab: 0.25,
      articles: 0.25,
      flashcards: 0.25,
      simple: 0.25,
    },
    difficultyTrend: 'stable',
    focusTopics: [],
    avoidTopics: [],
    lastUpdated: new Date(),
  },
  articlePreferences: {}, // Thompson Sampling data
  wordClicks: [], // Track clicked words
  vocabularyGaps: {}, // Words user struggles with
};

export const useLearningStore = create<LearningStore>()(
  persist(
    (set) => ({
      ...initialState,

      setProfile: (profile) => set({ profile }),

      addLesson: (lesson) =>
        set((state) => ({
          lessons: [...state.lessons, lesson],
        })),

      setCurrentLesson: (lesson) => set({ currentLesson: lesson }),

      addFeedback: (feedback) =>
        set((state) => {
          const newFeedback = [...state.feedback, feedback];

          // Update preferences based on feedback
          const lesson = state.lessons.find(l => l.id === feedback.lessonId);
          if (!lesson) return { feedback: newFeedback };

          const updatedPreferences = { ...state.preferences };

          if (feedback.reaction === 'love') {
            if (!updatedPreferences.likedTopics.includes(lesson.topic)) {
              updatedPreferences.likedTopics.push(lesson.topic);
            }
            // Remove from disliked if it was there
            updatedPreferences.dislikedTopics = updatedPreferences.dislikedTopics.filter(
              t => t !== lesson.topic
            );
          } else {
            if (!updatedPreferences.dislikedTopics.includes(lesson.topic)) {
              updatedPreferences.dislikedTopics.push(lesson.topic);
            }
            // Remove from liked if it was there
            updatedPreferences.likedTopics = updatedPreferences.likedTopics.filter(
              t => t !== lesson.topic
            );
          }

          return {
            feedback: newFeedback,
            preferences: updatedPreferences,
          };
        }),

      updatePreferences: (preferences) =>
        set((state) => ({
          preferences: { ...state.preferences, ...preferences },
        })),

      addFlashcard: (flashcard) =>
        set((state) => ({
          flashcards: [...state.flashcards, flashcard],
        })),

      updateFlashcard: (id, updates) =>
        set((state) => ({
          flashcards: state.flashcards.map(card =>
            card.id === id ? { ...card, ...updates } : card
          ),
        })),

      getDueFlashcards: () => {
        const now = new Date();
        return useLearningStore.getState().flashcards.filter(
          card => new Date(card.nextReview) <= now
        );
      },

      addVocabList: (vocabList) =>
        set((state) => ({
          vocabLists: [...state.vocabLists, vocabList],
        })),

      addAIInsight: (insight) =>
        set((state) => ({
          aiInsights: [...state.aiInsights, insight],
        })),

      updateTeachingStrategy: (strategy) =>
        set((state) => ({
          teachingStrategy: { ...state.teachingStrategy, ...strategy, lastUpdated: new Date() },
        })),

      getEngagementRate: () => {
        const state = useLearningStore.getState();
        if (state.feedback.length === 0) return 0;
        const loved = state.feedback.filter(f => f.reaction === 'love').length;
        return Math.round((loved / state.feedback.length) * 100);
      },

      getRecentPerformance: () => {
        const state = useLearningStore.getState();
        const recent = state.feedback.slice(-10);
        const loved = recent.filter(f => f.reaction === 'love').length;
        return { loved, total: recent.length };
      },

      updateArticlePreference: (article, liked) =>
        set((state) => ({
          articlePreferences: updateArticlePreferences(article, liked, state.articlePreferences),
        })),

      trackWordClick: (spanish, english, lessonId, context) =>
        set((state) => {
          const normalizedWord = spanish.toLowerCase().trim();

          // Add to word clicks
          const wordClick: WordClickEvent = {
            spanish,
            english,
            timestamp: new Date(),
            lessonId,
            context,
          };

          // Update vocabulary gaps
          const existingGap = state.vocabularyGaps[normalizedWord];
          const updatedGaps = { ...state.vocabularyGaps };

          if (existingGap) {
            updatedGaps[normalizedWord] = {
              ...existingGap,
              clickCount: existingGap.clickCount + 1,
              lastSeen: new Date(),
              contexts: context && !existingGap.contexts.includes(context)
                ? [...existingGap.contexts, context].slice(-3) // Keep last 3 contexts
                : existingGap.contexts,
              needsReview: true, // Mark for review since they looked it up again
            };
          } else {
            updatedGaps[normalizedWord] = {
              spanish,
              english,
              clickCount: 1,
              lastSeen: new Date(),
              contexts: context ? [context] : [],
              needsReview: true,
            };
          }

          return {
            wordClicks: [...state.wordClicks, wordClick],
            vocabularyGaps: updatedGaps,
          };
        }),

      markWordAsKnown: (spanish) =>
        set((state) => {
          const normalizedWord = spanish.toLowerCase().trim();
          const updatedGaps = { ...state.vocabularyGaps };

          if (updatedGaps[normalizedWord]) {
            // Don't delete, just mark as no longer needing review
            updatedGaps[normalizedWord] = {
              ...updatedGaps[normalizedWord],
              needsReview: false,
            };
          }

          return { vocabularyGaps: updatedGaps };
        }),

      isWordKnown: (spanish) => {
        const normalizedWord = spanish.toLowerCase().trim();
        const gap = useLearningStore.getState().vocabularyGaps[normalizedWord];
        return gap ? !gap.needsReview : false;
      },

      getVocabularyGaps: () => {
        const state = useLearningStore.getState();
        return Object.values(state.vocabularyGaps)
          .filter(gap => gap.needsReview)
          .sort((a, b) => b.clickCount - a.clickCount); // Most clicked first
      },

      reset: () => set(initialState),
    }),
    {
      name: 'spanish-learning-storage',
    }
  )
);
