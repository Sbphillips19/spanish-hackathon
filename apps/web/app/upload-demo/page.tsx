'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function UploadDemoPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/learn')}
                className="text-gray-600 hover:text-gray-900 flex items-center space-x-2"
              >
                <span>←</span>
                <span>Back to Learning</span>
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Article Upload Demo</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              📰 How to Upload Spanish Articles
            </h2>
            
            <div className="space-y-8">
              {/* Step 1 */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Find a Spanish Article</h3>
                  <p className="text-gray-600 mb-4">
                    Go to any Spanish website and find an article you want to learn from. Here are some great sources:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">News Sources</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• <a href="https://elpais.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">El País</a> - General news</li>
                        <li>• <a href="https://www.bbc.com/mundo" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">BBC Mundo</a> - International news</li>
                        <li>• <a href="https://www.elmundo.es" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">El Mundo</a> - Spanish news</li>
                      </ul>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Other Sources</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• <a href="https://www.marca.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Marca</a> - Sports</li>
                        <li>• <a href="https://verne.elpais.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Verne</a> - Lifestyle</li>
                        <li>• <a href="https://www.univision.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Univisión</a> - Entertainment</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Copy the Article URL</h3>
                  <p className="text-gray-600 mb-4">
                    Copy the URL of the article you want to upload. Make sure it's a direct link to the article, not the homepage.
                  </p>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Example URLs:</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="font-mono bg-white p-2 rounded border">
                        https://elpais.com/tecnologia/2024/01/15/smartphones-espana.html
                      </div>
                      <div className="font-mono bg-white p-2 rounded border">
                        https://www.bbc.com/mundo/noticias/2024/01/tecnologia-ia
                      </div>
                      <div className="font-mono bg-white p-2 rounded border">
                        https://www.marca.com/futbol/2024/01/15/real-madrid-barcelona.html
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Upload to the System</h3>
                  <p className="text-gray-600 mb-4">
                    Paste the URL into our upload system and click "Upload Article". The system will:
                  </p>
                  <ul className="list-disc list-inside text-gray-600 space-y-2 mb-4">
                    <li>Fetch the article content from the URL</li>
                    <li>Extract the title and main content</li>
                    <li>Analyze the article features (length, tone, style)</li>
                    <li>Determine the topic and difficulty level</li>
                    <li>Verify the source credibility</li>
                    <li>Find similar articles in our database</li>
                  </ul>
                  <button
                    onClick={() => router.push('/upload-simple')}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    📰 Try Upload Now
                  </button>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">View Results</h3>
                  <p className="text-gray-600 mb-4">
                    After uploading, you'll see:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-900 mb-2">✅ Verification Status</h4>
                      <p className="text-sm text-green-700">
                        Whether the article is from a trusted source and its credibility score
                      </p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-2">🔍 Similar Articles</h4>
                      <p className="text-sm text-blue-700">
                        Articles with similar topics, difficulty, or style that you might like
                      </p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-purple-900 mb-2">📊 Article Analysis</h4>
                      <p className="text-sm text-purple-700">
                        Topic, difficulty level, reading time, and other metadata
                      </p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-orange-900 mb-2">💡 Recommendations</h4>
                      <p className="text-sm text-orange-700">
                        Suggestions for similar content based on your preferences
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Benefits */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">🎯 Why Upload Articles?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">For Learning</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Learn from real Spanish content</li>
                      <li>• Discover articles at your level</li>
                      <li>• Find content on topics you love</li>
                      <li>• Build vocabulary from authentic sources</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">For the System</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Learns your preferences</li>
                      <li>• Suggests better content</li>
                      <li>• Adapts to your interests</li>
                      <li>• Improves recommendations</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* CTA */}
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Try It?</h3>
                <p className="text-gray-600 mb-6">
                  Upload your first Spanish article and discover similar content tailored to your interests!
                </p>
                <button
                  onClick={() => router.push('/upload-simple')}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-4 px-8 rounded-lg transition-all transform hover:scale-105 shadow-lg"
                >
                  📰 Start Uploading Articles
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
