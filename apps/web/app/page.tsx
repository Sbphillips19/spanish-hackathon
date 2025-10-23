'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLearningStore } from '@/lib/store';

export default function Home() {
  const router = useRouter();
  const profile = useLearningStore((state) => state.profile);

  useEffect(() => {
    if (profile) {
      router.push('/learn');
    } else {
      router.push('/onboarding');
    }
  }, [profile, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-pink-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
        <p className="mt-4 text-zinc-600">Loading...</p>
      </div>
    </div>
  );
}
