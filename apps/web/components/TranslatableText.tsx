'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLearningStore } from '@/lib/store';

type TokenType = 'word' | 'whitespace' | 'punctuation' | 'newline';

interface Token {
  type: TokenType;
  value: string;
}

interface TranslationEntry {
  english: string;
  notes?: string;
}

const TRANSLATION_BATCH_SIZE = 45;

interface TranslatableTextProps {
  text: string;
  className?: string;
  textClassName?: string;
  helperText?: string;
  showHelperText?: boolean;
  lessonId?: string; // To track which lesson the word is from
}

function isWordCharacter(char: string) {
  return /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’\-]/.test(char);
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let buffer = '';

  const pushToken = (type: TokenType, value: string) => {
    if (value.length > 0) {
      tokens.push({ type, value });
    }
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (char === '\n') {
      if (buffer) {
        pushToken('word', buffer);
        buffer = '';
      }
      pushToken('newline', char);
      continue;
    }

    if (char.trim() === '') {
      if (buffer) {
        pushToken('word', buffer);
        buffer = '';
      }
      pushToken('whitespace', char);
      continue;
    }

    if (isWordCharacter(char)) {
      buffer += char;
      continue;
    }

    if (buffer) {
      pushToken('word', buffer);
      buffer = '';
    }

    pushToken('punctuation', char);
  }

  if (buffer) {
    pushToken('word', buffer);
  }

  return tokens;
}

