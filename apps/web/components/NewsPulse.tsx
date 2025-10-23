'use client';

import { useState, useEffect, useCallback } from 'react';
import { NewsArticle, NewsCategory, formatRelativeTime } from '@/lib/newsRssFeed';
import { generateRecommendations, getTopRecommendedTopics, getUserArticlePreferences } from '@/lib/articleRecommendationEngine';

interface NewsPulseProps {
  userInterests?: NewsCategory[];
  limit?: number;
}

export default function NewsPulse({ userInterests = [], limit = 20 }: NewsPulseProps) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'all'>('all');
  const [currentArticle, setCurrentArticle] = useState<NewsArticle | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [preferences, setPreferences] = useState(getUserArticlePreferences());

  const categories: Array<{ value: NewsCategory | 'all'; label: string }> = [
    { value: 'all', label: 'Todos' },
    { value: 'politics', label: 'Política' },
    { value: 'sports', label: 'Deportes' },
    { value: 'technology', label: 'Tecnología' },
    { value: 'business', label: 'Negocios' },
    { value: 'culture', label: 'Cultura' },
  ];

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSynthesis(window.speechSynthesis);
    }
  }, []);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let url = `/api/news?limit=${limit}`;

      if (selectedCategory !== 'all') {
        url = `/api/news?category=${selectedCategory}&limit=${limit}`;
      } else if (userInterests.length > 0) {
        url = `/api/news?interests=${userInterests.join(',')}&limit=${limit}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        // ✨ NEW: Use intelligent recommendations if user has uploaded articles
        const prefs = getUserArticlePreferences();
        if (prefs.totalArticlesUploaded > 0) {
          const recommended = generateRecommendations(data.articles, limit);
          setArticles(recommended);
          setShowRecommendations(true);
        } else {
          setArticles(data.articles);
          setShowRecommendations(false);
        }
        setPreferences(prefs);
      } else {
        setError(data.error || 'Failed to fetch news');
      }
    } catch (err) {
      setError('Error connecting to news service');
      console.error('Error fetching news:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, userInterests, limit]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const speakArticle = useCallback((article: NewsArticle) => {
    if (!speechSynthesis) {
      alert('Text-to-speech is not supported in your browser');
      return;
    }

    // Stop any ongoing speech
    speechSynthesis.cancel();

    if (isPlaying && currentArticle?.link === article.link) {
      // Stop playing
      setIsPlaying(false);
      setCurrentArticle(null);
      return;
    }

    const textToSpeak = `${article.title}. ${article.content}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    // Set Spanish voice
    const voices = speechSynthesis.getVoices();
    const spanishVoice = voices.find(
      voice => voice.lang.startsWith('es') || voice.lang.startsWith('es-')
    );

    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }

    utterance.lang = 'es-ES';
    utterance.rate = 0.9; // Slightly slower for language learners
    utterance.pitch = 1;

    utterance.onstart = () => {
      setIsPlaying(true);
      setCurrentArticle(article);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setCurrentArticle(null);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setCurrentArticle(null);
    };

    speechSynthesis.speak(utterance);
  }, [speechSynthesis, isPlaying, currentArticle]);

  const stopSpeaking = useCallback(() => {
    if (speechSynthesis) {
      speechSynthesis.cancel();
      setIsPlaying(false);
      setCurrentArticle(null);
    }
  }, [speechSynthesis]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (speechSynthesis) {
        speechSynthesis.cancel();
      }
    };
  }, [speechSynthesis]);

  const getCategoryColor = (category: NewsCategory): string => {
    const colors: Record<NewsCategory, string> = {
      sports: 'bg-green-100 text-green-800',
      politics: 'bg-blue-100 text-blue-800',
      technology: 'bg-purple-100 text-purple-800',
      business: 'bg-yellow-100 text-yellow-800',
      entertainment: 'bg-pink-100 text-pink-800',
      health: 'bg-red-100 text-red-800',
      science: 'bg-indigo-100 text-indigo-800',
      culture: 'bg-orange-100 text-orange-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">{error}</p>
        <button
          onClick={fetchNews}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">News Pulse</h2>
        <button
          onClick={fetchNews}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          🔄 Actualizar
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat.value}
            onClick={() => {
              stopSpeaking();
              setSelectedCategory(cat.value);
            }}
            className={`px-4 py-2 rounded-full transition-colors ${
              selectedCategory === cat.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* ✨ NEW: Intelligent Recommendations Banner */}
      {showRecommendations && preferences.totalArticlesUploaded > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-3xl">🎯</div>
            <div className="flex-1">
              <h3 className="font-bold text-purple-900 mb-1">Personalized for You!</h3>
              <p className="text-sm text-purple-800 mb-2">
                Based on your {preferences.totalArticlesUploaded} uploaded article{preferences.totalArticlesUploaded > 1 ? 's' : ''},
                we're showing news you'll love. The more you upload, the smarter this gets!
              </p>
              <div className="flex flex-wrap gap-2">
                {getTopRecommendedTopics(3).map(({ topic, score }) => (
                  <span key={topic} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-semibold">
                    {topic} ({score})
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Articles List */}
      <div className="space-y-4">
        {articles.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No hay artículos disponibles</p>
        ) : (
          articles.map((article, index) => (
            <div
              key={`${article.link}-${index}`}
              className={`p-4 border rounded-lg hover:shadow-lg transition-shadow ${
                currentArticle?.link === article.link ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
              }`}
            >
              <div className="flex gap-4">
                {/* Article Image */}
                {article.imageUrl && (
                  <div className="flex-shrink-0">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-32 h-24 object-cover rounded"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Article Content */}
                <div className="flex-grow">
                  {/* Metadata */}
                  <div className="flex gap-2 mb-2 flex-wrap items-center">
                    <span className="text-xs font-semibold text-gray-600">{article.source}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(article.category)}`}>
                      {article.category}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatRelativeTime(article.pubDate)}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{article.title}</h3>

                  {/* Content Preview */}
                  <p className="text-sm text-gray-700 mb-3 line-clamp-2">{article.content}</p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => speakArticle(article)}
                      className={`px-4 py-2 rounded transition-colors ${
                        isPlaying && currentArticle?.link === article.link
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {isPlaying && currentArticle?.link === article.link ? '⏹️ Detener' : '▶️ Escuchar'}
                    </button>
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
                    >
                      Leer más →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
