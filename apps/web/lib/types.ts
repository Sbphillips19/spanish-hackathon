export interface UserProfile {
  name: string;
  interests: string[];
  learningStyle?: 'visual' | 'auditory' | 'kinesthetic';
  nativeLanguage: string;
}

export interface LearningPreferences {
  likedTopics: string[];
  dislikedTopics: string[];
  strugglingWith: string[];
  masteringQuickly: string[];
  preferredContentLength: 'short' | 'medium' | 'long';
}

export interface VocabWord {
  spanish: string;
  english: string;
  example?: string;
  exampleTranslation?: string;
}

export interface VocabList {
  id: string;
  topic: string;
  words: VocabWord[];
}

export interface ArticleFeatures {
  length: 'short' | 'medium' | 'long'; // 100-200, 200-400, 400+ words
  tone: 'casual' | 'formal' | 'humorous';
  style: 'news' | 'opinion' | 'tutorial' | 'story';
  visuallyRich: boolean; // Would benefit from images
  timeSensitive: boolean; // Current events vs evergreen
}

export interface Article {
  id: string;
  title: string;
  titleTranslation: string;
  content: string;
  contentTranslation: string;
  source: string;
  topic: string;
  difficulty: number;
  url?: string;
  features?: ArticleFeatures;
  recommendationScore?: number; // How confident we are user will like this
}

export interface ArticlePreference {
  feature: string; // e.g., "length:short", "tone:casual", "topic:dogs"
  successCount: number; // Times user loved articles with this feature
  failureCount: number; // Times user disliked
  explorationBonus: number; // Encourage trying underexplored features
}

export interface TopicPerformance {
  topic: string;
  loves: number;
  dislikes: number;
  total: number;
  successRate: number;
  recencyScore: number;
  lastFeedbackTimestamp: Date | null;
}

export interface Flashcard {
  id: string;
  spanish: string;
  english: string;
  topic: string;
  nextReview: Date;
  interval: number; // days until next review
  easeFactor: number; // for spaced repetition
  reviewCount: number;
}

export interface Lesson {
  id: string;
  content: string;
  translation: string;
  topic: string;
  difficulty: number;
  type: 'vocab' | 'grammar' | 'conversation' | 'story' | 'cultural' | 'article' | 'flashcard' | 'vocab-list';
  createdAt: Date;
  vocabList?: VocabList;
  article?: Article;
  flashcards?: Flashcard[];
}

export interface FeedbackEvent {
  lessonId: string;
  reaction: 'love' | 'dislike';
  timestamp: Date;
}

export interface AIInsight {
  id: string;
  insight: string;
  category: 'pattern' | 'preference' | 'improvement' | 'strategy';
  timestamp: Date;
  confidence: number; // 0-1
}

export interface MetaPattern {
  pattern: string;
  description: string;
  confidence: number;
  evidence: string[];
}

export interface TeachingApproach {
  name: string;
  characteristics: string[];
  successRate: number;
  sampleSize: number;
}

export interface TeachingStrategy {
  contentMix: {
    vocab: number;
    articles: number;
    flashcards: number;
    simple: number;
  };
  difficultyTrend: 'increasing' | 'stable' | 'decreasing';
  focusTopics: string[];
  avoidTopics: string[];
  lastUpdated: Date;
  metaPatterns?: MetaPattern[];
  teachingApproach?: TeachingApproach;
}

export interface WordClickEvent {
  spanish: string;
  english: string;
  timestamp: Date;
  lessonId: string;
  context?: string; // The sentence it appeared in
}

export interface VocabularyGap {
  spanish: string;
  english: string;
  clickCount: number;
  lastSeen: Date;
  contexts: string[];
  needsReview: boolean;
}

export interface LearningState {
  profile: UserProfile | null;
  preferences: LearningPreferences;
  lessons: Lesson[];
  feedback: FeedbackEvent[];
  currentLesson: Lesson | null;
  streak: number;
  flashcards: Flashcard[];
  vocabLists: VocabList[];
  aiInsights: AIInsight[];
  teachingStrategy: TeachingStrategy;
  articlePreferences: Record<string, ArticlePreference>; // Feature -> preference data
  wordClicks: WordClickEvent[]; // Track which words user looks up
  vocabularyGaps: Record<string, VocabularyGap>; // Words user struggles with
}
