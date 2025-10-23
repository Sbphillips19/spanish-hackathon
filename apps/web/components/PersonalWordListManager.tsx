'use client';

import { useState, useEffect } from 'react';
import {
  getPersonalWordList,
  removeFromPersonalList,
  markWordAsReviewed,
} from './EnhancedWordPopup';
import { generateVocabularyExercises, VocabularyExercise } from '@/lib/intelligentExerciseGenerator';
import { getDifficultWordsSorted, type DifficultWord } from '@/lib/wordDifficultyTracker';

export default function PersonalWordListManager() {
  const [words, setWords] = useState<any[]>([]);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'alphabetical' | 'needsReview'>('date');

  useEffect(() => {
    loadWords();
  }, []);

  const loadWords = () => {
    const list = getPersonalWordList();
    setWords(list);
  };

  const handleRemove = (word: string) => {
    if (confirm(`Remove "${word}" from your list?`)) {
      removeFromPersonalList(word);
      loadWords();
    }
  };

  const startFlashcards = () => {
    if (words.length === 0) {
      alert('Add some words to your list first!');
      return;
    }

    setCurrentCard(0);
    setShowAnswer(false);
    setShowFlashcards(true);
  };

  const nextCard = () => {
    if (currentCard < words.length - 1) {
      setCurrentCard(currentCard + 1);
      setShowAnswer(false);
    } else {
      // Finished all cards
      setShowFlashcards(false);
      alert('🎉 You reviewed all words!');
    }
  };

  const markKnown = () => {
    const word = words[currentCard];
    markWordAsReviewed(word.word);
    nextCard();
  };

  // Filter and sort words
  const filteredWords = words
    .filter(
      w =>
        w.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.translation.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'alphabetical':
          return a.word.localeCompare(b.word);
        case 'needsReview':
          const aDays = a.lastReviewed
            ? (Date.now() - new Date(a.lastReviewed).getTime()) / (1000 * 60 * 60 * 24)
            : 999;
          const bDays = b.lastReviewed
            ? (Date.now() - new Date(b.lastReviewed).getTime()) / (1000 * 60 * 60 * 24)
            : 999;
          return bDays - aDays;
        case 'date':
        default:
          return new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
      }
    });

  // Flashcard view
  if (showFlashcards) {
    const currentWord = words[currentCard];

    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8">
          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>
                Card {currentCard + 1} of {words.length}
              </span>
              <button
                onClick={() => setShowFlashcards(false)}
                className="text-gray-600 hover:text-gray-900"
              >
                ✕ Exit
              </button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentCard + 1) / words.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Flashcard */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-12 min-h-[300px] flex flex-col items-center justify-center mb-6 border-2 border-blue-200">
            <div className="text-center">
              {!showAnswer ? (
                <>
                  <div className="text-sm text-gray-600 mb-2">Spanish Word</div>
                  <div className="text-5xl font-bold text-gray-900 mb-4">{currentWord.word}</div>
                  <div className="text-sm text-gray-500 italic">
                    &quot;{currentWord.context}&quot;
                  </div>
                </>
              ) : (
                <>
                  <div className="text-4xl font-bold text-gray-900 mb-2">{currentWord.word}</div>
                  <div className="text-3xl text-blue-600 mb-4">{currentWord.translation}</div>
                  <div className="text-sm text-gray-600 italic">
                    &quot;{currentWord.context}&quot;
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Controls */}
          {!showAnswer ? (
            <div className="flex gap-4">
              <button
                onClick={() => setShowAnswer(true)}
                className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors text-lg"
              >
                Show Answer
              </button>
            </div>
          ) : (
            <div className="flex gap-4">
              <button
                onClick={markKnown}
                className="flex-1 px-6 py-4 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <span className="text-xl">✓</span>
                <span>I Knew It</span>
              </button>
              <button
                onClick={nextCard}
                className="flex-1 px-6 py-4 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
              >
                <span className="text-xl">→</span>
                <span>Next Card</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="bg-white border-2 border-gray-200 rounded-lg p-6 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">My Word List</h3>
          <p className="text-sm text-gray-600">{words.length} words to learn</p>
        </div>
        <button
          onClick={startFlashcards}
          disabled={words.length === 0}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            words.length > 0
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
              : 'bg-gray-300 text-gray-600 cursor-not-allowed'
          }`}
        >
          🎴 Start Flashcards
        </button>
      </div>

      {/* Controls */}
      <div className="flex gap-4 mb-6">
        {/* Search */}
        <div className="flex-grow">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search words..."
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="date">Recently Added</option>
          <option value="alphabetical">A-Z</option>
          <option value="needsReview">Needs Review</option>
        </select>
      </div>

      {/* Word List */}
      {filteredWords.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {words.length === 0 ? (
            <div>
              <div className="text-4xl mb-4">📚</div>
              <p className="text-lg">Your word list is empty</p>
              <p className="text-sm">Click on words while reading to add them here!</p>
            </div>
          ) : (
            <p>No words match your search.</p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredWords.map((word, index) => {
            const daysSinceReview = word.lastReviewed
              ? Math.floor(
                  (Date.now() - new Date(word.lastReviewed).getTime()) / (1000 * 60 * 60 * 24)
                )
              : null;

            return (
              <div
                key={index}
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="text-xl font-bold text-gray-900">{word.word}</div>
                      <div className="text-gray-400">→</div>
                      <div className="text-lg text-gray-700">{word.translation}</div>
                    </div>

                    <div className="text-sm text-gray-600 italic mb-2">
                      &quot;{word.context}&quot;
                    </div>

                    <div className="flex gap-3 text-xs text-gray-500">
                      <span>
                        Added: {new Date(word.addedDate).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span>Reviewed: {word.reviewCount} times</span>
                      {daysSinceReview !== null && (
                        <>
                          <span>•</span>
                          <span>
                            {daysSinceReview === 0
                              ? 'Today'
                              : daysSinceReview === 1
                              ? 'Yesterday'
                              : `${daysSinceReview} days ago`}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemove(word.word)}
                    className="ml-4 px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats */}
      {words.length > 0 && (
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="p-3 bg-blue-50 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-700">{words.length}</div>
            <div className="text-xs text-gray-600">Total Words</div>
          </div>
          <div className="p-3 bg-green-50 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-700">
              {words.filter(w => w.reviewCount > 0).length}
            </div>
            <div className="text-xs text-gray-600">Reviewed</div>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg text-center">
            <div className="text-2xl font-bold text-orange-700">
              {words.filter(w => !w.lastReviewed ||
                (Date.now() - new Date(w.lastReviewed).getTime()) / (1000 * 60 * 60 * 24) > 7
              ).length}
            </div>
            <div className="text-xs text-gray-600">Need Review</div>
          </div>
        </div>
      )}
    </div>
  );
}
