'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface TextToSpeechOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

export interface UseTextToSpeechReturn {
  speak: (text: string, options?: TextToSpeechOptions) => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  isPlaying: boolean;
  isPaused: boolean;
  isSupported: boolean;
  voices: SpeechSynthesisVoice[];
  currentVoice: SpeechSynthesisVoice | null;
  setVoice: (voice: SpeechSynthesisVoice) => void;
}

/**
 * Custom hook for text-to-speech functionality
 * Optimized for Spanish language learning
 */
export function useTextToSpeech(defaultOptions: TextToSpeechOptions = {}): UseTextToSpeechReturn {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [currentVoice, setCurrentVoice] = useState<SpeechSynthesisVoice | null>(null);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      setIsSupported(true);

      // Load voices
      const loadVoices = () => {
        const availableVoices = synthRef.current!.getVoices();
        setVoices(availableVoices);

        // Auto-select Spanish voice
        if (!currentVoice) {
          const spanishVoice = availableVoices.find(
            voice => voice.lang.startsWith('es-') || voice.lang === 'es'
          );
          if (spanishVoice) {
            setCurrentVoice(spanishVoice);
          }
        }
      };

      // Load voices immediately
      loadVoices();

      // Some browsers load voices asynchronously
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const speak = useCallback((text: string, options: TextToSpeechOptions = {}) => {
    if (!synthRef.current || !isSupported) {
      console.warn('Speech synthesis not supported');
      return;
    }

    // Stop any ongoing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    // Apply options
    utterance.lang = options.lang || defaultOptions.lang || 'es-ES';
    utterance.rate = options.rate ?? defaultOptions.rate ?? 0.9;
    utterance.pitch = options.pitch ?? defaultOptions.pitch ?? 1;
    utterance.volume = options.volume ?? defaultOptions.volume ?? 1;

    // Set voice
    if (currentVoice) {
      utterance.voice = currentVoice;
    }

    // Event handlers
    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (error) => {
      console.error('Speech synthesis error:', error);
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onpause = () => {
      setIsPaused(true);
    };

    utterance.onresume = () => {
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  }, [isSupported, currentVoice, defaultOptions]);

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsPlaying(false);
      setIsPaused(false);
    }
  }, []);

  const pause = useCallback(() => {
    if (synthRef.current && isPlaying) {
      synthRef.current.pause();
      setIsPaused(true);
    }
  }, [isPlaying]);

  const resume = useCallback(() => {
    if (synthRef.current && isPaused) {
      synthRef.current.resume();
      setIsPaused(false);
    }
  }, [isPaused]);

  const setVoice = useCallback((voice: SpeechSynthesisVoice) => {
    setCurrentVoice(voice);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  return {
    speak,
    stop,
    pause,
    resume,
    isPlaying,
    isPaused,
    isSupported,
    voices,
    currentVoice,
    setVoice,
  };
}

/**
 * Helper function to get Spanish voices
 */
export function getSpanishVoices(allVoices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return allVoices.filter(voice => voice.lang.startsWith('es'));
}

/**
 * Helper function to format voice name for display
 */
export function formatVoiceName(voice: SpeechSynthesisVoice): string {
  return `${voice.name} (${voice.lang})`;
}
