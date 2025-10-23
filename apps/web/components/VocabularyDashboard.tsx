'use client';

import { useState, useEffect } from 'react';
import {
  getDifficultWordsSorted,
  getWordStatistics,
  getWordsNeedingReview,
  getRecentlyMasteredWords,
  WordStats,
  DifficultWord,
} from '@/lib/wordDifficultyTracker';

export default function VocabularyDashboard() {
  const [stats, setStats] = useState<WordStats | null>(null);
  const [difficultWords, setDifficultWords] = useState<DifficultWord[]>([]);
  const [needsReview, setNeedsReview] = useState<DifficultWord[]>([]);
  const [recentlyMastered, setRecentlyMastered] = useState<DifficultWord[]>([]);
  const [selectedTab, setSelectedTab] = useState<'difficult' | 'review' | 'mastered'>('difficult');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setStats(getWordStatistics());
    setDifficultWords(getDifficultWordsSorted(false));
    setNeedsReview(getWordsNeedingReview(7));
    setRecentlyMastered(getRecentlyMasteredWords(30));
  };

  const getDifficultyColor = (score: number): string => {
    if (score >= 80) return 'bg-red-100 text-red-800 border-red-300';
    if (score >= 60) return 'bg-orange-100 text-orange-800 border-orange-300';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-green-100 text-green-800 border-green-300';
  };

  const getDifficultyLabel = (score: number): string => {
    if (score >= 80) return 'Very Hard';
    if (score >= 60) return 'Hard';
    if (score >= 40) return 'Medium';
    return 'Easy';
  };

  const getSuccessRate = (word: DifficultWord): number => {
    const total = word.timesCorrect + word.timesIncorrect;
    return total > 0 ? Math.round((word.timesCorrect / total) * 100) : 0;
  };

  const daysSince = (date: Date): number => {
    return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  };

  if (!stats) {
    return <div>Loading vocabulary statistics...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Vocabulary Progress</h2>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-2xl font-bold text-blue-700">{stats.totalActive}</div>
            <div className="text-sm text-gray-600">Words Learning</div>
          </div>

          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="text-2xl font-bold text-green-700">{stats.totalMastered}</div>
            <div className="text-sm text-gray-600">Words Mastered</div>
          </div>

          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="text-2xl font-bold text-purple-700">{stats.successRate}%</div>
            <div className="text-sm text-gray-600">Success Rate</div>
          </div>

          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="text-2xl font-bold text-orange-700">{needsReview.length}</div>
            <div className="text-sm text-gray-600">Need Review</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">Learning Progress</span>
            <span className="font-semibold">
              {stats.totalMastered} / {stats.totalDifficultWords} mastered
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-green-600 h-4 rounded-full transition-all"
              style={{
                width: `${
                  stats.totalDifficultWords > 0
                    ? (stats.totalMastered / stats.totalDifficultWords) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setSelectedTab('difficult')}
          className={`px-4 py-2 font-medium transition-colors ${
            selectedTab === 'difficult'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Difficult Words ({difficultWords.length})
        </button>
        <button
          onClick={() => setSelectedTab('review')}
          className={`px-4 py-2 font-medium transition-colors ${
            selectedTab === 'review'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Need Review ({needsReview.length})
        </button>
        <button
          onClick={() => setSelectedTab('mastered')}
          className={`px-4 py-2 font-medium transition-colors ${
            selectedTab === 'mastered'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Mastered ({recentlyMastered.length})
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {/* Difficult Words */}
        {selectedTab === 'difficult' && (
          <div>
            {difficultWords.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No difficult words yet. Keep practicing!
              </p>
            ) : (
              <div className="space-y-3">
                {difficultWords.slice(0, 20).map((word, index) => (
                  <div
                    key={index}
                    className={`p-4 border-2 rounded-lg ${getDifficultyColor(word.difficultyScore)}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-grow">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl font-bold">{word.word}</span>
                          <span className="text-gray-600">→</span>
                          <span className="text-lg">{word.translation}</span>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-4 text-sm">
                          <span>
                            <strong>Success:</strong> {getSuccessRate(word)}%
                          </span>
                          <span>
                            <strong>Attempts:</strong> {word.timesEncountered}
                          </span>
                          <span>
                            <strong>Last seen:</strong> {daysSince(word.lastEncountered)} days ago
                          </span>
                        </div>

                        {/* Context */}
                        {word.context.length > 0 && (
                          <div className="mt-2 text-sm italic text-gray-700">
                            &quot;{word.context[0]}&quot;
                          </div>
                        )}
                      </div>

                      {/* Difficulty Badge */}
                      <div className="ml-4 px-3 py-1 rounded-full border-2 font-semibold text-sm">
                        {getDifficultyLabel(word.difficultyScore)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Need Review */}
        {selectedTab === 'review' && (
          <div>
            {needsReview.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                All caught up! No words need review right now.
              </p>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 mb-4">
                  These words haven&apos;t been practiced in over 7 days:
                </p>
                {needsReview.map((word, index) => (
                  <div
                    key={index}
                    className="p-4 border-2 border-orange-300 bg-orange-50 rounded-lg"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl font-bold">{word.word}</span>
                          <span className="text-gray-600">→</span>
                          <span className="text-lg">{word.translation}</span>
                        </div>
                        <div className="text-sm text-gray-600">
                          Last practiced {daysSince(word.lastEncountered)} days ago
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700">
                        Practice Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recently Mastered */}
        {selectedTab === 'mastered' && (
          <div>
            {recentlyMastered.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No mastered words yet. Keep practicing!
              </p>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 mb-4">
                  Words you&apos;ve mastered in the last 30 days:
                </p>
                {recentlyMastered.map((word, index) => (
                  <div
                    key={index}
                    className="p-4 border-2 border-green-300 bg-green-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">🎉</div>
                      <div className="flex-grow">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl font-bold">{word.word}</span>
                          <span className="text-gray-600">→</span>
                          <span className="text-lg">{word.translation}</span>
                        </div>
                        <div className="text-sm text-gray-600">
                          Mastered {daysSince(word.lastEncountered)} days ago • Success rate:{' '}
                          {getSuccessRate(word)}%
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold mb-2">💡 Tips</h3>
        <ul className="text-sm space-y-1 text-gray-700">
          <li>• Words are tracked automatically as you read articles</li>
          <li>• Click on words to see translations and mark if you got them right</li>
          <li>
            • Words become &quot;mastered&quot; after 5+ encounters with 85%+ success rate
          </li>
          <li>• Review words regularly to move them from difficult to mastered!</li>
        </ul>
      </div>
    </div>
  );
}
