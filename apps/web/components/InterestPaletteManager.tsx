'use client';

import { useState, useEffect } from 'react';
import { NewsCategory, getAvailableCategories } from '@/lib/newsRssFeed';
import { getCategoryDisplayName } from '@/lib/customNewsSources';

const STORAGE_KEY = 'user_interest_palette';

export interface UserInterests {
  primary: NewsCategory[];      // Main interests (shown first)
  secondary: NewsCategory[];    // Secondary interests
  exploring: NewsCategory[];    // Trying out
  disliked: NewsCategory[];     // Don't show
}

const ALL_INTERESTS: Array<{ value: NewsCategory | string; label: string; emoji: string; description: string }> = [
  { value: 'sports', label: 'Deportes', emoji: '⚽', description: 'Soccer, basketball, athletics' },
  { value: 'technology', label: 'Tecnología', emoji: '💻', description: 'Tech news, gadgets, innovation' },
  { value: 'politics', label: 'Política', emoji: '🏛️', description: 'Government, elections, policy' },
  { value: 'business', label: 'Negocios', emoji: '💼', description: 'Finance, economy, companies' },
  { value: 'culture', label: 'Cultura', emoji: '🎭', description: 'Arts, music, theatre' },
  { value: 'science', label: 'Ciencia', emoji: '🔬', description: 'Research, discoveries, nature' },
  { value: 'health', label: 'Salud', emoji: '🏥', description: 'Medicine, wellness, fitness' },
  { value: 'entertainment', label: 'Entretenimiento', emoji: '🎬', description: 'Movies, TV, celebrities' },
  { value: 'food', label: 'Comida', emoji: '🍳', description: 'Recipes, restaurants, cuisine' },
  { value: 'travel', label: 'Viajes', emoji: '✈️', description: 'Destinations, tips, culture' },
  { value: 'pets', label: 'Mascotas', emoji: '🐕', description: 'Pet care, animals, wildlife' },
  { value: 'animals', label: 'Animales', emoji: '🦁', description: 'Wildlife, nature, conservation' },
  { value: 'coding', label: 'Programación', emoji: '👨‍💻', description: 'Software, dev tutorials, tech' },
  { value: 'gaming', label: 'Videojuegos', emoji: '🎮', description: 'Games, esports, reviews' },
];

