'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  uploadArticleFromUrl,
  generateArticleDiscovery,
  type UploadedArticle,
  type ArticleDiscovery
} from '@/lib/articleUploadAndDiscovery';
import {
  verifyArticleAuthenticity,
  getArticleVerificationStatus,
  type ArticleVerification
} from '@/lib/articleVerification';
import { learnFromUploadedArticle } from '@/lib/articleRecommendationEngine';
import { useLearningStore } from '@/lib/store';
import { generateUniqueId } from '@/lib/utils';
import TranslatableText from './TranslatableText';
import type { UserProfile, LearningPreferences, Article, Lesson } from '@/lib/types';

interface SimpleArticleUploadProps {
  userProfile: UserProfile;
  preferences: LearningPreferences;
  existingArticles: Article[];
}

export default function SimpleArticleUpload({
  userProfile,
  preferences,
  existingArticles
}: SimpleArticleUploadProps) {
  const router = useRouter();
  const { addLesson, setCurrentLesson } = useLearningStore();

  const [url, setUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedArticle, setUploadedArticle] = useState<UploadedArticle | null>(null);
  const [verification, setVerification] = useState<ArticleVerification | null>(null);
  const [discovery, setDiscovery] = useState<ArticleDiscovery | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);

    try {
      // Upload article from URL (now supports both English and Spanish)
      const article = await uploadArticleFromUrl(url, userProfile, preferences);
      setUploadedArticle(article);
      
      // Verify article authenticity
      const articleVerification = verifyArticleAuthenticity({
        id: article.id,
        title: article.title,
        titleTranslation: article.titleTranslation || '',
        content: article.content,
        contentTranslation: article.contentTranslation || '',
        source: article.source,
        topic: article.topic,
        difficulty: article.difficulty,
        url: article.url,
        features: article.features,
      });
      setVerification(articleVerification);
      
      // Generate discovery recommendations
      const articleDiscovery = await generateArticleDiscovery(
        article,
        userProfile,
        preferences,
        existingArticles
      );
      setDiscovery(articleDiscovery);
      
      // ✨ NEW: Learn from this article for future recommendations
      learnFromUploadedArticle(article);

      // Automatically save as a lesson
      const lesson: Lesson = {
        id: generateUniqueId('lesson'),
        content: article.title,
        translation: article.titleTranslation || article.title,
        topic: article.topic,
        difficulty: article.difficulty,
        type: 'article',
        createdAt: new Date(),
        article: {
          id: article.id,
          title: article.title,
          titleTranslation: article.titleTranslation || article.title,
          content: article.content,
          contentTranslation: article.contentTranslation || article.content,
          source: article.source,
          topic: article.topic,
          difficulty: article.difficulty,
          url: article.url,
          features: article.features,
        }
      };
      addLesson(lesson);

      const languageNote = article.contentTranslation ? ' (translated from English)' : ' (original Spanish)';
      setSuccess(`Successfully uploaded article: "${article.title}"${languageNote}`);
      setUrl(''); // Clear the input

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload article');
    } finally {
      setIsUploading(false);
    }
  };

  // Start learning this article immediately
  const startLearning = () => {
    if (!uploadedArticle) return;

    // Find the lesson we just created
    const lessons = useLearningStore.getState().lessons;
    const articleLesson = lessons.find(
      lesson => lesson.type === 'article' && lesson.article?.id === uploadedArticle.id
    );

    if (articleLesson) {
      setCurrentLesson(articleLesson);
      router.push('/learn');
    }
  };

  const handleReset = () => {
    setUrl('');
    setUploadedArticle(null);
    setVerification(null);
    setDiscovery(null);
    setError(null);
    setSuccess(null);
  };

  const verificationStatus = verification ? getArticleVerificationStatus(verification) : null;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">
          📰 Upload Any Article
        </h2>
        
        <p className="text-gray-600 mb-8">
          Upload any article (English or Spanish) to discover similar content and expand your vocabulary. English articles will be automatically translated to Spanish for learning.
        </p>

        {/* Upload Form */}
        <div className="mb-8">
          <div className="space-y-4">
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                Article URL
              </label>
              <div className="flex space-x-4">
                <input
                  type="url"
                  id="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://elpais.com/tecnologia/smartphones-espana.html"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleUpload}
                  disabled={isUploading || !url.trim()}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUploading ? 'Uploading...' : 'Upload Article'}
                </button>
              </div>
            </div>
            
            {/* Example URLs */}
            <div className="text-sm text-gray-600">
              <p className="mb-2">Try these example URLs (both English and Spanish work):</p>
              <div className="space-y-1">
                <button
                  onClick={() => setUrl('https://elpais.com/tecnologia/')}
                  className="text-blue-600 hover:text-blue-800 underline mr-4"
                >
                  El País - Technology (Spanish)
                </button>
                <button
                  onClick={() => setUrl('https://www.bbc.com/mundo')}
                  className="text-blue-600 hover:text-blue-800 underline mr-4"
                >
                  BBC Mundo (Spanish)
                </button>
                <button
                  onClick={() => setUrl('https://www.espn.com/nba/')}
                  className="text-blue-600 hover:text-blue-800 underline mr-4"
                >
                  ESPN NBA (English → Spanish)
                </button>
                <button
                  onClick={() => setUrl('https://www.cnn.com')}
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  CNN (English → Spanish)
                </button>
              </div>
              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                <p className="text-green-800 text-xs">
                  <strong>✨ New:</strong> Both English and Spanish articles are supported! English articles will be automatically translated to Spanish for learning.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <span className="text-red-500 text-xl mr-3">❌</span>
              <div>
                <h3 className="text-red-800 font-semibold">Upload Failed</h3>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <span className="text-green-500 text-xl mr-3">✅</span>
              <div>
                <h3 className="text-green-800 font-semibold">Upload Successful</h3>
                <p className="text-green-700">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* Uploaded Article Results */}
        {uploadedArticle && verification && (
          <div className="space-y-6">
            {/* Article Verification */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Article Verification</h3>
              
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">{uploadedArticle.title}</h4>
                <div className={`flex items-center space-x-2 ${
                  verificationStatus?.color === 'green' ? 'text-green-600' :
                  verificationStatus?.color === 'yellow' ? 'text-yellow-600' :
                  verificationStatus?.color === 'orange' ? 'text-orange-600' :
                  'text-red-600'
                }`}>
                  <span className="text-2xl">{verificationStatus?.icon}</span>
                  <span className="font-semibold">{verificationStatus?.message}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Source</div>
                  <div className="font-semibold">{verification.source}</div>
                </div>
                <div className="bg-white p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Credibility</div>
                  <div className="font-semibold">{verification.credibilityScore}/100</div>
                </div>
                <div className="bg-white p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Topic</div>
                  <div className="font-semibold">{verification.metadata.topic}</div>
                </div>
                <div className="bg-white p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Difficulty</div>
                  <div className="font-semibold">{verification.metadata.difficulty}/5</div>
                </div>
              </div>
            </div>

            {/* Similar Articles */}
            {discovery && discovery.similarArticles.length > 0 && (
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Similar Articles Found ({discovery.similarArticles.length})
                </h3>
                
                <div className="space-y-4">
                  {discovery.similarArticles.slice(0, 3).map((similar, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{similar.article.title}</h4>
                        <div className="flex items-center space-x-2">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
                            {similar.similarityScore}% similar
                          </span>
                          <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-sm">
                            {similar.matchType}
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        Source: {similar.article.source} • Topic: {similar.article.topic} • Difficulty: {similar.article.difficulty}/5
                      </div>
                      
                      <div className="text-sm text-gray-700 mb-2">
                        {similar.article.content.substring(0, 150)}...
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {similar.similarityReasons.map((reason, reasonIndex) => (
                          <span key={reasonIndex} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {discovery && discovery.recommendations.length > 0 && (
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Recommendations</h3>
                
                <div className="space-y-3">
                  {discovery.recommendations.map((rec, index) => (
                    <div key={index} className="bg-yellow-50 p-4 rounded-lg">
                      <div className="font-semibold text-gray-900 mb-1">
                        {rec.topic} • Difficulty {rec.difficulty}/5 • {rec.style} style
                      </div>
                      <div className="text-sm text-gray-700">{rec.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Article Content Preview */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Article Content</h3>
              <div className="bg-white p-4 rounded-lg max-h-96 overflow-y-auto">
                <TranslatableText
                  text={uploadedArticle.content}
                  className="prose max-w-none"
                  textClassName="text-gray-800 leading-relaxed"
                  helperText="Click any Spanish word to see its translation and add it to your vocabulary"
                  lessonId={uploadedArticle.id}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={startLearning}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-lg transition-colors shadow-lg flex items-center justify-center gap-2"
              >
                <span className="text-2xl">📖</span>
                <span>Start Learning Now</span>
              </button>

              <button
                onClick={handleReset}
                className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-4 px-6 rounded-lg transition-colors shadow-lg flex items-center justify-center gap-2"
              >
                <span className="text-2xl">↻</span>
                <span>Upload Another</span>
              </button>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
              <p className="text-green-800 text-sm">
                <strong>✅ Article saved!</strong> This article has been added to your lessons. You can also find it in "My Lessons" to read later.
              </p>
            </div>
          </div>
        )}

        {/* Instructions */}
        {!uploadedArticle && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-3">How to Use</h3>
            <div className="space-y-2 text-sm text-blue-700">
              <p>1. <strong>Find any article</strong> from any website (English or Spanish news, blogs, etc.)</p>
              <p>2. <strong>Copy the URL</strong> and paste it in the input field above</p>
              <p>3. <strong>Click "Upload Article"</strong> to analyze and translate if needed</p>
              <p>4. <strong>View verification status</strong> to see if it's from a trusted source</p>
              <p>5. <strong>Discover similar articles</strong> based on your preferences</p>
              <p>6. <strong>Learn from translated content</strong> if the article was in English</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
