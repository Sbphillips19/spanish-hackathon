import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import type { UserProfile, LearningPreferences } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { profile, preferences, existingFlashcards } = await request.json() as {
      profile: UserProfile;
      preferences: LearningPreferences;
      existingFlashcards?: string[];
    };

    // Pick a topic the user loves or one of their interests
    const topic = preferences.likedTopics.length > 0
      ? preferences.likedTopics[Math.floor(Math.random() * preferences.likedTopics.length)]
      : profile.interests[Math.floor(Math.random() * profile.interests.length)];

    const seenWords = Array.isArray(existingFlashcards)
      ? Array.from(
        new Set(
          existingFlashcards
            .map((word) => (typeof word === 'string' ? word.trim().toLowerCase() : ''))
            .filter(Boolean),
        ),
      )
      : [];
    const avoidList = seenWords.slice(-80); // keep prompt concise

    const avoidanceInstructions = avoidList.length > 0
      ? `Avoid repeating any of these Spanish words/phrases the learner has already studied:
- ${avoidList.join('\n- ')}

If you accidentally repeat one, replace it with a different, still beginner-friendly option.`
      : 'Make sure each flashcard teaches a distinct new Spanish word or phrase.';

    const systemPrompt = `You are creating Spanish flashcards for ${profile.name}.

Topic: ${topic}

Create 8-10 flashcard pairs for essential Spanish words/phrases related to "${topic}".

${avoidanceInstructions}

Each flashcard should be:
- Practical and useful
- Appropriate for beginners
- Something they'd actually say in conversation

CRITICAL: The "spanish" field MUST be in Spanish. Only "english" field should be in English.

Respond in JSON format:
{
  "flashcards": [
    {
      "spanish": "Spanish word or short phrase (MUST BE IN SPANISH)",
      "english": "English translation",
      "topic": "${topic}"
    }
  ],
  "aiMessage": "Brief friendly message about practicing these flashcards"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Create flashcards about ${topic}.` }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const data = JSON.parse(completion.choices[0].message.content || '{}') as {
      flashcards?: Array<{ spanish: string; english: string; topic: string }>;
      aiMessage?: string;
    };

    // Add spaced repetition fields
    const now = new Date();
    const flashcardsWithSR = (data.flashcards ?? []).map((card, index) => ({
      id: `${Date.now()}-${index}`,
      spanish: card.spanish,
      english: card.english,
      topic: card.topic,
      nextReview: now,
      interval: 1,
      easeFactor: 2.5,
      reviewCount: 0,
    }));

    return NextResponse.json({
      flashcards: flashcardsWithSR,
      aiMessage: data.aiMessage,
    });
  } catch (error) {
    console.error('Error generating flashcards:', error);
    return NextResponse.json(
      { error: 'Failed to generate flashcards' },
      { status: 500 }
    );
  }
}
