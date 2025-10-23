'use client';

import { useState, useEffect } from 'react';
import { recordWordInteraction, getDifficultWordsSorted, type DifficultWord } from '@/lib/wordDifficultyTracker';
import { generateVocabularyExercises, type VocabularyExercise } from '@/lib/intelligentExerciseGenerator';

const STARRED_WORDS_KEY = 'starred_vocabulary_words';
const MASTERED_WORDS_KEY = 'mastered_words';

interface StarredWord {
  word: string;
  translation: string;
  starredDate: Date;
  importance: 'high' | 'medium' | 'low';
}

export default function VocabBoost() {
  const [exercises, setExercises] = useState<VocabularyExercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isStarred, setIsStarred] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);

  useEffect(() => {
    startNewSession();
  }, []);

  useEffect(() => {
    if (exercises.length > 0 && currentIndex < exercises.length) {
      checkIfStarred(exercises[currentIndex].word);
    }
  }, [currentIndex, exercises]);

  const startNewSession = async () => {
    setLoading(true);
    setSessionComplete(false);
    setScore({ correct: 0, total: 0 });
    setCurrentIndex(0);

    try {
      // Get difficult words, excluding mastered ones
      const difficultWords = getDifficultWordsSorted(false);
      const masteredWords = getMasteredWords();

      // Filter out words user already knows
      const wordsToStudy = difficultWords.filter(
        w => !masteredWords.includes(w.word.toLowerCase())
      );

      if (wordsToStudy.length === 0) {
        alert("🎉 Awesome! You've mastered all your vocabulary words! Add more by reading articles.");
        setLoading(false);
        return;
      }

      // Generate exercises (this will use the exercise generator)
      const userProfile = {
        id: 'user',
        currentLevel: 3,
        preferences: {},
        difficultWords: [],
      };

      const generatedExercises = await generateVocabularyExercises(
        wordsToStudy,
        userProfile,
        Math.min(10, wordsToStudy.length)
      );

      setExercises(generatedExercises);
    } catch (error) {
      console.error('Error starting vocab boost:', error);
      alert('Failed to load exercises. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkIfStarred = (word: string) => {
    const starred = getStarredWords();
    setIsStarred(starred.some(w => w.word.toLowerCase() === word.toLowerCase()));
  };

  const toggleStar = () => {
    const exercise = exercises[currentIndex];
    if (!exercise) return;

    if (isStarred) {
      removeStarredWord(exercise.word);
      setIsStarred(false);
    } else {
      addStarredWord({
        word: exercise.word,
        translation: exercise.translation,
        starredDate: new Date(),
        importance: 'high',
      });
      setIsStarred(true);
    }
  };

  const handleKnowIt = () => {
    const exercise = exercises[currentIndex];

    // Record as correct
    recordWordInteraction({
      word: exercise.word,
      translation: exercise.translation,
      correct: true,
      context: exercise.context || exercise.question,
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });

    setScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }));

    // Move to next
    nextExercise();
  };

  const handleDontKnow = () => {
    const exercise = exercises[currentIndex];

    // Record as incorrect
    recordWordInteraction({
      word: exercise.word,
      translation: exercise.translation,
      correct: false,
      context: exercise.context || exercise.question,
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });

    setScore(prev => ({ ...prev, total: prev.total + 1 }));

    // Show answer
    setShowAnswer(true);
  };

  const handleMastered = () => {
    const exercise = exercises[currentIndex];

    // Mark as mastered (won't appear again)
    addMasteredWord(exercise.word);

    // Record as correct
    recordWordInteraction({
      word: exercise.word,
      translation: exercise.translation,
      correct: true,
      context: exercise.context || exercise.question,
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });

    setScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }));

    // Show success message
    showMasteredMessage(exercise.word);

    // Move to next
    nextExercise();
  };

  const showMasteredMessage = (word: string) => {
    // You can add a toast notification here
    console.log(`✅ "${word}" marked as mastered!`);
  };

  const nextExercise = () => {
    setShowAnswer(false);

    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Session complete
      setSessionComplete(true);
    }
  };

  const getSuccessRate = (): number => {
    if (score.total === 0) return 0;
    return Math.round((score.correct / score.total) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading vocabulary boost...</p>
        </div>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-8 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Session Complete!</h2>

        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-green-600">{score.correct}</div>
            <div className="text-sm text-gray-600">Correct</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-gray-600">{score.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-blue-600">{getSuccessRate()}%</div>
            <div className="text-sm text-gray-600">Success</div>
          </div>
        </div>

        <p className="text-gray-700 mb-6">
          {getSuccessRate() >= 80
            ? '🌟 Excellent work! You're mastering these words!'
            : getSuccessRate() >= 60
            ? '💪 Good progress! Keep practicing!'
            : '📚 Keep going! Practice makes perfect!'}
        </p>

        <button
          onClick={startNewSession}
          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-colors"
        >
          Start New Session
        </button>
      </div>
    );
  }

  if (exercises.length === 0) {
    return (
      <div className="text-center p-12">
        <div className="text-4xl mb-4">📚</div>
        <p className="text-gray-600 mb-4">No vocabulary words to practice yet!</p>
        <p className="text-sm text-gray-500">
          Start reading articles and clicking on words you don't know.
        </p>
      </div>
    );
  }

  const currentExercise = exercises[currentIndex];

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header with Progress */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Vocab Boost 🚀</h2>
            <p className="text-sm opacity-90">
              Question {currentIndex + 1} of {exercises.length}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{getSuccessRate()}%</div>
            <div className="text-xs opacity-90">Success Rate</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white bg-opacity-30 rounded-full h-2">
          <div
            className="bg-white h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Exercise Card */}
      <div className="p-8">
        {/* Star Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={toggleStar}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isStarred
                ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-400'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {isStarred ? '⭐ Starred' : '☆ Star Word'}
          </button>
        </div>

        {/* Question */}
        <div className="mb-6">
          <div className="text-sm text-gray-500 mb-2">Question</div>
          <div className="text-xl text-gray-900">{currentExercise.question}</div>
        </div>

        {/* Options (if multiple choice) */}
        {currentExercise.options && !showAnswer && (
          <div className="space-y-3 mb-6">
            {currentExercise.options.map((option, index) => (
              <button
                key={index}
                onClick={() => {
                  if (option === currentExercise.correctAnswer) {
                    handleKnowIt();
                  } else {
                    handleDontKnow();
                  }
                }}
                className="w-full p-4 text-left border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors"
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {/* Answer (when shown) */}
        {showAnswer && (
          <div className="mb-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Correct Answer:</div>
            <div className="text-xl font-semibold text-blue-900 mb-3">
              {currentExercise.correctAnswer}
            </div>
            {currentExercise.explanation && (
              <div className="text-sm text-gray-700">
                <strong>Explanation:</strong> {currentExercise.explanation}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {!showAnswer ? (
          <div className="flex gap-3">
            <button
              onClick={handleKnowIt}
              className="flex-1 px-6 py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-xl">✓</span>
              <span>I Know This</span>
            </button>
            <button
              onClick={handleDontKnow}
              className="flex-1 px-6 py-4 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-xl">?</span>
              <span>Don't Know</span>
            </button>
          </div>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={handleMastered}
              className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-xl">🎯</span>
              <span>I've Mastered This</span>
            </button>
            <button
              onClick={nextExercise}
              className="flex-1 px-6 py-4 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-xl">→</span>
              <span>Next Question</span>
            </button>
          </div>
        )}

        {/* Score Display */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex justify-between text-sm text-gray-600">
            <span>
              Correct: <strong className="text-green-600">{score.correct}</strong>
            </span>
            <span>
              Total: <strong className="text-gray-900">{score.total}</strong>
            </span>
            <span>
              Remaining: <strong className="text-blue-600">{exercises.length - currentIndex - 1}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// STORAGE FUNCTIONS
// ============================================================================

function getStarredWords(): StarredWord[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(STARRED_WORDS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored).map((w: any) => ({
        ...w,
        starredDate: new Date(w.starredDate),
      }));
    } catch (error) {
      return [];
    }
  }
  return [];
}

function addStarredWord(word: StarredWord): void {
  if (typeof window === 'undefined') return;

  const starred = getStarredWords();

  // Check if already starred
  if (starred.some(w => w.word.toLowerCase() === word.word.toLowerCase())) {
    return;
  }

  starred.push(word);
  localStorage.setItem(STARRED_WORDS_KEY, JSON.stringify(starred));
}

function removeStarredWord(word: string): void {
  if (typeof window === 'undefined') return;

  let starred = getStarredWords();
  starred = starred.filter(w => w.word.toLowerCase() !== word.toLowerCase());
  localStorage.setItem(STARRED_WORDS_KEY, JSON.stringify(starred));
}

function getMasteredWords(): string[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(MASTERED_WORDS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (error) {
      return [];
    }
  }
  return [];
}

function addMasteredWord(word: string): void {
  if (typeof window === 'undefined') return;

  const mastered = getMasteredWords();

  if (!mastered.includes(word.toLowerCase())) {
    mastered.push(word.toLowerCase());
    localStorage.setItem(MASTERED_WORDS_KEY, JSON.stringify(mastered));
  }
}