function normalizeWord(word: string) {
  return word
    .toLowerCase()
    .replace(/^[¿¡'’\-]+/, '')
    .replace(/[¿¡'’\-]+$/, '');
}

export default function TranslatableText({
  text,
  className,
  textClassName,
  helperText,
  showHelperText = true,
  lessonId,
}: TranslatableTextProps) {
  const { trackWordClick, markWordAsKnown } = useLearningStore();
  const tokens = useMemo(() => tokenize(text), [text]);

  const wordsToTranslate = useMemo(() => {
    const unique = new Set<string>();

    tokens.forEach((token) => {
      if (token.type === 'word') {
        const normalized = normalizeWord(token.value);
        if (normalized) {
          unique.add(normalized);
        }
      }
    });

    return Array.from(unique);
  }, [tokens]);

  const [translations, setTranslations] = useState<Record<string, TranslationEntry>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeWord, setActiveWord] = useState<{ original: string; normalized: string } | null>(null);
  const [pendingWord, setPendingWord] = useState<string | null>(null);

  useEffect(() => {
    setActiveWord(null);
  }, [text]);

  const translationKey = useMemo(
    () => wordsToTranslate.join('|'),
    [wordsToTranslate],
  );

  useEffect(() => {
    if (wordsToTranslate.length === 0) {
      setTranslations({});
      setError(null);
      return;
    }

    let isCancelled = false;
    const controller = new AbortController();

    async function loadTranslations() {
      try {
        setIsLoading(true);
        setError(null);
        const batches: string[][] = [];

        for (let i = 0; i < wordsToTranslate.length; i += TRANSLATION_BATCH_SIZE) {
          batches.push(wordsToTranslate.slice(i, i + TRANSLATION_BATCH_SIZE));
        }

        const aggregated: Record<string, TranslationEntry> = {};

        for (const batch of batches) {
          const response = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ words: batch }),
            signal: controller.signal,
          });

          if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            const limit = (errorBody as { limit?: number }).limit;
            const errorMessage = limit
              ? `Translation batch too large. Try reducing to ${limit} words or fewer.`
              : `Translation request failed (${response.status})`;
            throw new Error(errorMessage);
          }

          const data = (await response.json()) as {
            translations: Record<string, TranslationEntry>;
          };

          Object.entries(data.translations ?? {}).forEach(([key, value]) => {
            const normalizedKey = normalizeWord(key) || key;
            aggregated[normalizedKey] = value;
          });
        }

        if (!isCancelled) {
          setTranslations(aggregated);
        }
      } catch (err) {
        if (!isCancelled) {
          console.error('Translation error:', err);
          const message = err instanceof Error ? err.message : 'Failed to load translations';
          setError(message);
          setTranslations({});
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadTranslations();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [translationKey, wordsToTranslate]);

  const getTranslation = useCallback((word: string) => {
    const normalized = normalizeWord(word);

    return (
      translations[normalized] ??
      translations[word.toLowerCase()] ??
      null
    );
  }, [translations]);

  const fetchSingleTranslation = useCallback(
    async (word: string) => {
      const normalized = normalizeWord(word);
      if (!normalized || translations[normalized] || pendingWord === normalized) {
        return translations[normalized] ?? null;
      }

      try {
        setPendingWord(normalized);
        setError(null);
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ words: [word] }),
        });

        if (!response.ok) {
          const errorBody = await response.json().catch(() => ({}));
          const limit = (errorBody as { limit?: number }).limit;
          const message = limit
            ? `Translation batch too large. Try reducing to ${limit} words or fewer.`
            : `Translation request failed (${response.status})`;
          throw new Error(message);
        }

        const data = (await response.json()) as {
          translations: Record<string, TranslationEntry>;
        };

        const entries = Object.entries(data.translations ?? {});
        if (entries.length === 0) {
          throw new Error('No translation returned for this word.');
        }

        const [rawKey, value] = entries[0];
        const normalizedKey = normalizeWord(rawKey) || rawKey.toLowerCase();

        setTranslations((prev) => ({
          ...prev,
          [normalizedKey]: value,
        }));

        return value;
      } catch (err) {
        console.error('On-demand translation error:', err);
        const message = err instanceof Error ? err.message : 'Failed to translate word';
        setError((prev) => prev ?? message);
        return null;
      } finally {
        setPendingWord((current) => (current === normalized ? null : current));
      }
    },
    [pendingWord, translations],
  );

  const activeTranslation = activeWord ? getTranslation(activeWord.original) : null;
  const isActivePending =
    activeWord && pendingWord && activeWord.normalized === pendingWord && !activeTranslation;

  return (
    <div className={className}>
      <div className={`leading-relaxed text-current ${textClassName ?? ''}`}>
        {tokens.map((token, index) => {
          if (token.type === 'newline') {
            return <br key={`newline-${index}`} />;
          }

          if (token.type === 'word') {
            const normalized = normalizeWord(token.value);
            const translation = getTranslation(token.value);
            const isActive = activeWord?.original === token.value && activeWord.normalized === normalized;

            return (
              <button
                key={`word-${index}`}
                type="button"
                className={`inline rounded px-1 transition-colors ${
                  isActive
                    ? 'bg-orange-200 text-orange-800 dark:bg-orange-900/60 dark:text-orange-100'
                    : 'hover:bg-orange-100 hover:text-orange-700 dark:hover:bg-orange-900/40 dark:hover:text-orange-200'
                } ${translation ? 'cursor-pointer' : 'cursor-help'}`}
                onClick={async () => {
                  setActiveWord({ original: token.value, normalized });

                  let resolved = translation;
                  if (!resolved) {
                    resolved = await fetchSingleTranslation(token.value);
                  }
                  if (!resolved) {
                    return;
                  }

                  if (lessonId) {
                    trackWordClick(
                      token.value,
                      resolved.english,
                      lessonId,
                      text
                    );
                  }
                }}
                title={translation ? translation.english : 'Translation unavailable'}
              >
                {token.value}
              </button>
            );
          }

          return (
            <span key={`${token.type}-${index}`} className="whitespace-pre-wrap">
              {token.value}
            </span>
          );
        })}
      </div>

      {showHelperText && (
        <div className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          {error ? (
            <span>{error}</span>
          ) : isLoading ? (
            <span>Loading word translations…</span>
          ) : pendingWord ? (
            <span>
              Translating “<strong>{pendingWord}</strong>”…
            </span>
          ) : (
            <span>{helperText ?? 'Click any highlighted word to see its translation.'}</span>
          )}
        </div>
      )}

      {activeWord && (
        <div className="mt-4 rounded-xl border border-orange-200 dark:border-orange-900/40 bg-orange-50 dark:bg-orange-900/20 p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm uppercase tracking-wide text-orange-500 dark:text-orange-300 font-semibold">
              Translation
            </div>
            <button
              onClick={() => {
                if (!activeTranslation) return;
                markWordAsKnown(activeWord.original);
                setActiveWord(null);
              }}
              disabled={!activeTranslation}
              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                activeTranslation
                  ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 dark:hover:bg-green-900/60'
                  : 'cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500'
              }`}
              title="Mark this word as known so it drops out of review rotation"
            >
              ✓ I know this
            </button>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-semibold text-zinc-900 dark:text-white">
              {activeWord.original}
            </span>
            {activeTranslation ? (
              <span className="text-lg text-orange-700 dark:text-orange-200">
                → {activeTranslation.english}
              </span>
            ) : (
              <span className="text-sm text-orange-600 dark:text-orange-300">
                {isActivePending ? 'Translating…' : 'Translation unavailable'}
              </span>
            )}
          </div>
          {activeTranslation?.notes && (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
              {activeTranslation.notes}
            </p>
          )}
          <p className="mt-3 border-t border-orange-200 pt-2 text-xs text-zinc-500 dark:border-orange-900/40 dark:text-zinc-400">
            💡 Clicking words helps me understand which vocabulary you need. Words you look up will be reviewed later in flashcards.
          </p>
        </div>
      )}
    </div>
  );
}
