'use client';

import React, { useState, useEffect } from 'react';
import ArticleUploadAndVerification from './ArticleUploadAndVerification';
import { getVerifiedSources, getSourceCredibility, isSourceVerified } from '@/lib/articleVerification';
import { getTrulyFreshWords, generateFreshVocabularyContent } from '@/lib/selfImprovingVocabulary';
import { createPersonalizedSession, trackLearningProgress } from '@/lib/enhancedFlashcardSystem';
import type { UserProfile, LearningPreferences, Article, UploadedArticle, ArticleDiscovery } from '@/lib/types';

interface CompleteArticleSystemProps {
  userProfile: UserProfile;
  preferences: LearningPreferences;
  existingArticles: Article[];
}

export default function CompleteArticleSystem({
  userProfile,
  preferences,
  existingArticles
}: CompleteArticleSystemProps) {
  const [activeTab, setActiveTab] = useState<'verification' | 'upload' | 'discovery' | 'learning'>('verification');
  const [systemStats, setSystemStats] = useState<any>(null);
  const [learningProgress, setLearningProgress] = useState<any>(null);
  const [uploadedArticles, setUploadedArticles] = useState<UploadedArticle[]>([]);
  const [discoveries, setDiscoveries] = useState<ArticleDiscovery[]>([]);

  // Load system statistics on mount
  useEffect(() => {
    const loadSystemStats = async () => {
      try {
        const verifiedSources = getVerifiedSources();
        const progress = trackLearningProgress();
        
        setSystemStats({
          verifiedSources: verifiedSources.length,
          highCredibilitySources: verifiedSources.filter(s => s.credibility === 'high').length,
          mediumCredibilitySources: verifiedSources.filter(s => s.credibility === 'medium').length,
          lowCredibilitySources: verifiedSources.filter(s => s.credibility === 'low').length,
          totalArticles: existingArticles.length,
          uploadedArticles: uploadedArticles.length,
          discoveries: discoveries.length,
        });
        
        setLearningProgress(progress);
      } catch (error) {
        console.error('Error loading system stats:', error);
      }
    };

    loadSystemStats();
  }, [existingArticles, uploadedArticles, discoveries]);

  const handleArticleUploaded = (uploadedArticle: UploadedArticle) => {
    setUploadedArticles(prev => [...prev, uploadedArticle]);
  };

  const handleSimilarArticlesFound = (discovery: ArticleDiscovery) => {
    setDiscoveries(prev => [...prev, discovery]);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          📰 Complete Article System
        </h1>
        
        <p className="text-xl text-gray-600 mb-8">
          Verify real articles, upload your own content, and discover similar articles for personalized learning.
        </p>
        
        {/* System Statistics */}
        {systemStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{systemStats.verifiedSources}</div>
              <div className="text-sm text-gray-600">Verified Sources</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">{systemStats.highCredibilitySources}</div>
              <div className="text-sm text-gray-600">High Credibility</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600">{systemStats.totalArticles}</div>
              <div className="text-sm text-gray-600">Total Articles</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-orange-600">{systemStats.uploadedArticles}</div>
              <div className="text-sm text-gray-600">Uploaded Articles</div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {[
              { id: 'verification', label: '🔍 Article Verification', icon: '🔍' },
              { id: 'upload', label: '📤 Upload Articles', icon: '📤' },
              { id: 'discovery', label: '🎯 Similar Discovery', icon: '🎯' },
              { id: 'learning', label: '📚 Learning System', icon: '📚' },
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

        {/* Tab Content */}
        {activeTab === 'verification' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Article Verification System</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Verified Sources</h3>
                  <div className="space-y-3">
                    {getVerifiedSources().map((source, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg">
                        <div>
                          <div className="font-semibold text-gray-900">{source.name}</div>
                          <div className="text-sm text-gray-600">{source.category} • {source.language}</div>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs ${
                          source.credibility === 'high' ? 'bg-green-100 text-green-800' :
                          source.credibility === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {source.credibility} credibility
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Verification Methods</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">📡</span>
                      <div>
                        <div className="font-semibold text-gray-900">RSS Feed Verification</div>
                        <div className="text-sm text-gray-600">Real-time verification from news feeds</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🔗</span>
                      <div>
                        <div className="font-semibold text-gray-900">URL Validation</div>
                        <div className="text-sm text-gray-600">Validates URLs from trusted domains</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">✅</span>
                      <div>
                        <div className="font-semibold text-gray-900">Curated Content</div>
                        <div className="text-sm text-gray-600">Manually verified high-quality articles</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🏆</span>
                      <div>
                        <div className="font-semibold text-gray-900">Source Credibility</div>
                        <div className="text-sm text-gray-600">Based on established news source reputation</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <ArticleUploadAndVerification
            userProfile={userProfile}
            preferences={preferences}
            existingArticles={existingArticles}
            onArticleUploaded={handleArticleUploaded}
            onSimilarArticlesFound={handleSimilarArticlesFound}
          />
        )}

        {activeTab === 'discovery' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Similar Article Discovery</h2>
              
              {discoveries.length > 0 ? (
                <div className="space-y-4">
                  {discoveries.map((discovery, index) => (
                    <div key={index} className="bg-gray-50 p-6 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {discovery.uploadedArticle.title}
                        </h3>
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                          {discovery.similarArticles.length} similar articles found
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <div className="text-sm text-gray-600 mb-2">Your Preferences:</div>
                          <div className="flex flex-wrap gap-2">
                            {discovery.userPreferences.likedFeatures.map((feature, featureIndex) => (
                              <span key={featureIndex} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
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
                      
                      <div className="space-y-3">
                        <h4 className="font-semibold text-gray-800">Similar Articles:</h4>
                        {discovery.similarArticles.slice(0, 3).map((similar, similarIndex) => (
                          <div key={similarIndex} className="bg-white p-4 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-semibold text-gray-900">{similar.article.title}</h5>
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
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Discoveries Yet</h3>
                  <p className="text-gray-600 mb-4">Upload some articles to discover similar content!</p>
                  <button
                    onClick={() => setActiveTab('upload')}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
                  >
                    Upload Articles
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'learning' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Learning System Integration</h2>
              
              {learningProgress && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">{learningProgress.totalWordsLearned}</div>
                    <div className="text-sm text-gray-600">Words Learned</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">{learningProgress.wordsThisWeek}</div>
                    <div className="text-sm text-gray-600">This Week</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-purple-600">{Math.round(learningProgress.masteryRate * 100)}%</div>
                    <div className="text-sm text-gray-600">Mastery Rate</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-orange-600">{learningProgress.vocabularySize}</div>
                    <div className="text-sm text-gray-600">Vocabulary Size</div>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">System Integration</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🔍</span>
                      <div>
                        <div className="font-semibold text-gray-900">Article Verification</div>
                        <div className="text-sm text-gray-600">Ensures only real Spanish content</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">📤</span>
                      <div>
                        <div className="font-semibold text-gray-900">Article Upload</div>
                        <div className="text-sm text-gray-600">Users can add their own content</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🎯</span>
                      <div>
                        <div className="font-semibold text-gray-900">Similar Discovery</div>
                        <div className="text-sm text-gray-600">Finds related articles automatically</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🧠</span>
                      <div>
                        <div className="font-semibold text-gray-900">Preference Learning</div>
                        <div className="text-sm text-gray-600">System learns from user behavior</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Learning Benefits</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">✅</span>
                      <div>
                        <div className="font-semibold text-gray-900">Real Content Only</div>
                        <div className="text-sm text-gray-600">Never AI-generated articles</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🎯</span>
                      <div>
                        <div className="font-semibold text-gray-900">Personalized Learning</div>
                        <div className="text-sm text-gray-600">Content tailored to your interests</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">📈</span>
                      <div>
                        <div className="font-semibold text-gray-900">Continuous Growth</div>
                        <div className="text-sm text-gray-600">Always new, relevant content</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🔒</span>
                      <div>
                        <div className="font-semibold text-gray-900">Trusted Sources</div>
                        <div className="text-sm text-gray-600">Verified Spanish news sources</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
