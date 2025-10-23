import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import type { UserProfile, LearningPreferences, TeachingStrategy, Lesson, FeedbackEvent } from '@/lib/types';
import { determineOptimalDifficulty } from '@/lib/curriculumLearning';
import { validateLessonLanguage } from '@/lib/languageValidation';

export async function POST(request: NextRequest) {
  try {
    const { profile, preferences, teachingStrategy, lessons, feedback } = await request.json() as {
      profile: UserProfile;
      preferences: LearningPreferences;
      teachingStrategy?: TeachingStrategy;
      lessons?: Lesson[];
      feedback?: FeedbackEvent[];
    };

    // Determine optimal difficulty using curriculum learning
    const optimalDifficulty = lessons && feedback
      ? determineOptimalDifficulty(lessons, feedback)
      : { targetDifficulty: 2, reason: 'Starting at beginner level', confidence: 0.5, adjustmentType: 'maintain' as const };

    // Build context about what the user likes/dislikes
    const likedTopics = preferences.likedTopics.length > 0
      ? `They've loved lessons about: ${preferences.likedTopics.join(', ')}.`
      : '';
    const dislikedTopics = preferences.dislikedTopics.length > 0
      ? `They didn't enjoy lessons about: ${preferences.dislikedTopics.join(', ')}.`
      : '';

    // AI self-awareness about its strategy
    const strategyContext = teachingStrategy ? `
MY CURRENT TEACHING STRATEGY:
- Difficulty trend: ${teachingStrategy.difficultyTrend}
- Focus topics: ${teachingStrategy.focusTopics.join(', ') || 'none yet'}
- Avoid topics: ${teachingStrategy.avoidTopics.join(', ') || 'none yet'}
- Last updated: ${new Date(teachingStrategy.lastUpdated).toLocaleString()}

CURRICULUM LEARNING RECOMMENDATION:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}
- Adjustment: ${optimalDifficulty.adjustmentType}
- Confidence: ${Math.round(optimalDifficulty.confidence * 100)}%

I'm actively learning what works for ${profile.name} and adjusting my approach based on their performance.
` : `
CURRICULUM LEARNING RECOMMENDATION:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}
`;

    const systemPrompt = `You are a SELF-IMPROVING Spanish teacher who learns and adapts.

You're not just teaching Spanish - you're LEARNING about ${profile.name} and constantly improving your teaching strategy.

${profile.name}'s interests: ${profile.interests.join(', ')}
${likedTopics}
${dislikedTopics}

${strategyContext}

Create a SHORT lesson IN SPANISH (2-3 sentences) that:
1. **MUST be written entirely in Spanish** (the content field)
2. Relates to their interests (prioritize liked topics!)
3. Uses difficulty level ${optimalDifficulty.targetDifficulty}/5 (${optimalDifficulty.reason})
4. Teaches practical vocabulary or phrases they'd actually use
5. Reflects your evolving understanding of what works for them

CRITICAL: The "content" field MUST be in Spanish. Only the "translation" field should be in English.

Difficulty Guide:
- Level 1: Very basic vocabulary, present tense, simple sentences
- Level 2: Common phrases, basic conjugations, short sentences
- Level 3: Multiple tenses, compound sentences, intermediate vocabulary
- Level 4: Complex grammar, idioms, longer passages
- Level 5: Advanced vocabulary, subjunctive mood, nuanced expressions

Also include:
- A natural English translation
- A META-AWARE message explaining:
  * WHY you chose this topic for them
  * HOW you're adapting based on their feedback
  * What curriculum adjustments you're making (${optimalDifficulty.adjustmentType})
  * What you're learning about their preferences

Be self-reflective and show that you're actively improving!

Respond in JSON format:
{
  "content": "Spanish lesson text here",
  "translation": "English translation",
  "topic": "which interest this relates to",
  "type": "vocab/grammar/conversation/story/cultural",
  "difficulty": ${optimalDifficulty.targetDifficulty},
  "aiMessage": "Meta-aware message showing you're learning and adapting"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Create a new personalized Spanish lesson for ${profile.name}.` }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.8,
    });

    const lessonData = JSON.parse(completion.choices[0].message.content || '{}');

    // Validate and fix language if AI returned English instead of Spanish
    const validated = validateLessonLanguage({
      content: lessonData.content,
      translation: lessonData.translation,
    });

    if (validated.wasSwapped) {
      console.warn('🔄 Lesson language was swapped - AI returned English in content field');
    }

    return NextResponse.json({
      lesson: {
        ...lessonData,
        content: validated.content,
        translation: validated.translation,
      },
      aiMessage: lessonData.aiMessage,
    });
  } catch (error) {
    console.error('Error generating lesson:', error);
    return NextResponse.json(
      { error: 'Failed to generate lesson' },
      { status: 500 }
    );
  }
}
