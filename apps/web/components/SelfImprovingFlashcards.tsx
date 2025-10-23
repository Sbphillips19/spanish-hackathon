'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  generateFreshFlashcards, 
  createPersonalizedSession, 
  trackLearningProgress,
  getVocabularyExpansionRecommendations,
  analyzeLearningPatterns,
  type EnhancedFlashcard,
  type FlashcardSession
} from '@/lib/enhancedFlashcardSystem';
import { getMasteredWords, markWordAsMastered, recordWordPracticed } from '@/lib/wordFilteringSystem';
import { recordWordInteraction } from '@/lib/wordDifficultyTracker';
import type { UserProfile, LearningPreferences } from '@/lib/types';

interface SelfImprovingFlashcardsProps {
  userProfile: UserProfile;
  preferences: LearningPreferences;
  onProgressUpdate?: (progress: any) => void;
}

export default function SelfImprovingFlashcards({
  userProfile,
  preferences,
  onProgressUpdate
}: SelfImprovingFlashcardsProps) {
  const [currentSession, setCurrentSession] = useState<FlashcardSession | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [learningProgress, setLearningProgress] = useState<any>(null);
  const [expansionRecommendations, setExpansionRecommendations] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load learning progress on component mount
  useEffect(() => {
    const progress = trackLearningProgress();
    setLearningProgress(progress);
    
    const recommendations = getVocabularyExpansionRecommendations(userProfile, preferences);
    setExpansionRecommendations(recommendations);
    
    if (onProgressUpdate) {
      onProgressUpdate(progress);
    }
  }, [userProfile, preferences, onProgressUpdate]);

  // Start a new learning session
  const startNewSession = useCallback(async (sessionType: 'quick' | 'focused' | 'comprehensive' = 'focused') => {
    setIsLoading(true);
    
    try {
      const { session, expansionStrategy, confidence } = createPersonalizedSession(
        userProfile,
        preferences,
        sessionType
      );
      
      setCurrentSession(session);
      setCurrentCardIndex(0);
      setShowAnswer(false);
      setSessionActive(true);
      setSessionComplete(false);
      
      console.log(`🎯 Started ${sessionType} session with ${session.cards.length} fresh cards`);
      console.log(`📈 Expansion strategy: ${expansionStrategy}`);
      console.log(`🎯 Confidence: ${Math.round(confidence * 100)}%`);
      
    } catch (error) {
      console.error('Error starting session:', error);
    } finally {
      setIsLoading(false);
    }
  }, [userProfile, preferences]);

  // Handle card review
  const handleCardReview = useCallback((quality: number) => {
    if (!currentSession || !currentSession.cards[currentCardIndex]) return;
    
    const currentCard = currentSession.cards[currentCardIndex];
    
    // Record word interaction
    recordWordInteraction({
      word: currentCard.spanish,
      translation: currentCard.english,
      correct: quality >= 3,
      context: currentCard.context,
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });
    
    // Record as practiced
    recordWordPracticed(currentCard.spanish);
    
    // Check for mastery
    if (quality >= 4) {
      markWordAsMastered(currentCard.spanish);
      currentSession.masteryAchieved.push(currentCard.spanish);
      currentSession.newWordsLearned.push(currentCard.spanish);
    }
    
    // Update session stats
    currentSession.completedCards.push(currentCard.id);
    currentSession.sessionStats.completed++;
    
    if (quality >= 4) {
      currentSession.sessionStats.mastered++;
    }
    
    // Move to next card
    nextCard();
  }, [currentSession, currentCardIndex]);

  // Move to next card
  const nextCard = useCallback(() => {
    if (!currentSession) return;
    
    const nextIndex = currentCardIndex + 1;
    
    if (nextIndex >= currentSession.cards.length) {
      // Session complete
      setSessionComplete(true);
      setSessionActive(false);
      currentSession.endTime = new Date();
      
      // Update learning progress
      const progress = trackLearningProgress();
      setLearningProgress(progress);
      
      console.log(`🎉 Session complete! Mastered ${currentSession.masteryAchieved.length} words`);
      console.log(`📚 New words learned: ${currentSession.newWordsLearned.length}`);
      
    } else {
      setCurrentCardIndex(nextIndex);
      setShowAnswer(false);
    }
  }, [currentSession, currentCardIndex]);

  // Get current card
  const currentCard = currentSession?.cards[currentCardIndex];
  const progress = currentSession ? ((currentCardIndex + 1) / currentSession.cards.length) * 100 : 0;

  if (!currentSession && !sessionComplete) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            🚀 Self-Improving Flashcards
          </h2>
          
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Your Learning Progress</h3>
            {learningProgress && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{learningProgress.totalWordsLearned}</div>
                  <div className="text-sm text-gray-600">Words Learned</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{learningProgress.wordsThisWeek}</div>
                  <div className="text-sm text-gray-600">This Week</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{Math.round(learningProgress.masteryRate * 100)}%</div>
                  <div className="text-sm text-gray-600">Mastery Rate</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{learningProgress.vocabularySize}</div>
                  <div className="text-sm text-gray-600">Total Vocabulary</div>
                </div>
              </div>
            )}
          </div>

          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Vocabulary Expansion</h3>
            {expansionRecommendations && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-700 mb-2">
                  <strong>Recommended Topics:</strong> {expansionRecommendations.recommendedTopics.join(', ')}
                </p>
                <p className="text-gray-700 mb-2">
                  <strong>Difficulty Level:</strong> {expansionRecommendations.difficultyProgression}/5
                </p>
                <p className="text-gray-700 mb-2">
                  <strong>Strategy:</strong> {expansionRecommendations.expansionStrategy}
                </p>
                <p className="text-gray-700">
                  <strong>Confidence:</strong> {Math.round(expansionRecommendations.confidence * 100)}%
                </p>
              </div>
            )}
          </div>

          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Start Learning Session</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => startNewSession('quick')}
                disabled={isLoading}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Loading...' : '🚀 Quick Session (10 cards)'}
              </button>
              <button
                onClick={() => startNewSession('focused')}
                disabled={isLoading}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Loading...' : '🎯 Focused Session (20 cards)'}
              </button>
              <button
                onClick={() => startNewSession('comprehensive')}
                disabled={isLoading}
                className="bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Loading...' : '📚 Comprehensive (40 cards)'}
              </button>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-800 mb-2">✨ Self-Improving Features</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• <strong>Zero Repetition:</strong> Never see the same word twice once mastered</li>
              <li>• <strong>Intelligent Expansion:</strong> Continuously adds fresh, relevant vocabulary</li>
              <li>• <strong>Context-Aware:</strong> Learns from your interests and reading patterns</li>
              <li>• <strong>Adaptive Difficulty:</strong> Automatically adjusts to your learning pace</li>
              <li>• <strong>Real-Time Generation:</strong> Creates new content based on your progress</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            🎉 Session Complete!
          </h2>
          
          {currentSession && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{currentSession.sessionStats.completed}</div>
                <div className="text-sm text-gray-600">Cards Completed</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{currentSession.sessionStats.mastered}</div>
                <div className="text-sm text-gray-600">Words Mastered</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{currentSession.sessionStats.newWords}</div>
                <div className="text-sm text-gray-600">New Words</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{Math.round(currentSession.sessionStats.averageDifficulty)}</div>
                <div className="text-sm text-gray-600">Avg Difficulty</div>
              </div>
            </div>
          )}
          
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Words Mastered This Session</h3>
            {currentSession?.masteryAchieved.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {currentSession.masteryAchieved.map((word, index) => (
                  <span key={index} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                    {word}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No words mastered this session. Keep practicing!</p>
            )}
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={() => startNewSession('focused')}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              🚀 Start New Session
            </button>
            <button
              onClick={() => setCurrentSession(null)}
              className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              📊 View Progress
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Loading...</h2>
          <p className="text-gray-600">Preparing your personalized learning session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        {/* Progress Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-bold text-gray-900">
              Card {currentCardIndex + 1} of {currentSession?.cards.length}
            </h2>
            <div className="text-sm text-gray-600">
              {Math.round(progress)}% Complete
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Flashcard */}
        <div className="mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-8 text-center min-h-[300px] flex flex-col justify-center">
            <div className="mb-4">
              <span className="text-sm text-gray-600 bg-white px-3 py-1 rounded-full">
                {currentCard.topic} • Difficulty {currentCard.difficulty}/5
              </span>
            </div>
            
            <div className="text-4xl font-bold text-gray-900 mb-4">
              {currentCard.spanish}
            </div>
            
            {showAnswer && (
              <div className="mt-6 p-4 bg-white rounded-lg shadow-sm">
                <div className="text-2xl font-semibold text-gray-800 mb-2">
                  {currentCard.english}
                </div>
                {currentCard.context && (
                  <div className="text-sm text-gray-600 italic">
                    "{currentCard.context}"
                  </div>
                )}
                {currentCard.relatedWords.length > 0 && (
                  <div className="mt-2 text-sm text-gray-500">
                    Related: {currentCard.relatedWords.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4">
          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
            >
              Show Answer
            </button>
          ) : (
            <div className="flex gap-4">
              <button
                onClick={() => handleCardReview(1)}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                ❌ Didn't Know
              </button>
              <button
                onClick={() => handleCardReview(3)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                🤔 Sort of Knew
              </button>
              <button
                onClick={() => handleCardReview(5)}
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                ✅ Knew It!
              </button>
            </div>
          )}
        </div>

        {/* Session Stats */}
        {currentSession && (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="text-lg font-bold text-blue-600">{currentSession.sessionStats.completed}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-lg font-bold text-green-600">{currentSession.sessionStats.mastered}</div>
              <div className="text-sm text-gray-600">Mastered</div>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="text-lg font-bold text-purple-600">{currentSession.sessionStats.newWords}</div>
              <div className="text-sm text-gray-600">New Words</div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="text-lg font-bold text-orange-600">{Math.round(currentSession.sessionStats.averageDifficulty)}</div>
              <div className="text-sm text-gray-600">Avg Difficulty</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
