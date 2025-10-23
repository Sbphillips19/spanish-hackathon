'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useLearningStore } from '@/lib/store';

export default function Navigation() {
  const router = useRouter();
  const profile = useLearningStore((state) => state.profile);

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => router.push('/learn')}
              className="text-gray-700 hover:text-gray-900 font-semibold"
            >
              🎯 Learn
            </button>
            <button
              onClick={() => router.push('/upload-simple')}
              className="text-gray-700 hover:text-gray-900 font-semibold"
            >
              📰 Upload Article
            </button>
            <button
              onClick={() => router.push('/dashboard')}
              className="text-gray-700 hover:text-gray-900 font-semibold"
            >
              📊 Dashboard
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            {profile && (
              <>
                <span className="text-sm text-gray-600">Welcome, {profile.name}</span>
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {profile.name.charAt(0)}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
