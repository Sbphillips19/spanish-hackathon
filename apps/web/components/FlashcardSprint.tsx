'use client';

import { useState, useEffect } from 'react';
import { recordWordInteraction, getDifficultWordsSorted, type DifficultWord } from '@/lib/wordDifficultyTracker';
import { getPersonalWordList, markWordAsReviewed } from './EnhancedWordPopup';

const MASTERED_WORDS_KEY = 'mastered_words';
const SPRINT_HISTORY_KEY = 'flashcard_sprint_history';

interface SprintSession {
  date: Date;
  wordsReviewed: number;
  correctCount: number;
  timeSpentSeconds: number;
  wordsMastered: string[];
}

export default function FlashcardSprint() {
  const [words, setWords] = useState<DifficultWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    mastered: 0,
  });
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [sessionComplete, setSessionComplete] = useState(false);

  useEffect(() => {
    loadWords();
  }, []);

  const loadWords = () => {
    // Get difficult words from tracker
    const difficultWords = getDifficultWordsSorted(false);

    // Get personal word list
    const personalWords = getPersonalWordList();

    // Get mastered words to exclude
    const masteredWords = getMasteredWords();

    // Combine and deduplicate
    const allWords = [...difficultWords];

    // Add personal words that aren't already in difficult words
    personalWords.forEach(pw => {
      if (!allWords.some(w => w.word.toLowerCase() === pw.word.toLowerCase())) {
        allWords.push({
          word: pw.word,
          translation: pw.translation,
          timesEncountered: 1,
          timesCorrect: 0,
          timesIncorrect: 1,
          lastEncountered: new Date(pw.addedDate),
          firstEncountered: new Date(pw.addedDate),
          context: [pw.context],
          mastered: false,
          difficultyScore: 50,
        });
      }
    });

    // Filter out mastered words
    const wordsToStudy = allWords.filter(
      w => !masteredWords.includes(w.word.toLowerCase()) && !w.mastered
    );

    // Shuffle for variety
    const shuffled = shuffleArray(wordsToStudy);

    setWords(shuffled);
  };

  const startSprint = () => {
    if (words.length === 0) {
      alert('No words to practice! Add words by reading articles and clicking on difficult words.');
      return;
    }

    setSessionActive(true);
    setSessionComplete(false);
    setCurrentIndex(0);
    setShowAnswer(false);
    setSessionStats({ correct: 0, incorrect: 0, mastered: 0 });
    setStartTime(new Date());
  };

  const handleKnowIt = () => {
    const word = words[currentIndex];

    // Record as correct
    recordWordInteraction({
      word: word.word,
      translation: word.translation,
      correct: true,
      context: word.context[0] || '',
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });

    // Mark as reviewed in personal list
    markWordAsReviewed(word.word);

    setSessionStats(prev => ({ ...prev, correct: prev.correct + 1 }));
    nextCard();
  };

  const handleDontKnow = () => {
    const word = words[currentIndex];

    // Record as incorrect
    recordWordInteraction({
      word: word.word,
      translation: word.translation,
      correct: false,
      context: word.context[0] || '',
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });

    setSessionStats(prev => ({ ...prev, incorrect: prev.incorrect + 1 }));
    setShowAnswer(true);
  };

  const handleMastered = () => {
    const word = words[currentIndex];

    // Add to mastered list (won't show again)
    addMasteredWord(word.word);

    // Record as correct with high confidence
    recordWordInteraction({
      word: word.word,
      translation: word.translation,
      correct: true,
      context: word.context[0] || '',
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });

    setSessionStats(prev => ({
      ...prev,
      correct: prev.correct + 1,
      mastered: prev.mastered + 1,
    }));

    nextCard();
  };

  const nextCard = () => {
    setShowAnswer(false);

    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Session complete
      finishSession();
    }
  };

  const finishSession = () => {
    const endTime = new Date();
    const timeSpent = startTime ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000) : 0;

    // Save session history
    saveSessionHistory({
      date: endTime,
      wordsReviewed: sessionStats.correct + sessionStats.incorrect,
      correctCount: sessionStats.correct,
      timeSpentSeconds: timeSpent,
      wordsMastered: words.slice(0, currentIndex + 1)
        .filter((_, i) => i < sessionStats.mastered)
        .map(w => w.word),
    });

    setSessionComplete(true);
    setSessionActive(false);
  };

  const quitSession = () => {
    if (confirm('Are you sure you want to quit? Your progress will be saved.')) {
      finishSession();
    }
  };

  const getSuccessRate = (): number => {
    const total = sessionStats.correct + sessionStats.incorrect;
    if (total === 0) return 0;
    return Math.round((sessionStats.correct / total) * 100);
  };

  // Waiting to start
  if (!sessionActive && !sessionComplete) {
    return (
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-8">
        <div className="text-center">
          <div className="text-6xl mb-4">⚡</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Flashcard Sprint</h2>
          <p className="text-gray-600 mb-2">
            Rapid-fire flashcard practice to boost your vocabulary
          </p>
          <p className="text-sm text-gray-500 mb-6">
            {words.length} words ready to practice
          </p>

          {words.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                📚 No words to practice yet! Start reading articles and clicking on words you don't know.
              </p>
            </div>
          ) : (
            <button
              onClick={startSprint}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold text-lg hover:from-purple-700 hover:to-pink-700 transition-colors shadow-lg"
            >
              Start Sprint →
            </button>
          )}

          {/* Recent History */}
          <SprintHistory />
        </div>
      </div>
    );
  }

  // Session complete
  if (sessionComplete) {
    const timeSpent = startTime ? Math.floor((Date.now() - startTime.getTime()) / 1000) : 0;

    return (
      <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-8 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Sprint Complete!</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-green-600">{sessionStats.correct}</div>
            <div className="text-sm text-gray-600">Knew</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-orange-600">{sessionStats.incorrect}</div>
            <div className="text-sm text-gray-600">Didn't Know</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-blue-600">{getSuccessRate()}%</div>
            <div className="text-sm text-gray-600">Success</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-3xl font-bold text-purple-600">{sessionStats.mastered}</div>
            <div className="text-sm text-gray-600">Mastered</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow inline-block mb-6">
          <div className="text-2xl font-bold text-gray-700">{formatTime(timeSpent)}</div>
          <div className="text-sm text-gray-600">Time Spent</div>
        </div>

        <p className="text-gray-700 mb-6">
          {getSuccessRate() >= 90
            ? '🌟 Outstanding! You really know these words!'
            : getSuccessRate() >= 70
            ? '💪 Great job! Keep up the momentum!'
            : getSuccessRate() >= 50
            ? '📚 Good progress! More practice will help!'
            : '💡 Keep practicing! You'll get there!'}
        </p>

        {sessionStats.mastered > 0 && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
            <p className="text-purple-800 font-medium">
              ✨ {sessionStats.mastered} word{sessionStats.mastered > 1 ? 's' : ''} marked as mastered and won't appear again!
            </p>
          </div>
        )}

        <button
          onClick={startSprint}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-colors"
        >
          Start Another Sprint
        </button>
      </div>
    );
  }

  // Active session
  const currentWord = words[currentIndex];

  return (
    <div className="bg-white rounded-xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">⚡ Flashcard Sprint</h2>
            <p className="text-sm opacity-90">
              Card {currentIndex + 1} of {words.length}
            </p>
          </div>
          <div className="text-right">
            <button
              onClick={quitSession}
              className="px-4 py-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors text-sm"
            >
              Quit Sprint
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white bg-opacity-30 rounded-full h-2 mb-2">
          <div
            className="bg-white h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
          />
        </div>

        {/* Stats Row */}
        <div className="flex justify-between text-sm opacity-90">
          <span>✓ {sessionStats.correct}</span>
          <span>✗ {sessionStats.incorrect}</span>
          <span>🎯 {sessionStats.mastered} mastered</span>
          <span>{getSuccessRate()}%</span>
        </div>
      </div>

      {/* Flashcard */}
      <div className="p-8">
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-12 min-h-[300px] flex flex-col items-center justify-center mb-6 border-2 border-gray-200">
          {!showAnswer ? (
            <div className="text-center">
              <div className="text-sm text-gray-500 mb-3">Spanish Word</div>
              <div className="text-5xl font-bold text-gray-900 mb-4">{currentWord.word}</div>
              {currentWord.context && currentWord.context.length > 0 && (
                <div className="text-sm text-gray-600 italic max-w-md">
                  "{currentWord.context[0]}"
                </div>
              )}
            </div>
          ) : (
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 mb-2">{currentWord.word}</div>
              <div className="text-2xl text-blue-600 mb-4">{currentWord.translation}</div>
              {currentWord.context && currentWord.context.length > 0 && (
                <div className="text-sm text-gray-600 italic max-w-md">
                  "{currentWord.context[0]}"
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {!showAnswer ? (
          <div className="flex gap-3">
            <button
              onClick={handleKnowIt}
              className="flex-1 px-6 py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-xl">✓</span>
              <span>I Know It</span>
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
          <div className="space-y-3">
            <div className="flex gap-3">
              <button
                onClick={handleMastered}
                className="flex-1 px-6 py-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
              >
                <span className="text-xl">🎯</span>
                <span>I've Mastered This</span>
              </button>
              <button
                onClick={nextCard}
                className="flex-1 px-6 py-4 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
              >
                <span className="text-xl">→</span>
                <span>Next Card</span>
              </button>
            </div>
            <p className="text-xs text-center text-gray-500">
              Mastering removes this word from future sprints
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SPRINT HISTORY COMPONENT
// ============================================================================

function SprintHistory() {
  const [history, setHistory] = useState<SprintSession[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem(SPRINT_HISTORY_KEY);
    if (stored) {
      try {
        const sessions = JSON.parse(stored).map((s: any) => ({
          ...s,
          date: new Date(s.date),
        }));
        setHistory(sessions.slice(-5)); // Last 5 sessions
      } catch (error) {
        console.error('Error loading sprint history:', error);
      }
    }
  };

  if (history.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Sprints</h3>
      <div className="space-y-2">
        {history.reverse().map((session, index) => {
          const successRate = Math.round((session.correctCount / session.wordsReviewed) * 100);

          return (
            <div
              key={index}
              className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-3">
                <div className="text-gray-500">
                  {new Date(session.date).toLocaleDateString()}
                </div>
                <div className="text-gray-700">
                  {session.wordsReviewed} words • {successRate}% success
                </div>
                {session.wordsMastered.length > 0 && (
                  <div className="text-purple-600 font-medium">
                    +{session.wordsMastered.length} mastered
                  </div>
                )}
              </div>
              <div className="text-gray-500">{formatTime(session.timeSpentSeconds)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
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

function saveSessionHistory(session: SprintSession): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(SPRINT_HISTORY_KEY);
  let history: SprintSession[] = [];

  if (stored) {
    try {
      history = JSON.parse(stored);
    } catch (error) {
      console.error('Error loading history:', error);
    }
  }

  history.push(session);

  // Keep last 20 sessions
  if (history.length > 20) {
    history = history.slice(-20);
  }

  localStorage.setItem(SPRINT_HISTORY_KEY, JSON.stringify(history));
}
