'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLearningStore } from '@/lib/store';
import type { Lesson } from '@/lib/types';

export default function MyLessonsPage() {
  const router = useRouter();
  const { lessons, setCurrentLesson } = useLearningStore();

  const [filter, setFilter] = useState<'all' | 'articles' | 'vocab' | 'flashcards'>('all');

  // Filter lessons
  const filteredLessons = lessons.filter(lesson => {
    if (filter === 'all') return true;
    if (filter === 'articles') return lesson.type === 'article';
    if (filter === 'vocab') return lesson.type === 'vocab-list';
    if (filter === 'flashcards') return lesson.type === 'flashcard';
    return true;
  }).reverse(); // Show newest first

  const articleLessons = lessons.filter(l => l.type === 'article');
  const vocabLessons = lessons.filter(l => l.type === 'vocab-list');
  const flashcardLessons = lessons.filter(l => l.type === 'flashcard');

  const startLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    router.push('/learn');
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return 'bg-green-100 text-green-800';
    if (difficulty <= 3) return 'bg-yellow-100 text-yellow-800';
    if (difficulty <= 4) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-pink-50 pb-24 pt-14">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📚 My Lessons</h1>
          <p className="text-gray-600">All your uploaded articles and generated lessons</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-blue-600">{lessons.length}</div>
            <div className="text-sm text-gray-600">Total Lessons</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-green-600">{articleLessons.length}</div>
            <div className="text-sm text-gray-600">Articles</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-purple-600">{vocabLessons.length}</div>
            <div className="text-sm text-gray-600">Vocab Lists</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl font-bold text-orange-600">{flashcardLessons.length}</div>
            <div className="text-sm text-gray-600">Flashcard Sets</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All ({lessons.length})
          </button>
          <button
            onClick={() => setFilter('articles')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filter === 'articles'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Articles ({articleLessons.length})
          </button>
          <button
            onClick={() => setFilter('vocab')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filter === 'vocab'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Vocab Lists ({vocabLessons.length})
          </button>
          <button
            onClick={() => setFilter('flashcards')}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              filter === 'flashcards'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Flashcards ({flashcardLessons.length})
          </button>
        </div>

        {/* Lessons List */}
        {filteredLessons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="p-6">
                  {/* Type & Metadata */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold uppercase">
                      {lesson.type === 'article' ? '📰 Article' :
                       lesson.type === 'vocab-list' ? '📝 Vocab' :
                       lesson.type === 'flashcard' ? '🎴 Flashcards' : '📖 Lesson'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDate(lesson.createdAt)}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {lesson.content}
                  </h3>

                  {/* Details for Articles */}
                  {lesson.type === 'article' && lesson.article && (
                    <div className="text-sm text-gray-600 mb-4 space-y-1">
                      <p>📰 {lesson.article.source}</p>
                      <p>🏷️ {lesson.topic}</p>
                      <p className="flex items-center gap-2">
                        <span>⚡</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getDifficultyColor(lesson.difficulty)}`}>
                          Difficulty {lesson.difficulty}/5
                        </span>
                      </p>
                    </div>
                  )}

                  {/* Details for Vocab Lists */}
                  {lesson.type === 'vocab-list' && lesson.vocabList && (
                    <div className="text-sm text-gray-600 mb-4 space-y-1">
                      <p>📝 {lesson.vocabList.words.length} words</p>
                      <p>🏷️ {lesson.topic}</p>
                    </div>
                  )}

                  {/* Details for Flashcards */}
                  {lesson.type === 'flashcard' && lesson.flashcards && (
                    <div className="text-sm text-gray-600 mb-4 space-y-1">
                      <p>🎴 {lesson.flashcards.length} cards</p>
                      <p>🏷️ {lesson.topic}</p>
                    </div>
                  )}

                  {/* Translation Preview for Simple Lessons */}
                  {lesson.type === 'simple' && (
                    <div className="text-sm text-gray-600 mb-4">
                      <p className="italic">{lesson.translation}</p>
                    </div>
                  )}

                  {/* Action Button */}
                  <button
                    onClick={() => startLesson(lesson)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    {lesson.type === 'article' ? '📖 Read Article' :
                     lesson.type === 'vocab-list' ? '📝 Study Vocab' :
                     lesson.type === 'flashcard' ? '🎴 Practice Cards' : '📖 Start Lesson'}
                  </button>

                  {/* Original Link for Articles */}
                  {lesson.type === 'article' && lesson.article?.url && (
                    <a
                      href={lesson.article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mt-2 w-full text-center bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                    >
                      🔗 View Original
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {filter === 'all' ? 'No Lessons Yet' : `No ${filter} lessons yet`}
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all'
                ? 'Upload your first article to start building your lesson library'
                : 'Try selecting a different filter or upload more content'}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => router.push('/upload-simple')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                📰 Upload Your First Article
              </button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4 justify-center">
          <button
            onClick={() => router.push('/upload-simple')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-lg"
          >
            <span>📰</span>
            Upload Article
          </button>
          <button
            onClick={() => router.push('/learn')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
          >
            <span>📖</span>
            Continue Learning
          </button>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors shadow"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}