export default function InterestPaletteManager() {
  const [interests, setInterests] = useState<UserInterests>({
    primary: [],
    secondary: [],
    exploring: [],
    disliked: [],
  });
  const [editing, setEditing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    loadInterests();
  }, []);

  const loadInterests = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          setInterests(JSON.parse(stored));
        } catch (error) {
          console.error('Error loading interests:', error);
        }
      }
    }
  };

  const saveInterests = (updated: UserInterests) => {
    setInterests(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const moveInterest = (
    category: NewsCategory | string,
    toList: keyof UserInterests
  ) => {
    const updated: UserInterests = {
      primary: interests.primary.filter(c => c !== category),
      secondary: interests.secondary.filter(c => c !== category),
      exploring: interests.exploring.filter(c => c !== category),
      disliked: interests.disliked.filter(c => c !== category),
    };

    if (toList !== 'disliked' || !updated[toList].includes(category as NewsCategory)) {
      updated[toList].push(category as NewsCategory);
    }

    saveInterests(updated);
  };

  const getInterestStatus = (category: string): keyof UserInterests | 'none' => {
    if (interests.primary.includes(category as NewsCategory)) return 'primary';
    if (interests.secondary.includes(category as NewsCategory)) return 'secondary';
    if (interests.exploring.includes(category as NewsCategory)) return 'exploring';
    if (interests.disliked.includes(category as NewsCategory)) return 'disliked';
    return 'none';
  };

  const getStatusColor = (status: keyof UserInterests | 'none'): string => {
    switch (status) {
      case 'primary': return 'bg-blue-100 border-blue-500 text-blue-800';
      case 'secondary': return 'bg-purple-100 border-purple-500 text-purple-800';
      case 'exploring': return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      case 'disliked': return 'bg-gray-100 border-gray-400 text-gray-600';
      default: return 'bg-white border-gray-300 text-gray-800';
    }
  };

  const getStatusLabel = (status: keyof UserInterests | 'none'): string => {
    switch (status) {
      case 'primary': return '⭐ Primary Interest';
      case 'secondary': return '💜 Secondary';
      case 'exploring': return '🔍 Exploring';
      case 'disliked': return '❌ Not Interested';
      default: return 'Not Set';
    }
  };

  return (
    <div className="bg-white border-2 border-gray-200 rounded-lg p-6 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Interest Palette</h3>
          <p className="text-sm text-gray-600">Customize what content you see</p>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            editing
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {editing ? '✓ Done' : '✏️ Edit Interests'}
        </button>
      </div>

      {/* Current Interests Summary */}
      {!editing && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 bg-blue-50 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-700">{interests.primary.length}</div>
            <div className="text-xs text-gray-600">Primary</div>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-700">{interests.secondary.length}</div>
            <div className="text-xs text-gray-600">Secondary</div>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg text-center">
            <div className="text-2xl font-bold text-yellow-700">{interests.exploring.length}</div>
            <div className="text-xs text-gray-600">Exploring</div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg text-center">
            <div className="text-2xl font-bold text-gray-700">{interests.disliked.length}</div>
            <div className="text-xs text-gray-600">Hidden</div>
          </div>
        </div>
      )}

      {/* Interest Grid */}
      {editing ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600 mb-4">
            Click on a topic to change its priority. Primary interests appear first in your feed.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ALL_INTERESTS.map(interest => {
              const status = getInterestStatus(interest.value);

              return (
                <div
                  key={interest.value}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${getStatusColor(
                    status
                  )}`}
                  onClick={() => setSelectedCategory(interest.value)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{interest.emoji}</span>
                      <div>
                        <div className="font-semibold">{interest.label}</div>
                        <div className="text-xs text-gray-600">{interest.description}</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 text-xs font-medium">{getStatusLabel(status)}</div>

                  {/* Quick Actions */}
                  {selectedCategory === interest.value && (
                    <div className="mt-3 flex gap-1 flex-wrap">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          moveInterest(interest.value, 'primary');
                          setSelectedCategory(null);
                        }}
                        className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                      >
                        ⭐ Primary
                      </button>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          moveInterest(interest.value, 'secondary');
                          setSelectedCategory(null);
                        }}
                        className="px-2 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700"
                      >
                        💜 Secondary
                      </button>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          moveInterest(interest.value, 'exploring');
                          setSelectedCategory(null);
                        }}
                        className="px-2 py-1 bg-yellow-600 text-white text-xs rounded hover:bg-yellow-700"
                      >
                        🔍 Explore
                      </button>
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          moveInterest(interest.value, 'disliked');
                          setSelectedCategory(null);
                        }}
                        className="px-2 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700"
                      >
                        ❌ Hide
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Primary Interests */}
          {interests.primary.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">⭐ Primary Interests</h4>
              <div className="flex flex-wrap gap-2">
                {interests.primary.map(cat => {
                  const info = ALL_INTERESTS.find(i => i.value === cat);
                  return (
                    <span
                      key={cat}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                    >
                      {info?.emoji} {info?.label || cat}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Secondary Interests */}
          {interests.secondary.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">💜 Secondary Interests</h4>
              <div className="flex flex-wrap gap-2">
                {interests.secondary.map(cat => {
                  const info = ALL_INTERESTS.find(i => i.value === cat);
                  return (
                    <span
                      key={cat}
                      className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium"
                    >
                      {info?.emoji} {info?.label || cat}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Exploring */}
          {interests.exploring.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">🔍 Exploring</h4>
              <div className="flex flex-wrap gap-2">
                {interests.exploring.map(cat => {
                  const info = ALL_INTERESTS.find(i => i.value === cat);
                  return (
                    <span
                      key={cat}
                      className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium"
                    >
                      {info?.emoji} {info?.label || cat}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-gray-700">
          <strong>💡 Tip:</strong> The AI learns from your interests to show you the best content. Primary interests appear most often, secondary less frequently, and exploring helps you discover new topics!
        </p>
      </div>
    </div>
  );
}

/**
 * Hook to get user interests
 */
export function useUserInterests(): UserInterests {
  const [interests, setInterests] = useState<UserInterests>({
    primary: [],
    secondary: [],
    exploring: [],
    disliked: [],
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          setInterests(JSON.parse(stored));
        } catch (error) {
          console.error('Error loading interests:', error);
        }
      }
    }
  }, []);

  return interests;
}

/**
 * Get all active interests (primary + secondary + exploring)
 */
export function getActiveInterests(interests: UserInterests): NewsCategory[] {
  return [...interests.primary, ...interests.secondary, ...interests.exploring];
}
