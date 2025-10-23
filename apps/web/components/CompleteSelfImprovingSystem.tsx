'use client';

import React, { useState, useEffect } from 'react';
import SelfImprovingFlashcards from './SelfImprovingFlashcards';
import { trackLearningProgress, getVocabularyExpansionRecommendations } from '@/lib/enhancedFlashcardSystem';
import { getMasteredWords, getKnownWords } from '@/lib/wordFilteringSystem';
import { getDifficultWordsSorted } from '@/lib/wordDifficultyTracker';
import type { UserProfile, LearningPreferences } from '@/lib/types';

interface CompleteSelfImprovingSystemProps {
  userProfile: UserProfile;
  preferences: LearningPreferences;
}

export default function CompleteSelfImprovingSystem({
  userProfile,
  preferences
}: CompleteSelfImprovingSystemProps) {
  const [learningProgress, setLearningProgress] = useState<any>(null);
  const [expansionRecommendations, setExpansionRecommendations] = useState<any>(null);
  const [systemStats, setSystemStats] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'flashcards' | 'progress' | 'recommendations'>('overview');

  // Load system data on mount
  useEffect(() => {
    const loadSystemData = async () => {
      try {
        // Get learning progress
        const progress = trackLearningProgress();
        setLearningProgress(progress);

        // Get expansion recommendations
        const recommendations = getVocabularyExpansionRecommendations(userProfile, preferences);
        setExpansionRecommendations(recommendations);

        // Get system statistics
        const masteredWords = getMasteredWords();
        const knownWords = getKnownWords();
        const currentLearning = getDifficultWordsSorted(false);
        
        setSystemStats({
          permanentlyMastered: masteredWords.length,
          knownWords: knownWords.length,
          currentLearning: currentLearning.length,
          totalVocabulary: masteredWords.length + knownWords.length + currentLearning.length,
          masteryRate: masteredWords.length / Math.max(masteredWords.length + knownWords.length + currentLearning.length, 1),
        });
      } catch (error) {
        console.error('Error loading system data:', error);
      }
    };

    loadSystemData();
  }, [userProfile, preferences]);

  const handleProgressUpdate = (progress: any) => {
    setLearningProgress(progress);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🚀 Self-Improving Vocabulary System
        </h1>
        <p className="text-xl text-gray-600 mb-6">
          Never see the same word twice. Continuously expand your vocabulary with fresh, relevant content.
        </p>
        
        {/* Key Features */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🚫</div>
            <div className="font-semibold text-blue-800">Zero Repetition</div>
            <div className="text-sm text-blue-600">Never see known words again</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">📈</div>
            <div className="font-semibold text-green-800">Continuous Expansion</div>
            <div className="text-sm text-green-600">Always fresh vocabulary</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🎯</div>
            <div className="font-semibold text-purple-800">Real Articles</div>
            <div className="text-sm text-purple-600">Authentic Spanish content</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🧠</div>
            <div className="font-semibold text-orange-800">AI-Powered</div>
            <div className="text-sm text-orange-600">Intelligent learning</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-8">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { id: 'overview', label: '📊 Overview', icon: '📊' },
            { id: 'flashcards', label: '🎯 Flashcards', icon: '🎯' },
            { id: 'progress', label: '📈 Progress', icon: '📈' },
            { id: 'recommendations', label: '💡 Recommendations', icon: '💡' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* System Statistics */}
          {systemStats && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">System Statistics</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-blue-600">{systemStats.permanentlyMastered}</div>
                  <div className="text-sm text-gray-600">Permanently Mastered</div>
                  <div className="text-xs text-gray-500">Never shown again</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-green-600">{systemStats.knownWords}</div>
                  <div className="text-sm text-gray-600">Known Words</div>
                  <div className="text-xs text-gray-500">Lower priority</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-purple-600">{systemStats.currentLearning}</div>
                  <div className="text-sm text-gray-600">Currently Learning</div>
                  <div className="text-xs text-gray-500">Active practice</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-orange-600">{systemStats.totalVocabulary}</div>
                  <div className="text-sm text-gray-600">Total Vocabulary</div>
                  <div className="text-xs text-gray-500">Complete knowledge</div>
                </div>
              </div>
            </div>
          )}

          {/* Learning Progress */}
          {learningProgress && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Learning Progress</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-blue-600">{learningProgress.totalWordsLearned}</div>
                  <div className="text-sm text-gray-600">Words Learned</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-green-600">{learningProgress.wordsThisWeek}</div>
                  <div className="text-sm text-gray-600">This Week</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-purple-600">{Math.round(learningProgress.masteryRate * 100)}%</div>
                  <div className="text-sm text-gray-600">Mastery Rate</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg text-center">
                  <div className="text-3xl font-bold text-orange-600">{learningProgress.vocabularySize}</div>
                  <div className="text-sm text-gray-600">Vocabulary Size</div>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Next Milestone</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-xl font-bold text-gray-900">{learningProgress.nextMilestone}</div>
                  <div className="text-sm text-gray-600 mt-1">Keep learning to reach your next goal!</div>
                </div>
              </div>

              {learningProgress.recommendedActions.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Recommended Actions</h3>
                  <div className="space-y-2">
                    {learningProgress.recommendedActions.map((action: string, index: number) => (
                      <div key={index} className="bg-yellow-50 p-3 rounded-lg text-sm text-yellow-800">
                        💡 {action}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* How It Works */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">🚫 Zero Repetition</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Words you master are permanently excluded</li>
                  <li>• Never see the same word twice</li>
                  <li>• System tracks all known vocabulary</li>
                  <li>• Continuous expansion with fresh content</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">📚 Real Articles</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• 40+ curated Spanish articles</li>
                  <li>• Authentic vocabulary from real sources</li>
                  <li>• Thompson Sampling for optimal selection</li>
                  <li>• Curriculum Learning for difficulty</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">🧠 AI-Powered</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Intelligent content generation</li>
                  <li>• Adaptive difficulty progression</li>
                  <li>• Context-aware learning</li>
                  <li>• Personalized recommendations</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">📈 Continuous Growth</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Vocabulary expands indefinitely</li>
                  <li>• Always new, relevant content</li>
                  <li>• Tracks learning progress</li>
                  <li>• Suggests expansion areas</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'flashcards' && (
        <SelfImprovingFlashcards
          userProfile={userProfile}
          preferences={preferences}
          onProgressUpdate={handleProgressUpdate}
        />
      )}

      {activeTab === 'progress' && learningProgress && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Detailed Progress</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Learning Statistics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Words Learned:</span>
                    <span className="font-semibold">{learningProgress.totalWordsLearned}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Words This Week:</span>
                    <span className="font-semibold">{learningProgress.wordsThisWeek}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mastery Rate:</span>
                    <span className="font-semibold">{Math.round(learningProgress.masteryRate * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Vocabulary Size:</span>
                    <span className="font-semibold">{learningProgress.vocabularySize}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Growth Rate:</span>
                    <span className="font-semibold">{Math.round(learningProgress.growthRate * 100)}%</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Next Milestone</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-xl font-bold text-gray-900">{learningProgress.nextMilestone}</div>
                  <div className="text-sm text-gray-600 mt-1">Your next learning goal</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && expansionRecommendations && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Vocabulary Expansion</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Recommended Topics</h3>
                <div className="space-y-2">
                  {expansionRecommendations.recommendedTopics.map((topic: string, index: number) => (
                    <div key={index} className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
                      🎯 {topic}
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Expansion Strategy</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-700 mb-2">
                    <strong>Strategy:</strong> {expansionRecommendations.expansionStrategy}
                  </div>
                  <div className="text-sm text-gray-700 mb-2">
                    <strong>Difficulty:</strong> {expansionRecommendations.difficultyProgression}/5
                  </div>
                  <div className="text-sm text-gray-700 mb-2">
                    <strong>New Words:</strong> {expansionRecommendations.estimatedNewWords}
                  </div>
                  <div className="text-sm text-gray-700">
                    <strong>Confidence:</strong> {Math.round(expansionRecommendations.confidence * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
