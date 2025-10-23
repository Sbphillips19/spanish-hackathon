'use client';

import React, { useState, useEffect } from 'react';
import { 
  uploadArticleFromUrl, 
  generateArticleDiscovery,
  type UploadedArticle,
  type ArticleDiscovery 
} from '@/lib/articleUploadAndDiscovery';
import { 
  verifyArticleAuthenticity, 
  getArticleVerificationStatus,
  getVerifiedSources,
  type ArticleVerification 
} from '@/lib/articleVerification';
import type { UserProfile, LearningPreferences, Article } from '@/lib/types';

interface ArticleUploadAndVerificationProps {
  userProfile: UserProfile;
  preferences: LearningPreferences;
  existingArticles: Article[];
  onArticleUploaded?: (uploadedArticle: UploadedArticle) => void;
  onSimilarArticlesFound?: (discovery: ArticleDiscovery) => void;
}

export default function ArticleUploadAndVerification({
  userProfile,
  preferences,
  existingArticles,
  onArticleUploaded,
  onSimilarArticlesFound
}: ArticleUploadAndVerificationProps) {
  const [url, setUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedArticle, setUploadedArticle] = useState<UploadedArticle | null>(null);
  const [verification, setVerification] = useState<ArticleVerification | null>(null);
  const [discovery, setDiscovery] = useState<ArticleDiscovery | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'verification' | 'discovery'>('upload');

  const handleUpload = async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const article = await uploadArticleFromUrl(url, userProfile, preferences);
      setUploadedArticle(article);
      
      // Verify article authenticity
      const articleVerification = verifyArticleAuthenticity({
        id: article.id,
        title: article.title,
        titleTranslation: '',
        content: article.content,
        contentTranslation: '',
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
      
      // Call callbacks
      if (onArticleUploaded) {
        onArticleUploaded(article);
      }
      if (onSimilarArticlesFound) {
        onSimilarArticlesFound(articleDiscovery);
      }
      
      setActiveTab('verification');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload article');
    } finally {
      setIsUploading(false);
    }
  };

  const verifiedSources = getVerifiedSources();
  const verificationStatus = verification ? getArticleVerificationStatus(verification) : null;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">
          📰 Article Upload & Verification
        </h2>
        
        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {[
              { id: 'upload', label: '📤 Upload Article', icon: '📤' },
              { id: 'verification', label: '✅ Verification', icon: '✅' },
              { id: 'discovery', label: '🔍 Similar Articles', icon: '🔍' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Upload Article from URL</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                    Article URL
                  </label>
                  <input
                    type="url"
                    id="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/article"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <button
                  onClick={handleUpload}
                  disabled={isUploading || !url.trim()}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isUploading ? 'Uploading...' : 'Upload Article'}
                </button>
                
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="text-red-800">{error}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Verified Sources */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Verified Spanish Sources</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {verifiedSources.map((source, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">{source.name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        source.credibility === 'high' ? 'bg-green-100 text-green-800' :
                        source.credibility === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {source.credibility} credibility
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div>Category: {source.category}</div>
                      <div>Language: {source.language}</div>
                      <div>URL: <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{source.url}</a></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Verification Tab */}
        {activeTab === 'verification' && uploadedArticle && verification && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Article Verification</h3>
              
              <div className="bg-gray-50 p-6 rounded-lg">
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
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Source</div>
                    <div className="font-semibold">{verification.source}</div>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Credibility</div>
                    <div className="font-semibold">{verification.credibilityScore}/100</div>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Method</div>
                    <div className="font-semibold">{verification.verificationMethod}</div>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Word Count</div>
                    <div className="font-semibold">{verification.metadata.wordCount}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Reading Level</div>
                    <div className="font-semibold">{verification.metadata.readingLevel}</div>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Topic</div>
                    <div className="font-semibold">{verification.metadata.topic}</div>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Difficulty</div>
                    <div className="font-semibold">{verification.metadata.difficulty}/5</div>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Language</div>
                    <div className="font-semibold">{verification.metadata.language}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Article Content Preview */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Article Content</h3>
              <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                <div className="text-sm text-gray-700 whitespace-pre-wrap">
                  {uploadedArticle.content}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Discovery Tab */}
        {activeTab === 'discovery' && discovery && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Similar Articles Found</h3>
              
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Your Preferences</h4>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-2">Liked Features:</div>
                      <div className="flex flex-wrap gap-2">
                        {discovery.userPreferences.likedFeatures.map((feature, index) => (
                          <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-2">Optimal Difficulty:</div>
                      <div className="text-lg font-semibold text-blue-600">
                        {discovery.userPreferences.optimalDifficulty}/5
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Similar Articles */}
              <div className="space-y-4">
                {discovery.similarArticles.map((similar, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg">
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
                      {similar.article.content.substring(0, 200)}...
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

              {/* Recommendations */}
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Recommendations</h4>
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
