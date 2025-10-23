'use client';

import { useState, useEffect } from 'react';
import { getLearningProgress, LearningProgress, explainRecommendation } from '@/lib/intelligentNewsRecommendation';
import type { UserProfile } from '@/lib/types';

interface AILearningDashboardProps {
  userProfile: UserProfile;
}

export default function AILearningDashboard({ userProfile }: AILearningDashboardProps) {
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    setProgress(getLearningProgress(userProfile));
  }, [userProfile]);

  if (!progress) return null;

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'exploring':
        return {
          icon: '🔍',
          color: 'blue',
          message: 'Exploring your preferences...',
          description: 'The AI is testing different types of content to learn what you like.',
        };
      case 'learning':
        return {
          icon: '📚',
          color: 'yellow',
          message: 'Learning your preferences...',
          description: 'The AI is starting to understand your preferences and will improve recommendations.',
        };
      case 'confident':
        return {
          icon: '🎯',
          color: 'green',
          message: 'Recommendations optimized!',
          description: 'The AI knows your preferences well and is showing you personalized content.',
        };
      default:
        return {
          icon: '🤖',
          color: 'gray',
          message: 'AI Ready',
          description: 'Start reading to train your AI!',
        };
    }
  };

  const statusInfo = getStatusInfo(progress.learningStatus);

  return (
    <div className="bg-white border-2 border-purple-300 rounded-lg p-6 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{statusInfo.icon}</span>
          <div>
            <h3 className="text-xl font-bold text-gray-900">AI Learning Progress</h3>
            <p className="text-sm text-gray-600">{statusInfo.message}</p>
          </div>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-sm text-purple-600 hover:text-purple-800 underline"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      {/* Confidence Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium">AI Confidence Level</span>
          <span className="font-bold text-purple-700">{progress.confidenceLevel}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div
            className={`h-4 rounded-full transition-all duration-500 ${
              progress.confidenceLevel < 30
                ? 'bg-blue-500'
                : progress.confidenceLevel < 70
                ? 'bg-yellow-500'
                : 'bg-green-500'
            }`}
            style={{ width: `${progress.confidenceLevel}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">{statusInfo.description}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-purple-50 p-3 rounded text-center">
          <div className="text-2xl font-bold text-purple-700">{progress.totalArticlesRead}</div>
          <div className="text-xs text-gray-600">Articles Read</div>
        </div>
        <div className="bg-blue-50 p-3 rounded text-center">
          <div className="text-2xl font-bold text-blue-700">{progress.topPreferences.length}</div>
          <div className="text-xs text-gray-600">Preferences Found</div>
        </div>
        <div className="bg-green-50 p-3 rounded text-center">
          <div className="text-2xl font-bold text-green-700">
            {progress.learningStatus === 'confident' ? '100' : progress.confidenceLevel}%
          </div>
          <div className="text-xs text-gray-600">Accuracy</div>
        </div>
      </div>

      {/* Top Preferences */}
      {progress.topPreferences.length > 0 && (
        <div className="mb-4">
          <h4 className="font-semibold text-gray-900 mb-2">What the AI Learned About You:</h4>
          <div className="space-y-2">
            {progress.topPreferences.map((pref, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {pref.feature === 'topic' ? '📰' : pref.feature === 'length' ? '📏' : '✨'}
                  </span>
                  <span className="text-sm font-medium capitalize">
                    {pref.feature === 'topic' ? 'You like' : 'You prefer'} <strong>{pref.value}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${pref.confidence}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-purple-700 w-10">
                    {pref.confidence}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* How It Works (Details) */}
      {showDetails && (
        <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <h4 className="font-semibold text-purple-900 mb-2">🧠 How the AI Gets Smarter:</h4>
          <ol className="text-sm text-gray-700 space-y-2 list-decimal list-inside">
            <li>
              <strong>Exploration Phase (0-10 articles):</strong> The AI shows you diverse content to learn your tastes
            </li>
            <li>
              <strong>Learning Phase (10-30 articles):</strong> The AI starts recognizing patterns in what you read, finish, and like
            </li>
            <li>
              <strong>Optimization Phase (30+ articles):</strong> The AI confidently predicts what you'll enjoy and personalizes your feed
            </li>
            <li>
              <strong>Continuous Learning:</strong> The AI keeps adapting as your interests change over time
            </li>
          </ol>

          <div className="mt-3 p-3 bg-white rounded border border-purple-300">
            <p className="text-xs text-gray-600">
              <strong>Algorithm:</strong> Thompson Sampling (Multi-Armed Bandit) + Bayesian Inference
            </p>
            <p className="text-xs text-gray-600 mt-1">
              <strong>Tracks:</strong> Topics, Article Length, Tone, Style, Time Spent, Completion Rate
            </p>
          </div>
        </div>
      )}

      {/* Next Steps */}
      {progress.totalArticlesRead < 10 && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
          <p className="text-sm text-blue-900">
            <strong>💡 Tip:</strong> Read {10 - progress.totalArticlesRead} more articles to help the AI understand your preferences!
          </p>
        </div>
      )}
    </div>
  );
}
