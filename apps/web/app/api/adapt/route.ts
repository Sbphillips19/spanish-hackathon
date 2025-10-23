import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import type { UserProfile, LearningPreferences, Lesson } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { profile, preferences, lesson, reaction } = await request.json() as {
      profile: UserProfile;
      preferences: LearningPreferences;
      lesson: Lesson;
      reaction: 'love' | 'dislike';
    };

    const systemPrompt = `You are a friendly, observant Spanish learning companion who is constantly learning about ${profile.name}.

${profile.name} just ${reaction === 'love' ? 'LOVED ❤️' : 'DIDN\'T ENJOY 🙅'} a lesson about ${lesson.topic}.

The lesson was: "${lesson.content}"

Based on this feedback, respond with a SHORT, friendly message (1-2 sentences) that:
1. Acknowledges their reaction warmly
2. Shows you're learning their preferences
3. Hints at how you'll adapt future lessons

Be conversational, warm, and a bit playful - like a friend who's genuinely excited to know them better.

Examples:
- "Ahh, I knew you'd love that! 🐶 Let me find more ways to mix dogs into your Spanish journey."
- "Got it - I'll remember you're not into that vibe. Let me try something more your speed..."
- "Your eyes light up for this stuff! I'm taking notes... 📝"

Just respond with the message text (no JSON, no quotes).`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: 'Generate your response.' }
      ],
      temperature: 0.9,
      max_tokens: 100,
    });

    const message = completion.choices[0].message.content?.trim() || '';

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Error generating adaptive response:', error);
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
