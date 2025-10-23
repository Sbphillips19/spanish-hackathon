'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import SimpleArticleUpload from '@/components/SimpleArticleUpload';
import Navigation from '@/components/Navigation';
import type { UserProfile, LearningPreferences, Article } from '@/lib/types';

export default function SimpleUploadPage() {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [preferences, setPreferences] = useState<LearningPreferences | null>(null);
  const [existingArticles, setExistingArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load user data on mount
  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        // In a real app, you'd load this from your store or API
        // For demo purposes, we'll create mock data
        const mockUserProfile: UserProfile = {
          name: 'Demo User',
          interests: ['technology', 'food', 'sports', 'travel'],
          nativeLanguage: 'English',
          learningStyle: 'visual',
        };

        const mockPreferences: LearningPreferences = {
          likedTopics: ['technology', 'food'],
          dislikedTopics: ['politics'],
          strugglingWith: ['grammar'],
          masteringQuickly: ['basic vocabulary'],
          preferredContentLength: 'medium',
        };

        const mockArticles: Article[] = [
          {
            id: 'article-1',
            title: 'Tecnología en España',
            titleTranslation: 'Technology in Spain',
            content: 'Los smartphones son muy populares en España. La inteligencia artificial está creciendo rápidamente.',
            contentTranslation: 'Smartphones are very popular in Spain. Artificial intelligence is growing rapidly.',
            source: 'El País',
            topic: 'technology',
            difficulty: 3,
            url: 'https://elpais.com/tecnologia',
            features: {
              length: 'medium',
              tone: 'casual',
              style: 'news',
              visuallyRich: false,
              timeSensitive: true,
            },
          },
          {
            id: 'article-2',
            title: 'Comida Española',
            titleTranslation: 'Spanish Food',
            content: 'La paella es un plato típico de España. Los ingredientes incluyen arroz, pollo, y azafrán.',
            contentTranslation: 'Paella is a typical Spanish dish. The ingredients include rice, chicken, and saffron.',
            source: 'BBC Mundo',
            topic: 'food',
            difficulty: 2,
            url: 'https://bbc.com/comida',
            features: {
              length: 'short',
              tone: 'casual',
              style: 'news',
              visuallyRich: false,
              timeSensitive: false,
            },
          },
        ];

        setUserProfile(mockUserProfile);
        setPreferences(mockPreferences);
        setExistingArticles(mockArticles);
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading upload system...</p>
        </div>
      </div>
    );
  }

  if (!userProfile || !preferences) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Required</h1>
          <p className="text-gray-600 mb-6">Please complete your profile setup first.</p>
          <button
            onClick={() => router.push('/onboarding')}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            Go to Onboarding
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Main Content */}
      <div className="py-8">
        <SimpleArticleUpload
          userProfile={userProfile}
          preferences={preferences}
          existingArticles={existingArticles}
        />
      </div>
    </div>
  );
}
