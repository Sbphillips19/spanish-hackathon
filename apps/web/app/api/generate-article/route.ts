import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import type {
  UserProfile,
  LearningPreferences,
  LearningState,
} from '@/lib/types';
import { selectOptimalFeatures } from '@/lib/articleRecommendation';
import { selectBestRealArticle, getRandomRealArticle, analyzeArticleFeatures } from '@/lib/realArticles';
import { determineOptimalDifficulty } from '@/lib/curriculumLearning';
import { computeTopicPerformance, rankTopicsByExperience } from '@/lib/experienceSignals';
import { validateArticleLanguage } from '@/lib/languageValidation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as Partial<LearningState> & {
      profile: UserProfile;
      preferences: LearningPreferences;
    };

    const {
      profile,
      preferences,
      articlePreferences = {},
      lessons = [],
      feedback = [],
    } = body;

    const lessonHistory = lessons ?? [];
    const feedbackHistory = feedback ?? [];

    const topicPerformance = computeTopicPerformance(lessonHistory, feedbackHistory);

    const topicInsights = Object.values(topicPerformance)
      .filter(stat => stat.total > 0)
      .sort((a, b) => b.recencyScore - a.recencyScore)
      .slice(0, 3)
      .map(stat =>
        `${stat.topic}: ${Math.round(stat.successRate * 100)}% success (${stat.loves}/${stat.total})`
      );

    const explorationCandidate = rankTopicsByExperience({
      interests: profile.interests,
      preferences,
      topicPerformance,
      explorationBias: 0.35,
    }).find(topic => (topicPerformance[topic]?.total ?? 0) < 2);

    // Use Thompson Sampling to select optimal article features
    const optimalFeatures = selectOptimalFeatures(
      articlePreferences,
      profile,
      preferences,
      topicPerformance,
      lessonHistory.length
    );

    // Use Curriculum Learning to determine optimal difficulty
    const optimalDifficulty = lessons && feedback
      ? determineOptimalDifficulty(lessons, feedback)
      : { targetDifficulty: 2, reason: 'Starting at beginner level', confidence: 0.5, adjustmentType: 'maintain' as const };

    const topic = optimalFeatures.topic;

    // Try to find a real article that matches preferences
    let realArticle = selectBestRealArticle(topic, optimalFeatures, optimalDifficulty.targetDifficulty);

    // If no exact match, get a random article on the topic or any topic from interests
    if (!realArticle) {
      realArticle = getRandomRealArticle([topic, ...profile.interests]);
    }

    // If we have a real article, translate it and add meta-aware messaging
    if (realArticle) {
      // Translate the real article
      const translationPrompt = `You are translating a REAL Spanish article for ${profile.name}.

ARTICLE TO TRANSLATE:
Title: ${realArticle.title}
Content: ${realArticle.content}

Your task:
1. Translate the title to English
2. Translate the full content to English (natural, readable translation)
3. Explain WHY this article was selected using Thompson Sampling + Curriculum Learning

LEARNED PREFERENCES (Thompson Sampling):
- Preferred length: ${optimalFeatures.length}
- Preferred tone: ${optimalFeatures.tone}
- Preferred style: ${optimalFeatures.style}
- Topic: ${topic} (from ${Object.keys(articlePreferences).length} features analyzed)

CURRICULUM LEARNING:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}
- Current adjustment: ${optimalDifficulty.adjustmentType}

RECENT TOPIC PERFORMANCE SIGNALS:
- ${topicInsights.join('\n- ') || 'Insufficient data yet'}
${explorationCandidate ? `\nEXPLORATION TARGET: ${explorationCandidate} (high interest, low data)\n` : ''}

Respond with JSON:
{
  "titleTranslation": "English translation of title",
  "contentTranslation": "English translation of content",
  "aiMessage": "META-AWARE explanation: Why this REAL article was selected based on Thompson Sampling preferences (${optimalFeatures.length}, ${optimalFeatures.tone}, ${optimalFeatures.style}) and Curriculum Learning (level ${optimalDifficulty.targetDifficulty}). Mention it's a real article and the confidence level based on feature match. Reference exploration-exploitation tradeoff."
}`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: translationPrompt },
          { role: 'user', content: 'Translate this real article and explain the selection.' }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.5,
      });

      const translation = JSON.parse(completion.choices[0].message.content || '{}');

      // Combine real article with translation
      const data = {
        ...realArticle,
        titleTranslation: translation.titleTranslation,
        contentTranslation: translation.contentTranslation,
        aiMessage: translation.aiMessage,
        features: realArticle.features || analyzeArticleFeatures(realArticle.content, realArticle.difficulty),
      };

      // Validate language (real articles should already be in Spanish, but check anyway)
      const validated = validateArticleLanguage({
        title: data.title,
        titleTranslation: data.titleTranslation,
        content: data.content,
        contentTranslation: data.contentTranslation,
      });

      if (validated.wasSwapped) {
        console.warn('🔄 Real article language was swapped - content may have been mislabeled');
      }

      return NextResponse.json({
        article: {
          id: Date.now().toString(),
          ...data,
          title: validated.title,
          titleTranslation: validated.titleTranslation,
          content: validated.content,
          contentTranslation: validated.contentTranslation,
        },
        aiMessage: data.aiMessage,
      });
    }

    // Fallback: Generate article if no real article found
    const systemPrompt = `You are a SELF-IMPROVING Spanish news curator for ${profile.name}.

LEARNED PREFERENCES (Thompson Sampling):
- Length: ${optimalFeatures.length}
- Tone: ${optimalFeatures.tone}
- Style: ${optimalFeatures.style}
- Topic: ${topic}

CURRICULUM LEARNING:
- Target difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}

RECENT TOPIC PERFORMANCE SIGNALS:
- ${topicInsights.join('\n- ') || 'Insufficient data yet'}
${explorationCandidate ? `\nEXPLORATION TARGET: ${explorationCandidate} (high interest, low data)\n` : ''}

Create a Spanish article matching these preferences.

CRITICAL: "title" and "content" fields MUST be in Spanish. Only "titleTranslation" and "contentTranslation" should be in English.

JSON response:
{
  "title": "Spanish headline (MUST BE IN SPANISH)",
  "titleTranslation": "English headline",
  "content": "Full article in Spanish (MUST BE IN SPANISH)",
  "contentTranslation": "Full English translation",
  "source": "Generated Article",
  "topic": "${topic}",
  "difficulty": ${optimalDifficulty.targetDifficulty},
  "features": {
    "length": "${optimalFeatures.length}",
    "tone": "${optimalFeatures.tone}",
    "style": "${optimalFeatures.style}",
    "visuallyRich": false,
    "timeSensitive": true
  },
  "aiMessage": "META-AWARE: Explain why these features were selected using Thompson Sampling and Curriculum Learning."
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Create an article about ${topic} for ${profile.name}.` }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.9,
    });

    const data = JSON.parse(completion.choices[0].message.content || '{}');

    // Validate and fix language
    const validated = validateArticleLanguage({
      title: data.title,
      titleTranslation: data.titleTranslation,
      content: data.content,
      contentTranslation: data.contentTranslation,
    });

    if (validated.wasSwapped) {
      console.warn('🔄 Article language was swapped - AI returned English in Spanish fields');
    }

    return NextResponse.json({
      article: {
        id: Date.now().toString(),
        ...data,
        title: validated.title,
        titleTranslation: validated.titleTranslation,
        content: validated.content,
        contentTranslation: validated.contentTranslation,
      },
      aiMessage: data.aiMessage,
    });
  } catch (error) {
    console.error('Error generating article:', error);
    return NextResponse.json(
      { error: 'Failed to generate article' },
      { status: 500 }
    );
  }
}
