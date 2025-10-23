/**
 * Advanced Content Generation API
 * Unified endpoint for all generative AI features
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  generateOptimalContent,
  encodeArticleToLatentSpace,
  generateArticleFromEmbedding,
  calculateIdealContentEmbedding,
  type RLState,
} from '@/lib/advancedContentGeneration';
import {
  generateVocabularyExercises,
  generateGrammarExercises,
  generateConversationPractice,
  generateAdaptiveQuiz,
  generatePracticeSession,
} from '@/lib/intelligentExerciseGenerator';
import {
  generateArticleImage,
  generateVocabularyCard,
  generateComicStrip,
  generateMultiModalLesson,
  generateSpanishAudio,
} from '@/lib/multiModalGeneration';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, params } = body;

    switch (type) {
      case 'optimal_article':
        return await generateOptimalArticle(params);

      case 'vocabulary_exercises':
        return await generateVocabExercises(params);

      case 'grammar_exercises':
        return await generateGrammarExercise(params);

      case 'conversation_practice':
        return await generateConversation(params);

      case 'adaptive_quiz':
        return await generateQuiz(params);

      case 'practice_session':
        return await generateSession(params);

      case 'article_image':
        return await generateImage(params);

      case 'vocabulary_card':
        return await generateVocabCard(params);

      case 'comic_strip':
        return await generateComic(params);

      case 'multi_modal_lesson':
        return await generateLesson(params);

      case 'audio':
        return await generateAudio(params);

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid generation type' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Content generation failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// ============================================================================
// HANDLER FUNCTIONS
// ============================================================================

async function generateOptimalArticle(params: any) {
  const { userProfile, engagementHistory, rlState } = params;

  const article = await generateOptimalContent(
    userProfile,
    engagementHistory || [],
    rlState
  );

  return NextResponse.json({
    success: true,
    article,
  });
}

async function generateVocabExercises(params: any) {
  const { difficultWords, userProfile, count = 10 } = params;

  const exercises = await generateVocabularyExercises(
    difficultWords,
    userProfile,
    count
  );

  return NextResponse.json({
    success: true,
    exercises,
    count: exercises.length,
  });
}

async function generateGrammarExercise(params: any) {
  const { userProfile, weakTopics, count = 5 } = params;

  const exercises = await generateGrammarExercises(
    userProfile,
    weakTopics || ['present tense', 'ser vs estar'],
    count
  );

  return NextResponse.json({
    success: true,
    exercises,
    count: exercises.length,
  });
}

async function generateConversation(params: any) {
  const { topic, userProfile } = params;

  const conversation = await generateConversationPractice(topic, userProfile);

  return NextResponse.json({
    success: true,
    conversation,
  });
}

async function generateQuiz(params: any) {
  const { userProfile, difficultWords, count = 15 } = params;

  const quiz = await generateAdaptiveQuiz(userProfile, difficultWords, count);

  return NextResponse.json({
    success: true,
    quiz,
  });
}

async function generateSession(params: any) {
  const { userProfile, difficultWords, sessionType = 'mixed' } = params;

  const session = await generatePracticeSession(
    userProfile,
    difficultWords,
    sessionType
  );

  return NextResponse.json({
    success: true,
    session,
  });
}

async function generateImage(params: any) {
  const { article, style = 'illustration' } = params;

  const image = await generateArticleImage(article, style);

  return NextResponse.json({
    success: true,
    image,
  });
}

async function generateVocabCard(params: any) {
  const { word, translation, context } = params;

  const card = await generateVocabularyCard(word, translation, context);

  return NextResponse.json({
    success: true,
    card,
  });
}

async function generateComic(params: any) {
  const { topic, difficulty, panelCount = 4 } = params;

  const comic = await generateComicStrip(topic, difficulty, panelCount);

  return NextResponse.json({
    success: true,
    comic,
  });
}

async function generateLesson(params: any) {
  const { topic, difficulty, preferences } = params;

  const lesson = await generateMultiModalLesson(topic, difficulty, preferences);

  return NextResponse.json({
    success: true,
    lesson,
  });
}

async function generateAudio(params: any) {
  const { text, voice = 'nova', speed = 0.9 } = params;

  const audio = await generateSpanishAudio(text, voice, speed);

  return NextResponse.json({
    success: true,
    audio,
  });
}
