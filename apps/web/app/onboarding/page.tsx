'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLearningStore } from '@/lib/store';

const commonInterests = [
  'dogs', 'cats', 'cooking', 'travel', 'music', 'sports',
  'tech', 'crypto', 'art', 'design', 'gaming', 'fitness',
  'nature', 'photography', 'movies', 'books', 'fashion', 'food'
];

const interestEmoji: Record<string, string> = {
  dogs: '🐶',
  cats: '🐱',
  cooking: '🍳',
  travel: '✈️',
  music: '🎵',
  sports: '🏅',
  tech: '💻',
  crypto: '🪙',
  art: '🎨',
  design: '🧩',
  gaming: '🎮',
  fitness: '💪',
  nature: '🌿',
  photography: '📸',
  movies: '🎬',
  books: '📚',
  fashion: '👗',
  food: '🍽️',
};

const formatInterest = (label: string) => {
  if (!label) return label;
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export default function OnboardingPage() {
  const router = useRouter();
  const setProfile = useLearningStore((state) => state.setProfile);

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [customInterest, setCustomInterest] = useState('');

  const totalSteps = 2;
  const stepProgress = Math.round((step / totalSteps) * 100);

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const addCustomInterest = () => {
    if (customInterest.trim() && !selectedInterests.includes(customInterest.trim())) {
      setSelectedInterests([...selectedInterests, customInterest.trim()]);
      setCustomInterest('');
    }
  };

  const handleComplete = () => {
    setProfile({
      name,
      interests: selectedInterests,
      nativeLanguage: 'English',
    });
    router.push('/learn');
  };

  return (
    <div className="relative flex min-h-screen flex-col px-5 pb-14 pt-10">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-pink-500 to-purple-500 text-2xl text-white shadow-lg">
            ¡Hola!
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-500 dark:text-orange-300">
              Spanish that learns you
            </p>
            <h1 className="text-xl font-semibold text-zinc-800 dark:text-white">
              Let’s design your personal Spanish universe
            </h1>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          Adaptive AI ready to listen
        </div>
      </div>

      <div className="mx-auto mt-10 w-full max-w-5xl">
        <div className="glass-panel p-10 shadow-xl">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.4em] text-orange-500 dark:text-orange-300">
                  Step {step} of {totalSteps}
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-zinc-900 dark:text-white">
                  {step === 1 ? 'First, let’s get acquainted' : `Amazing, ${name}! What inspires you?`}
                </h2>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  Share a little bit about yourself so every lesson feels crafted just for you.
                </p>
              </div>
              <div className="w-full sm:w-48">
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 transition-all"
                    style={{ width: `${stepProgress}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
                  Journey progress
                </p>
              </div>
            </div>

            <div className="card-divider" />

            {step === 1 && (
              <div className="space-y-10 animate-fade-in">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="max-w-xl">
                    <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                      I’ll remember your name, your vibe, and every 🧠 insight you share. Together we’ll build a
                      Spanish practice that feels like your world.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-orange-100/70 bg-orange-50/70 px-5 py-4 text-sm text-orange-700 shadow-inner dark:border-orange-400/20 dark:bg-orange-500/10 dark:text-orange-200">
                    <p className="font-semibold">Pro tip</p>
                    <p>Your learning streak begins as soon as you introduce yourself.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
                    Your name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Hola, me llamo..."
                      className="w-full rounded-xl border border-zinc-200/70 bg-white/80 px-5 py-4 text-lg font-medium text-zinc-900 shadow-sm transition focus:border-orange-400 focus:outline-none focus:ring-4 focus:ring-orange-200/50 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-white dark:focus:border-orange-400 dark:focus:ring-orange-500/30"
                      autoFocus
                    />
                    <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-2xl">
                      ✨
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    We’ll greet you by name, celebrate your wins, and tailor every insight to you.
                  </p>
                  <button
                    onClick={() => name.trim() && setStep(2)}
                    disabled={!name.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 px-6 py-3 text-base font-semibold text-white shadow-lg transition hover:shadow-xl disabled:from-zinc-200 disabled:via-zinc-300 disabled:to-zinc-400 disabled:text-zinc-600 disabled:shadow-none disabled:cursor-not-allowed"
                  >
                    Continue
                    <span className="text-lg">→</span>
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-10 animate-fade-in">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-xl space-y-3">
                    <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white">
                      {name}, let’s fill your world with Spanish.
                    </h3>
                    <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                      Pick the moments, hobbies, and passions that make you, you. I’ll weave them into stories, vocabulary,
                      and conversations you can’t wait to read.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-purple-100/70 bg-purple-50/70 px-5 py-4 text-sm text-purple-700 shadow-inner dark:border-purple-400/20 dark:bg-purple-500/10 dark:text-purple-200">
                    <p className="font-semibold">Adaptive promise</p>
                    <p>I’ll rebalance topics every time you react with ❤️ or 🙅.</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500 dark:text-zinc-400">
                      Choose your sparks
                    </p>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                      Select as many as you like — I’ll remix them into lessons each day.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {commonInterests.map((interest) => {
                      const isSelected = selectedInterests.includes(interest);
                      return (
                        <button
                          key={interest}
                          onClick={() => toggleInterest(interest)}
                          className={`group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                            isSelected
                              ? 'scale-105 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 text-white shadow-lg'
                              : 'bg-white/80 text-zinc-700 shadow-sm hover:-translate-y-0.5 hover:shadow-lg dark:bg-zinc-900/70 dark:text-zinc-200'
                          }`}
                        >
                          <span className="text-base">{interestEmoji[interest] || '✨'}</span>
                          {formatInterest(interest)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-200/70 bg-white/70 p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900/60">
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
                    Add your own vibe
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      value={customInterest}
                      onChange={(e) => setCustomInterest(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addCustomInterest()}
                      placeholder="e.g. kitesurfing, indie game design, rooftop gardening…"
                      className="flex-1 rounded-xl border border-zinc-200/70 bg-white/80 px-4 py-3 text-sm text-zinc-900 shadow-sm transition focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-200/40 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-white dark:focus:border-purple-400 dark:focus:ring-purple-500/25"
                    />
                    <button
                      onClick={addCustomInterest}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-transparent bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:shadow-xl"
                    >
                      Add interest
                      <span>+</span>
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                    The more you share, the more surprising and delightful your lessons will feel.
                  </p>
                </div>

                {selectedInterests.length > 0 && (
                  <div className="space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.4em] text-zinc-500 dark:text-zinc-400">
                      Your personal palette
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {selectedInterests.map((interest) => (
                        <div
                          key={interest}
                          className="inline-flex items-center gap-2 rounded-full border border-orange-200/70 bg-orange-100/70 px-4 py-2 text-sm font-medium text-orange-700 shadow-inner dark:border-orange-400/30 dark:bg-orange-500/15 dark:text-orange-200"
                        >
                          <span>{interestEmoji[interest] || '✨'}</span>
                          {formatInterest(interest)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleComplete}
                    disabled={selectedInterests.length === 0}
                    className="inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 px-6 py-3 text-base font-semibold text-white shadow-xl transition hover:shadow-2xl disabled:from-zinc-200 disabled:via-zinc-300 disabled:to-zinc-400 disabled:text-zinc-600 disabled:shadow-none disabled:cursor-not-allowed"
                  >
                    Let’s start learning
                    <span className="text-lg">🚀</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
