'use client';

import { useState, useEffect, useCallback } from 'react';
import { NewsArticle, NewsCategory, formatRelativeTime } from '@/lib/newsRssFeed';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { useScreenTimeTracker, formatDuration } from '@/hooks/useScreenTimeTracker';
import { recordWordInteraction, DifficultWord } from '@/lib/wordDifficultyTracker';
import { loadCustomSources, getCategoryDisplayName } from '@/lib/customNewsSources';

interface NewsPulseEnhancedProps {
  userInterests?: NewsCategory[];
  limit?: number;
}

export default function NewsPulseEnhanced({
  userInterests = [],
  limit = 20,
}: NewsPulseEnhancedProps) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'all'>('all');
  const [currentArticle, setCurrentArticle] = useState<NewsArticle | null>(null);
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);

  // Word translation state
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [wordTranslation, setWordTranslation] = useState<string>('');
  const [translating, setTranslating] = useState(false);

  // TTS
  const { speak, stop, isPlaying } = useTextToSpeech({ lang: 'es-ES', rate: 0.9 });

  // Screen time tracking
  const { currentSessionSeconds, stats } = useScreenTimeTracker(
    currentArticle?.link,
    currentArticle?.category,
    'reading'
  );

  const categories: Array<{ value: NewsCategory | 'all'; label: string }> = [
    { value: 'all', label: 'Todos' },
    { value: 'politics', label: 'Política' },
    { value: 'sports', label: 'Deportes' },
    { value: 'technology', label: 'Tecnología' },
    { value: 'business', label: 'Negocios' },
    { value: 'culture', label: 'Cultura' },
    { value: 'science', label: 'Ciencia' },
    { value: 'pets', label: 'Mascotas' },
    { value: 'animals', label: 'Animales' },
    { value: 'coding', label: 'Programación' },
  ];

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
        setArticles(data.articles);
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

  const speakArticle = useCallback(
    (article: NewsArticle) => {
      if (isPlaying && currentArticle?.link === article.link) {
        stop();
        setCurrentArticle(null);
        return;
      }

      const textToSpeak = `${article.title}. ${article.content}`;
      speak(textToSpeak);
      setCurrentArticle(article);
    },
    [speak, stop, isPlaying, currentArticle]
  );

  const handleWordClick = async (word: string, articleContext: string) => {
    setSelectedWord(word);
    setTranslating(true);

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: word, targetLang: 'en' }),
      });

      const data = await response.json();

      if (data.translation) {
        setWordTranslation(data.translation);
      }
    } catch (error) {
      console.error('Translation error:', error);
      setWordTranslation('Translation unavailable');
    } finally {
      setTranslating(false);
    }
  };

  const markWordCorrect = (correct: boolean) => {
    if (selectedWord && wordTranslation && currentArticle) {
      recordWordInteraction({
        word: selectedWord,
        translation: wordTranslation,
        correct,
        context: currentArticle.title,
        timestamp: new Date(),
        timeSpentSeconds: 0,
      });

      // Clear selection
      setSelectedWord(null);
      setWordTranslation('');
    }
  };

  const splitIntoWords = (text: string): string[] => {
    return text.split(/(\s+|[.,;:!?¿¡()"-])/);
  };

  const renderClickableText = (text: string, articleContext: string) => {
    const words = splitIntoWords(text);

    return (
      <span>
        {words.map((segment, index) => {
          const isWord = /[a-záéíóúñüA-ZÁÉÍÓÚÑÜ]+/.test(segment);

          if (isWord) {
            return (
              <span
                key={index}
                onClick={() => handleWordClick(segment, articleContext)}
                className="cursor-pointer hover:bg-yellow-200 hover:underline transition-colors rounded px-0.5"
                title="Click to translate"
              >
                {segment}
              </span>
            );
          }

          return <span key={index}>{segment}</span>;
        })}
      </span>
    );
  };

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      sports: 'bg-green-100 text-green-800',
      politics: 'bg-blue-100 text-blue-800',
      technology: 'bg-purple-100 text-purple-800',
      business: 'bg-yellow-100 text-yellow-800',
      culture: 'bg-orange-100 text-orange-800',
      science: 'bg-indigo-100 text-indigo-800',
      pets: 'bg-pink-100 text-pink-800',
      animals: 'bg-emerald-100 text-emerald-800',
      coding: 'bg-cyan-100 text-cyan-800',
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
      {/* Header with Session Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">News Pulse</h2>
          <div className="text-sm text-gray-600 flex gap-4 mt-1">
            <span>📚 Session: {formatDuration(currentSessionSeconds)}</span>
            {stats && <span>🔥 Today: {formatDuration(stats.todaySeconds)}</span>}
            {stats && stats.streakDays > 0 && <span>⚡ {stats.streakDays} day streak</span>}
          </div>
        </div>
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
              stop();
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

      {/* Word Translation Popup */}
      {selectedWord && (
        <div className="fixed top-4 right-4 p-4 bg-white border-2 border-blue-500 rounded-lg shadow-xl z-50 max-w-md">
          <div className="mb-3">
            <div className="text-xl font-bold text-blue-700">{selectedWord}</div>
            {translating ? (
              <div className="text-sm text-gray-500">Translating...</div>
            ) : (
              <div className="text-lg">{wordTranslation}</div>
            )}
          </div>

          <div className="text-sm text-gray-600 mb-3">Did you know this word?</div>

          <div className="flex gap-2">
            <button
              onClick={() => markWordCorrect(true)}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              ✓ Yes
            </button>
            <button
              onClick={() => markWordCorrect(false)}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              ✗ No
            </button>
            <button
              onClick={() => {
                setSelectedWord(null);
                setWordTranslation('');
              }}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Articles List */}
      <div className="space-y-4">
        {articles.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No hay artículos disponibles</p>
        ) : (
          articles.map((article, index) => {
            const isExpanded = expandedArticle === article.link;
            const isCurrentlyPlaying = isPlaying && currentArticle?.link === article.link;

            return (
              <div
                key={`${article.link}-${index}`}
                className={`p-4 border rounded-lg hover:shadow-lg transition-shadow ${
                  isCurrentlyPlaying ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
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
                        onError={e => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  {/* Article Content */}
                  <div className="flex-grow">
                    {/* Metadata */}
                    <div className="flex gap-2 mb-2 flex-wrap items-center">
                      <span className="text-xs font-semibold text-gray-600">
                        {article.source}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(
                          article.category
                        )}`}
                      >
                        {getCategoryDisplayName(article.category)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatRelativeTime(article.pubDate)}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {isExpanded ? (
                        renderClickableText(article.title, article.title)
                      ) : (
                        article.title
                      )}
                    </h3>

                    {/* Content Preview */}
                    <div className="text-sm text-gray-700 mb-3">
                      {isExpanded ? (
                        renderClickableText(article.content, article.title)
                      ) : (
                        <p className="line-clamp-2">{article.content}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => speakArticle(article)}
                        className={`px-4 py-2 rounded transition-colors ${
                          isCurrentlyPlaying
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {isCurrentlyPlaying ? '⏹️ Detener' : '▶️ Escuchar'}
                      </button>
                      <button
                        onClick={() =>
                          setExpandedArticle(isExpanded ? null : article.link)
                        }
                        className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                      >
                        {isExpanded ? '↑ Menos' : '↓ Leer con traducción'}
                      </button>
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
                      >
                        Artículo completo →
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tips */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm">
        <strong>💡 Tips:</strong> Click any Spanish word to see its translation and track your
        vocabulary progress. Your reading time is automatically tracked!
      </div>
    </div>
  );
}
