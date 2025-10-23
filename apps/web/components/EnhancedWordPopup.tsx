'use client';

import { useState, useEffect } from 'react';
import { recordWordInteraction } from '@/lib/wordDifficultyTracker';

const PERSONAL_WORD_LIST_KEY = 'personal_word_list';

export interface WordInfo {
  word: string;
  translation: string;
  partOfSpeech?: string;
  context: string;
  examples?: string[];
}

interface PersonalWord {
  word: string;
  translation: string;
  addedDate: Date;
  reviewCount: number;
  lastReviewed?: Date;
  context: string;
}

interface EnhancedWordPopupProps {
  wordInfo: WordInfo | null;
  onClose: () => void;
  position?: { x: number; y: number };
}

export default function EnhancedWordPopup({
  wordInfo,
  onClose,
  position,
}: EnhancedWordPopupProps) {
  const [isInList, setIsInList] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  useEffect(() => {
    if (wordInfo) {
      checkIfInList(wordInfo.word);
    }
  }, [wordInfo]);

  if (!wordInfo) return null;

  const checkIfInList = (word: string) => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem(PERSONAL_WORD_LIST_KEY);
    if (stored) {
      try {
        const list: PersonalWord[] = JSON.parse(stored);
        setIsInList(list.some(w => w.word.toLowerCase() === word.toLowerCase()));
      } catch (error) {
        console.error('Error checking word list:', error);
      }
    }
  };

  const addToPersonalList = () => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem(PERSONAL_WORD_LIST_KEY);
    let list: PersonalWord[] = [];

    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (error) {
        console.error('Error loading word list:', error);
      }
    }

    // Check if already in list
    if (list.some(w => w.word.toLowerCase() === wordInfo.word.toLowerCase())) {
      showMessage('Already in your list!');
      return;
    }

    // Add word
    const newWord: PersonalWord = {
      word: wordInfo.word,
      translation: wordInfo.translation,
      addedDate: new Date(),
      reviewCount: 0,
      context: wordInfo.context,
    };

    list.push(newWord);
    localStorage.setItem(PERSONAL_WORD_LIST_KEY, JSON.stringify(list));

    setIsInList(true);
    showMessage('✓ Added to your list!');

    // Track as a word the user doesn't know
    recordWordInteraction({
      word: wordInfo.word,
      translation: wordInfo.translation,
      correct: false,  // They looked it up, so they didn't know it
      context: wordInfo.context,
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });
  };

  const markAsKnown = () => {
    // Record that user knows this word
    recordWordInteraction({
      word: wordInfo.word,
      translation: wordInfo.translation,
      correct: true,  // They knew it
      context: wordInfo.context,
      timestamp: new Date(),
      timeSpentSeconds: 0,
    });

    showMessage('✓ Marked as known!');

    // Close popup after brief delay
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  const showMessage = (message: string) => {
    setFeedbackMessage(message);
    setShowFeedback(true);

    setTimeout(() => {
      setShowFeedback(false);
    }, 2000);
  };

  // Calculate position (center on screen or near clicked word)
  const popupStyle: React.CSSProperties = position
    ? {
        position: 'fixed',
        top: Math.min(position.y + 20, window.innerHeight - 300),
        left: Math.min(position.x, window.innerWidth - 350),
        zIndex: 9999,
      }
    : {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9999,
      };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-30 z-[9998]"
        onClick={onClose}
      />

      {/* Popup */}
      <div
        className="bg-white rounded-xl shadow-2xl border-2 border-blue-400 w-[340px] overflow-hidden"
        style={popupStyle}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex-grow">
              <div className="text-2xl font-bold">{wordInfo.word}</div>
              {wordInfo.partOfSpeech && (
                <div className="text-xs opacity-90 italic">{wordInfo.partOfSpeech}</div>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Translation */}
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-1">Translation</div>
            <div className="text-xl font-semibold text-gray-900">{wordInfo.translation}</div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={markAsKnown}
              className="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
            >
              <span className="text-lg">✓</span>
              <span>I know this</span>
            </button>

            {!isInList ? (
              <button
                onClick={addToPersonalList}
                className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
              >
                <span className="text-lg">+</span>
                <span>Add to list</span>
              </button>
            ) : (
              <button
                disabled
                className="flex-1 px-4 py-3 bg-gray-300 text-gray-600 rounded-lg font-medium cursor-not-allowed flex items-center justify-center gap-2"
              >
                <span className="text-lg">✓</span>
                <span>In your list</span>
              </button>
            )}
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-xs text-gray-700">
              <div className="flex items-start gap-2">
                <span className="text-base">💡</span>
                <div>
                  <strong>Clicking words helps me understand which vocabulary you need.</strong>{' '}
                  Words you look up will be reviewed later in flashcards.
                </div>
              </div>
            </div>
          </div>

          {/* Examples (if available) */}
          {wordInfo.examples && wordInfo.examples.length > 0 && (
            <div className="mt-4">
              <div className="text-sm font-semibold text-gray-700 mb-2">Examples:</div>
              <div className="space-y-2">
                {wordInfo.examples.map((example, index) => (
                  <div key={index} className="text-sm text-gray-600 italic pl-3 border-l-2 border-gray-300">
                    {example}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Feedback Message */}
        {showFeedback && (
          <div className="absolute top-2 right-2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium animate-fade-in">
            {feedbackMessage}
          </div>
        )}
      </div>
    </>
  );
}

/**
 * Get personal word list
 */
export function getPersonalWordList(): PersonalWord[] {
  if (typeof window === 'undefined') return [];

  const stored = localStorage.getItem(PERSONAL_WORD_LIST_KEY);
  if (stored) {
    try {
      const list = JSON.parse(stored);
      return list.map((w: any) => ({
        ...w,
        addedDate: new Date(w.addedDate),
        lastReviewed: w.lastReviewed ? new Date(w.lastReviewed) : undefined,
      }));
    } catch (error) {
      console.error('Error loading personal word list:', error);
      return [];
    }
  }

  return [];
}

/**
 * Remove word from personal list
 */
export function removeFromPersonalList(word: string): boolean {
  if (typeof window === 'undefined') return false;

  const stored = localStorage.getItem(PERSONAL_WORD_LIST_KEY);
  if (stored) {
    try {
      let list: PersonalWord[] = JSON.parse(stored);
      const before = list.length;
      list = list.filter(w => w.word.toLowerCase() !== word.toLowerCase());
      const removed = list.length < before;

      if (removed) {
        localStorage.setItem(PERSONAL_WORD_LIST_KEY, JSON.stringify(list));
      }

      return removed;
    } catch (error) {
      console.error('Error removing from list:', error);
      return false;
    }
  }

  return false;
}

/**
 * Mark word as reviewed
 */
export function markWordAsReviewed(word: string): void {
  if (typeof window === 'undefined') return;

  const stored = localStorage.getItem(PERSONAL_WORD_LIST_KEY);
  if (stored) {
    try {
      const list: PersonalWord[] = JSON.parse(stored);
      const wordEntry = list.find(w => w.word.toLowerCase() === word.toLowerCase());

      if (wordEntry) {
        wordEntry.reviewCount++;
        wordEntry.lastReviewed = new Date();
        localStorage.setItem(PERSONAL_WORD_LIST_KEY, JSON.stringify(list));
      }
    } catch (error) {
      console.error('Error marking word as reviewed:', error);
    }
  }
}
