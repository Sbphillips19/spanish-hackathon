'use client';

import { useState, useRef, useEffect } from 'react';
import type { Flashcard } from '@/lib/types';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCards, Navigation, Keyboard } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-cards';
import 'swiper/css/navigation';

interface FlashcardViewProps {
  flashcards: Flashcard[];
  onComplete: () => void;
  onCardReview: (cardId: string, quality: number) => void;
}

export default function FlashcardView({ flashcards, onComplete, onCardReview }: FlashcardViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [reviewedCards, setReviewedCards] = useState<Set<string>>(new Set());
  const swiperRef = useRef<SwiperType | null>(null);

  const currentCard = flashcards[currentIndex];
  const progress = ((reviewedCards.size) / flashcards.length) * 100;
  const isFlipped = flippedCards.has(currentIndex);

  const handleFlip = (index: number) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleResponse = (quality: number) => {
    if (!currentCard) return;

    onCardReview(currentCard.id, quality);
    setReviewedCards(prev => new Set(prev).add(currentCard.id));

    // Move to next card using Swiper
    if (currentIndex < flashcards.length - 1 && swiperRef.current) {
      swiperRef.current.slideNext();
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only process if a card is flipped
      if (!isFlipped) {
        if (e.key === ' ') {
          e.preventDefault();
          handleFlip(currentIndex);
        }
        return;
      }

      switch (e.key) {
        case '1':
          e.preventDefault();
          handleResponse(1);
          break;
        case '2':
          e.preventDefault();
          handleResponse(3);
          break;
        case '3':
          e.preventDefault();
          handleResponse(5);
          break;
        case ' ':
          e.preventDefault();
          handleFlip(currentIndex);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isFlipped]);

  if (reviewedCards.size === flashcards.length) {
    return (
      <div className="flex flex-col items-center gap-6 py-12 text-center">
        <div className="text-6xl">🎉</div>
        <h2 className="text-3xl font-semibold text-zinc-900 dark:text-white">
          Perfect run!
        </h2>
        <p className="text-base text-zinc-600 dark:text-zinc-400">
          You reviewed all {flashcards.length} cards. I’ll schedule the next round automatically.
        </p>
        <button
          onClick={onComplete}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 px-6 py-3 text-base font-semibold text-white shadow-xl transition hover:shadow-2xl"
        >
          Continue learning
          <span>🚀</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="rounded-2xl border border-purple-200/60 bg-white/80 p-6 shadow-inner dark:border-purple-500/25 dark:bg-zinc-900/70">
        <div className="flex items-center justify-between text-sm font-semibold text-zinc-600 dark:text-zinc-400">
          <span>Card {reviewedCards.size + 1} of {flashcards.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800/60">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="relative h-[24rem] w-full" style={{ perspective: '1200px' }}>
        <Swiper
          effect="cards"
          modules={[EffectCards, Navigation, Keyboard]}
          keyboard={{ enabled: true }}
          navigation={false}
          cardsEffect={{
            perSlideOffset: 8,
            perSlideRotate: 2,
            rotate: true,
            slideShadows: false,
          }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          onSlideChange={(swiper) => {
            setCurrentIndex(swiper.activeIndex);
          }}
          className="h-full w-full"
          allowTouchMove={false} // Disable default swipe to prevent accidental card changes
        >
          {flashcards.map((card, index) => {
            const cardIsFlipped = flippedCards.has(index);

            return (
              <SwiperSlide key={card.id}>
                <div
                  className="relative h-full w-full cursor-pointer"
                  onClick={() => handleFlip(index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      handleFlip(index);
                    }
                  }}
                >
                  <div
                    className="relative h-full w-full transition-transform duration-500"
                    style={{
                      transformStyle: 'preserve-3d',
                      transform: cardIsFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    }}
                  >
                    {/* Front of card - Spanish */}
                    <div
                      className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 shadow-2xl"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(0deg)',
                      }}
                    >
                      <div className="flex h-full flex-col items-center justify-center gap-4 px-10 text-center text-white">
                        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/70">
                          Spanish
                        </p>
                        <p className="text-4xl font-semibold">{card.spanish}</p>
                        <span className="rounded-full border border-white/30 px-4 py-1 text-xs font-medium uppercase tracking-[0.3em] text-white/80">
                          Tap to reveal
                        </span>
                      </div>
                    </div>

                    {/* Back of card - English */}
                    <div
                      className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-500 via-sky-500 to-teal-500 shadow-2xl"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                    >
                      <div className="flex h-full flex-col items-center justify-center gap-3 px-10 text-center text-white">
                        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/70">
                          English
                        </p>
                        <p className="text-4xl font-semibold">{card.english}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      {isFlipped ? (
        <div className="space-y-4">
          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
            How well did you know this card?
          </p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleResponse(1)}
              className="rounded-xl border border-red-200/70 bg-red-500/90 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl active:scale-95"
            >
              😅 Again
            </button>
            <button
              onClick={() => handleResponse(3)}
              className="rounded-xl border border-amber-200/70 bg-amber-400 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl active:scale-95"
            >
              🤔 Good
            </button>
            <button
              onClick={() => handleResponse(5)}
              className="rounded-xl border border-emerald-200/70 bg-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl active:scale-95"
            >
              ✨ Easy
            </button>
          </div>
          <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 mt-4">
            💡 Use keyboard: 1 (Again), 2 (Good), 3 (Easy), Space (Flip)
          </p>
        </div>
      ) : (
        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          Tap the card to flip it, or press Space.
        </p>
      )}
    </div>
  );
}
