import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { getMasteredWords, getKnownWords, getWordsForPractice } from '@/lib/wordFilteringSystem';
import { getDifficultWordsSorted } from '@/lib/wordDifficultyTracker';
import { selectBestRealArticle, getRandomRealArticle } from '@/lib/realArticles';
import { selectOptimalFeatures } from '@/lib/articleRecommendation';
import { determineOptimalDifficulty } from '@/lib/curriculumLearning';
import { computeTopicPerformance, rankTopicsByExperience } from '@/lib/experienceSignals';
import type {
  UserProfile,
  LearningPreferences,
  LearningState,
} from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as Partial<LearningState> & {
      profile: UserProfile;
      preferences: LearningPreferences;
      sessionType?: 'quick' | 'focused' | 'comprehensive';
      targetCount?: number;
    };

    const {
      profile,
      preferences,
      articlePreferences = {},
      lessons = [],
      feedback = [],
      sessionType = 'focused',
      targetCount = 20,
    } = body;

    // Get permanently mastered words (never show these again)
    const permanentlyMastered = getMasteredWords();
    const knownWords = getKnownWords();
    const currentLearningWords = getWordsForPractice({
      excludeMastered: true,
      excludeKnown: true,
      excludeRecentlyPracticed: true,
    });

    // Calculate target count based on session type
    const sessionTargetCount = sessionType === 'quick' ? 10 : 
                              sessionType === 'focused' ? 20 : 40;
    const finalTargetCount = targetCount || sessionTargetCount;

    // Get topic performance and recommendations
    const topicPerformance = computeTopicPerformance(lessons, feedback);
    const rankedTopics = rankTopicsByExperience({
      interests: profile.interests,
      preferences,
      topicPerformance,
      explorationBias: 0.3,
    });

    // Select optimal article features using Thompson Sampling
    const optimalFeatures = selectOptimalFeatures(
      articlePreferences,
      profile,
      preferences,
      lessons.length
    );

    // Determine optimal difficulty using Curriculum Learning
    const optimalDifficulty = lessons && feedback
      ? determineOptimalDifficulty(lessons, feedback)
      : { targetDifficulty: 2, reason: 'Starting at beginner level', confidence: 0.5, adjustmentType: 'maintain' as const };

    // Try to find a real article that matches preferences
    let realArticle = selectBestRealArticle(
      optimalFeatures.topic, 
      optimalFeatures, 
      optimalDifficulty.targetDifficulty
    );

    // If no exact match, get a random article on the topic
    if (!realArticle) {
      realArticle = getRandomRealArticle([optimalFeatures.topic, ...profile.interests]);
    }

    // Generate fresh vocabulary content
    const vocabularyPrompt = `You are creating a personalized Spanish vocabulary list for ${profile.name} that will NEVER repeat words they already know.

PERMANENTLY MASTERED WORDS (NEVER include these):
${permanentlyMastered.slice(0, 20).join(', ')}${permanentlyMastered.length > 20 ? `... and ${permanentlyMastered.length - 20} more` : ''}

KNOWN WORDS (avoid these):
${knownWords.slice(0, 15).join(', ')}${knownWords.length > 15 ? `... and ${knownWords.length - 15} more` : ''}

CURRENT LEARNING WORDS (avoid these):
${currentLearningWords.slice(0, 10).map(w => w.word).join(', ')}${currentLearningWords.length > 10 ? `... and ${currentLearningWords.length - 10} more` : ''}

USER PROFILE:
- Name: ${profile.name}
- Interests: ${profile.interests.join(', ')}
- Native Language: ${profile.nativeLanguage}
- Learning Style: ${profile.learningStyle || 'visual'}

PREFERENCES:
- Liked Topics: ${preferences.likedTopics.join(', ')}
- Disliked Topics: ${preferences.dislikedTopics.join(', ')}
- Preferred Content Length: ${preferences.preferredContentLength}

TOPIC PERFORMANCE:
${Object.values(topicPerformance)
  .filter(stat => stat.total > 0)
  .map(stat => `${stat.topic}: ${Math.round(stat.successRate * 100)}% success (${stat.loves}/${stat.total})`)
  .join('\n- ') || 'Insufficient data yet'}

OPTIMAL FEATURES (Thompson Sampling):
- Topic: ${optimalFeatures.topic}
- Length: ${optimalFeatures.length}
- Tone: ${optimalFeatures.tone}
- Style: ${optimalFeatures.style}

CURRICULUM LEARNING:
- Target Difficulty: ${optimalDifficulty.targetDifficulty}/5
- Reason: ${optimalDifficulty.reason}
- Confidence: ${Math.round(optimalDifficulty.confidence * 100)}%

REAL ARTICLE CONTEXT:
${realArticle ? `
Title: ${realArticle.title}
Topic: ${realArticle.topic}
Difficulty: ${realArticle.difficulty}/5
Content: ${realArticle.content.substring(0, 500)}...
` : 'No real article available - generate from interests'}

TASK:
Create ${finalTargetCount} Spanish words/phrases that are:
1. COMPLETELY NEW - never seen by this user before
2. RELEVANT to their interests and preferences
3. APPROPRIATE difficulty level (${optimalDifficulty.targetDifficulty}/5)
4. PRACTICAL for real-world use
5. DIVERSE in topics and contexts

For each word, provide:
- spanish: The Spanish word/phrase (MUST BE IN SPANISH)
- english: English translation
- context: A natural Spanish sentence using the word (MUST BE IN SPANISH)
- contextTranslation: English translation of the context
- difficulty: 1-5 difficulty level
- topic: The topic category
- source: 'article' if from real article, 'generated' if created
- confidence: 0-1 confidence in the word's usefulness

CRITICAL: "spanish" and "context" fields MUST be in Spanish. Only "english" and "contextTranslation" should be in English.

SELF-IMPROVEMENT FEATURES:
- Explain how this vocabulary expands their knowledge
- Mention which interests/topics are being explored
- Note the difficulty progression strategy
- Highlight any connections to their learning patterns

Respond in JSON format:
{
  "vocabulary": [
    {
      "spanish": "word (IN SPANISH)",
      "english": "translation",
      "context": "Example sentence in Spanish (IN SPANISH)",
      "contextTranslation": "Example sentence in English",
      "difficulty": 3,
      "topic": "topic_name",
      "source": "article",
      "confidence": 0.8
    }
  ],
  "expansionStrategy": "How this vocabulary expands their knowledge",
  "confidence": 0.85,
  "newWordsCount": ${finalTargetCount},
  "difficultyProgression": ${optimalDifficulty.targetDifficulty},
  "topicsExplored": ["topic1", "topic2"],
  "aiMessage": "Meta-aware explanation of the vocabulary selection"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert Spanish language teacher creating personalized vocabulary that never repeats known words. Focus on practical, useful vocabulary that matches the user\'s interests and learning level.'
        },
        {
          role: 'user',
          content: vocabularyPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content generated');
    }

    let vocabularyData;
    try {
      vocabularyData = JSON.parse(content);
    } catch (error) {
      console.error('Error parsing vocabulary response:', error);
      throw new Error('Invalid response format');
    }

    // Enhance the response with additional metadata
    const enhancedResponse = {
      ...vocabularyData,
      sessionType,
      targetCount: finalTargetCount,
      permanentlyMasteredCount: permanentlyMastered.length,
      knownWordsCount: knownWords.length,
      currentLearningCount: currentLearningWords.length,
      realArticleUsed: !!realArticle,
      realArticleTitle: realArticle?.title,
      realArticleTopic: realArticle?.topic,
      optimalFeatures,
      optimalDifficulty,
      topicPerformance: Object.values(topicPerformance).filter(stat => stat.total > 0),
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(enhancedResponse);

  } catch (error) {
    console.error('Error generating fresh vocabulary:', error);
    return NextResponse.json(
      { 
        error: 'Failed to generate fresh vocabulary',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
