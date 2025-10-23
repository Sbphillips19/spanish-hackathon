import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import type {
  FeedbackEvent,
  LearningPreferences,
  Lesson,
  UserProfile,
  VocabularyGap,
  WordClickEvent,
  VocabWord,
} from '@/lib/types';
import {
  computeTopicPerformance,
  getRecentWordClicks,
  getTopVocabularyGaps,
  rankTopicsByExperience,
} from '@/lib/experienceSignals';
import { validateVocabWord } from '@/lib/languageValidation';

export async function POST(request: NextRequest) {
  try {
    const {
      profile,
      preferences,
      lessons = [],
      feedback = [],
      vocabularyGaps = {},
      wordClicks = [],
      existingVocabWords = [],
      recentVocabHistory = [],
    } = await request.json() as {
      profile: UserProfile;
      preferences: LearningPreferences;
      lessons?: Lesson[];
      feedback?: FeedbackEvent[];
      vocabularyGaps?: Record<string, VocabularyGap>;
      wordClicks?: WordClickEvent[];
      existingVocabWords?: string[];
      recentVocabHistory?: { topic: string; words: string[] }[];
    };

    const normalizedExistingWords = new Set(
      existingVocabWords.map((word) => word.toLowerCase().trim())
    );

    const recentHistorySection = recentVocabHistory.length
      ? recentVocabHistory
          .map((entry) => `${entry.topic}: ${entry.words.join(', ')}`)
          .join('\n- ')
      : 'No prior vocabulary lists yet';

    const topicPerformance = computeTopicPerformance(lessons, feedback);
    const rankedTopics = rankTopicsByExperience({
      interests: profile.interests,
      preferences,
      topicPerformance,
      explorationBias: 0.3,
    });

    const primaryTopic =
      rankedTopics[0] ||
      preferences.likedTopics[0] ||
      profile.interests[0];

    const explorationTopic = rankedTopics.find((topic) => {
      if (topic === primaryTopic) return false;
      const stats = topicPerformance[topic];
      return (stats?.total ?? 0) < 1;
    });

    const topicInsights = Object.values(topicPerformance)
      .filter(stat => stat.total > 0)
      .sort((a, b) => b.recencyScore - a.recencyScore)
      .slice(0, 3)
      .map(stat =>
        `${stat.topic}: ${Math.round(stat.successRate * 100)}% success (${stat.loves}/${stat.total})`
      );

    const topGaps = getTopVocabularyGaps(vocabularyGaps, 5);
    const gapLines = topGaps.map(
      gap =>
        `${gap.spanish} (${gap.english}) — clicked ${gap.clickCount}x${gap.contexts.length ? ` | contexts: ${gap.contexts.join(' / ')}` : ''}`
    );

    const recentClicks = getRecentWordClicks(wordClicks, 5)
      .filter(click => !topGaps.find(gap => gap.spanish.toLowerCase() === click.spanish.toLowerCase()))
      .map(click => `${click.spanish} (${click.english}) from lesson ${click.lessonId}`);

    const systemPrompt = `You are creating a personalized Spanish vocabulary list for ${profile.name}.

PRIMARY TOPIC FOCUS: ${primaryTopic}
${explorationTopic ? `EXPLORATION TARGET: ${explorationTopic} (introduce lightly if it supports growth)\n` : ''}

RECENT TOPIC PERFORMANCE SIGNALS:
- ${topicInsights.join('\n- ') || 'Insufficient feedback data yet'}

VOCABULARY GAPS TO REINFORCE (user struggled with these words):
- ${gapLines.join('\n- ') || 'None surfaced yet'}

RECENT WORD LOOKUPS SHOWING CURIOSITY:
- ${recentClicks.join('\n- ') || 'No additional word lookups yet'}

WORDS RECENTLY COVERED (avoid duplicates):
- ${recentHistorySection}

Preferred content length: ${preferences.preferredContentLength}

Create a list of 10-12 useful Spanish words/phrases related to "${primaryTopic}" that a beginner/intermediate learner would actually use in real life.
Blend in at least 2-3 entries that directly revisit the exact "Vocabulary gaps" terms so the learner can review them with fresh context.
Use the recent curiosity clicks to inspire supporting vocabulary or phrases when helpful.

For each word, provide:
1. **Spanish word/phrase** (MUST be in Spanish)
2. English translation
3. **A SHORT example sentence IN SPANISH** showing how to use it (MUST be in Spanish)
4. English translation of the example

CRITICAL: The "spanish" and "example" fields MUST be in Spanish. Only "english" and "exampleTranslation" should be in English.

Make it personal and practical for someone interested in ${primaryTopic}, and weave in gentle exploration of ${explorationTopic || 'adjacent topics'} only if it supports progress.

SELF-IMPROVEMENT CHECK-IN:
- Briefly note how the selected words respond to the learner's feedback/gaps.${gapLines.length > 0 ? ' Mention the reinforced words explicitly.' : ''}
- Celebrate any positive momentum from RECENT TOPIC PERFORMANCE if available.
- If gaps list was empty, describe how you'll gather better signals next time.

Respond in JSON format:
{
  "topic": "Main theme you focused on (likely ${primaryTopic})",
  "words": [
    {
      "spanish": "word",
      "english": "translation",
      "example": "Example sentence in Spanish.",
      "exampleTranslation": "Example sentence in English."
    }
  ],
  "aiMessage": "Friendly meta-aware message about how this list uses their experience data"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Create a vocabulary list about ${primaryTopic} for ${profile.name}.` }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.8,
    });

    const data = JSON.parse(completion.choices[0].message.content || '{}');

    const dedupedWords: VocabWord[] = [];
    const seen = new Set(normalizedExistingWords);

    for (const word of Array.isArray(data.words) ? data.words : []) {
      if (!word?.spanish) continue;

      // Validate and fix language
      const validated = validateVocabWord({
        spanish: word.spanish,
        english: word.english,
        example: word.example,
        exampleTranslation: word.exampleTranslation,
      });

      if (validated.wasSwapped) {
        console.warn(`🔄 Vocab word language was swapped: "${word.spanish}" -> "${validated.spanish}"`);
      }

      const normalized = validated.spanish.toLowerCase().trim();
      if (seen.has(normalized)) {
        continue;
      }
      seen.add(normalized);
      dedupedWords.push(validated);
    }

    if (dedupedWords.length === 0 && Array.isArray(data.words)) {
      dedupedWords.push(
        ...data.words
          .filter((word: VocabWord) => word?.spanish)
          .slice(0, 10)
      );
    }

    return NextResponse.json({
      vocabList: {
        id: Date.now().toString(),
        topic: data.topic ?? primaryTopic,
        words: dedupedWords,
      },
      aiMessage: data.aiMessage,
    });
  } catch (error) {
    console.error('Error generating vocab list:', error);
    return NextResponse.json(
      { error: 'Failed to generate vocab list' },
      { status: 500 }
    );
  }
}
