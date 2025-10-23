export type LessonMode = 'simple' | 'vocab-list' | 'article' | 'flashcard';

interface LessonModeOption {
  id: LessonMode;
  label: string;
  description: string;
  icon: string;
  accent: string;
  highlight: string;
}

export const lessonModeOptions: LessonModeOption[] = [
  {
    id: 'simple',
    label: 'Quick Lesson',
    description: 'Short, adaptive story grounded in your interests.',
    icon: '💬',
    accent: 'bg-gradient-to-br from-orange-500 via-pink-500 to-purple-500',
    highlight: 'bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500',
  },
  {
    id: 'vocab-list',
    label: 'Vocab Boost',
    description: '10 curated words with memorable context.',
    icon: '📝',
    accent: 'bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500',
    highlight: 'bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500',
  },
  {
    id: 'article',
    label: 'News Pulse',
    description: 'Simplified article that keeps you informed.',
    icon: '📰',
    accent: 'bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-500',
    highlight: 'bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500',
  },
  {
    id: 'flashcard',
    label: 'Flashcard Sprint',
    description: 'Spaced repetition tuned to your memory curve.',
    icon: '🎴',
    accent: 'bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-500',
    highlight: 'bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500',
  },
];
