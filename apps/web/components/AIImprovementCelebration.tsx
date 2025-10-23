'use client';

import { useState, useEffect } from 'react';
import Confetti from './Confetti';

interface AIImprovementCelebrationProps {
  insightCount: number;
  onClose: () => void;
}

export default function AIImprovementCelebration({ insightCount, onClose }: AIImprovementCelebrationProps) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <>
      <Confetti active={showConfetti} onComplete={() => setShowConfetti(false)} />

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-zinc-800 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-scale-in">
          <div className="text-center space-y-4">
            <div className="text-7xl animate-bounce">🎉</div>

            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-zinc-800 dark:text-white">
                I Just Got Smarter!
              </h2>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">
                I discovered {insightCount} new {insightCount === 1 ? 'insight' : 'insights'} about how to teach you better
              </p>
            </div>

            <div className="p-4 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg">
              <p className="text-sm text-purple-800 dark:text-purple-200">
                My teaching strategy has been updated based on your reactions. Watch how my next lessons reflect what I learned!
              </p>
            </div>

            <div className="pt-4">
              <button
                onClick={onClose}
                className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl transition-all transform hover:scale-105"
              >
                Let&apos;s Keep Learning! 🚀
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
