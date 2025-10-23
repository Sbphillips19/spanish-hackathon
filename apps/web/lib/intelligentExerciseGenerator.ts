/**
 * Intelligent Exercise & Vocabulary Generator
 * Uses deep generative models to create personalized practice materials
 *
 * Techniques:
 * - GPT-4 for creative exercise generation
 * - Spaced repetition algorithm (SM-2)
 * - Difficulty calibration
 * - Context-aware vocabulary selection
 */

import OpenAI from 'openai';
import type { DifficultWord } from './wordDifficultyTracker';
import type { UserProfile } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================================================
// 1. VOCABULARY EXERCISE GENERATION
// ============================================================================

export interface VocabularyExercise {
  id: string;
  type: 'multiple_choice' | 'fill_blank' | 'match' | 'translation' | 'context';
  word: string;
  translation: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: number;  // 1-5
  context?: string;
}

/**
 * Generate personalized vocabulary exercises from difficult words
 */
export async function generateVocabularyExercises(
  difficultWords: DifficultWord[],
  userProfile: UserProfile,
  count: number = 10
): Promise<VocabularyExercise[]> {
  // Select words using spaced repetition
  const selectedWords = selectWordsForPractice(difficultWords, count);

  const exercises: VocabularyExercise[] = [];

  for (const word of selectedWords) {
    // Vary exercise types to keep it interesting
    const exerciseType = selectExerciseType(word);

    const exercise = await generateSingleExercise(word, exerciseType, userProfile);
    exercises.push(exercise);
  }

  // Shuffle to mix difficulty levels
  return shuffleArray(exercises);
}

/**
 * Select words for practice using spaced repetition (SM-2 algorithm)
 */
function selectWordsForPractice(words: DifficultWord[], count: number): DifficultWord[] {
  // SM-2 Spaced Repetition Algorithm
  const now = Date.now();

  const wordsWithPriority = words.map(word => {
    const daysSinceReview = (now - word.lastEncountered.getTime()) / (1000 * 60 * 60 * 24);

    // Priority factors:
    // 1. Difficulty score (higher = more priority)
    // 2. Days since last review (longer = more priority)
    // 3. Error rate (more errors = more priority)

    const errorRate = word.timesIncorrect / (word.timesCorrect + word.timesIncorrect || 1);

    const priority =
      word.difficultyScore * 0.4 +
      Math.min(daysSinceReview * 5, 50) * 0.4 +
      errorRate * 100 * 0.2;

    return { word, priority };
  });

  // Sort by priority and take top N
  wordsWithPriority.sort((a, b) => b.priority - a.priority);

  return wordsWithPriority.slice(0, count).map(w => w.word);
}

/**
 * Select exercise type based on word difficulty and user history
 */
function selectExerciseType(word: DifficultWord): VocabularyExercise['type'] {
  const errorRate = word.timesIncorrect / (word.timesCorrect + word.timesIncorrect || 1);

  // Very difficult words: start with simple recognition
  if (errorRate > 0.6) {
    return 'multiple_choice';
  }

  // Moderately difficult: use context
  if (errorRate > 0.4) {
    return Math.random() > 0.5 ? 'fill_blank' : 'context';
  }

  // Nearly mastered: test production
  return Math.random() > 0.5 ? 'translation' : 'context';
}

/**
 * Generate a single exercise using GPT-4
 */
async function generateSingleExercise(
  word: DifficultWord,
  type: VocabularyExercise['type'],
  userProfile: UserProfile
): Promise<VocabularyExercise> {
  const context = word.context[0] || `Use "${word.word}" in a sentence`;

  const prompt = createExercisePrompt(word, type, context, userProfile);

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are an expert Spanish language teacher creating personalized exercises.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
  });

  try {
    const generated = JSON.parse(response.choices[0].message.content || '{}');

    return {
      id: `ex_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      word: word.word,
      translation: word.translation,
      question: generated.question,
      options: generated.options,
      correctAnswer: generated.correct_answer,
      explanation: generated.explanation,
      difficulty: Math.ceil(word.difficultyScore / 20), // Convert 0-100 to 1-5
      context: generated.context,
    };
  } catch (error) {
    console.error('Error generating exercise:', error);
    // Fallback to simple exercise
    return createFallbackExercise(word, type);
  }
}

/**
 * Create prompt based on exercise type
 */
function createExercisePrompt(
  word: DifficultWord,
  type: VocabularyExercise['type'],
  context: string,
  userProfile: UserProfile
): string {
  const baseInfo = `
Spanish word: ${word.word}
English translation: ${word.translation}
User's context: ${context}
User level: ${userProfile.currentLevel}/5
`;

  const prompts = {
    multiple_choice: `${baseInfo}

Create a multiple choice question to test understanding of "${word.word}".

Requirements:
- Ask in English, but use Spanish for the word
- 4 options, only 1 correct
- Make distractors plausible but clearly wrong
- Include a helpful explanation

Return ONLY valid JSON:
{
  "question": "What does '${word.word}' mean?",
  "options": ["option1", "option2", "option3", "option4"],
  "correct_answer": "option1",
  "explanation": "Brief explanation"
}`,

    fill_blank: `${baseInfo}

Create a fill-in-the-blank exercise using "${word.word}".

Requirements:
- Sentence in Spanish with a blank for the word
- Provide 3-4 word options (including correct answer)
- Make it contextually appropriate
- Include explanation

Return ONLY valid JSON:
{
  "question": "Complete: Yo ___ al parque. (I go to the park)",
  "options": ["voy", "vamos", "van", "va"],
  "correct_answer": "voy",
  "explanation": "Brief explanation",
  "context": "Full sentence with the word"
}`,

    translation: `${baseInfo}

Create a translation exercise for "${word.word}".

Requirements:
- Give an English sentence using "${word.translation}"
- User must write the Spanish equivalent
- Provide the correct Spanish answer
- Give helpful hints in the explanation

Return ONLY valid JSON:
{
  "question": "Translate to Spanish: [English sentence]",
  "correct_answer": "Spanish sentence with ${word.word}",
  "explanation": "Brief explanation with grammar tips"
}`,

    context: `${baseInfo}

Create a context-based exercise for "${word.word}".

Requirements:
- Show a short Spanish paragraph/dialogue using the word
- Ask a comprehension question about it
- Multiple choice or short answer
- Test both vocabulary and understanding

Return ONLY valid JSON:
{
  "question": "Based on the context, what does '${word.word}' mean here?",
  "context": "Short Spanish paragraph",
  "options": ["option1", "option2", "option3"],
  "correct_answer": "option1",
  "explanation": "Explanation"
}`,

    match: `${baseInfo}

Create a matching exercise including "${word.word}".

Requirements:
- Provide 4 Spanish words including "${word.word}"
- Provide 4 English translations (shuffled)
- Focus on similar/related vocabulary

Return ONLY valid JSON:
{
  "question": "Match the Spanish word '${word.word}' with its English translation",
  "options": ["translation1", "translation2", "translation3", "translation4"],
  "correct_answer": "${word.translation}",
  "explanation": "Brief explanation"
}`,
  };

  return prompts[type];
}

/**
 * Fallback exercise if generation fails
 */
function createFallbackExercise(
  word: DifficultWord,
  type: VocabularyExercise['type']
): VocabularyExercise {
  return {
    id: `ex_fallback_${Date.now()}`,
    type: 'multiple_choice',
    word: word.word,
    translation: word.translation,
    question: `What does "${word.word}" mean?`,
    options: [word.translation, 'Other meaning 1', 'Other meaning 2', 'Other meaning 3'],
    correctAnswer: word.translation,
    explanation: `"${word.word}" means "${word.translation}".`,
    difficulty: 3,
  };
}

// ============================================================================
// 2. GRAMMAR EXERCISE GENERATION
// ============================================================================

export interface GrammarExercise {
  id: string;
  topic: string;  // e.g., "present tense", "ser vs estar"
  type: 'conjugation' | 'sentence_building' | 'error_correction' | 'transformation';
  question: string;
  answer: string;
  explanation: string;
  difficulty: number;
  examples?: string[];
}

/**
 * Generate grammar exercises based on user's weak areas
 */
export async function generateGrammarExercises(
  userProfile: UserProfile,
  weakGrammarTopics: string[],
  count: number = 5
): Promise<GrammarExercise[]> {
  const exercises: GrammarExercise[] = [];

  for (let i = 0; i < count; i++) {
    const topic = weakGrammarTopics[i % weakGrammarTopics.length];
    const exercise = await generateGrammarExercise(topic, userProfile);
    exercises.push(exercise);
  }

  return exercises;
}

async function generateGrammarExercise(
  topic: string,
  userProfile: UserProfile
): Promise<GrammarExercise> {
  const prompt = `Create a Spanish grammar exercise about "${topic}" for a level ${userProfile.currentLevel}/5 learner.

Requirements:
- Make it practical and relevant
- Include clear explanation
- Provide 2-3 examples if helpful
- Vary the exercise type

Return ONLY valid JSON:
{
  "type": "conjugation" | "sentence_building" | "error_correction" | "transformation",
  "question": "Exercise question",
  "answer": "Correct answer",
  "explanation": "Why this is correct, with grammar rules",
  "examples": ["example1", "example2"],
  "difficulty": 1-5
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert Spanish grammar teacher.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
  });

  try {
    const generated = JSON.parse(response.choices[0].message.content || '{}');

    return {
      id: `grammar_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      topic,
      type: generated.type,
      question: generated.question,
      answer: generated.answer,
      explanation: generated.explanation,
      difficulty: generated.difficulty,
      examples: generated.examples,
    };
  } catch (error) {
    console.error('Error generating grammar exercise:', error);
    throw error;
  }
}

// ============================================================================
// 3. CONVERSATION PRACTICE GENERATION
// ============================================================================

export interface ConversationPractice {
  id: string;
  scenario: string;
  difficulty: number;
  dialogue: Array<{
    speaker: 'user' | 'ai';
    text: string;
    translation?: string;
  }>;
  keyPhrases: string[];
  culturalNotes?: string[];
}

/**
 * Generate interactive conversation practice scenarios
 */
export async function generateConversationPractice(
  topic: string,
  userProfile: UserProfile
): Promise<ConversationPractice> {
  const prompt = `Create an interactive Spanish conversation practice for a level ${userProfile.currentLevel}/5 learner.

Topic: ${topic}

Requirements:
- Real-world scenario (restaurant, shopping, directions, etc.)
- 6-8 turns in the dialogue
- Include blanks where the user should respond
- Provide cultural context
- Include key phrases to learn

Return ONLY valid JSON:
{
  "scenario": "Description of the situation",
  "difficulty": 1-5,
  "dialogue": [
    {"speaker": "ai", "text": "Spanish text", "translation": "English"},
    {"speaker": "user", "text": "[Suggest what user should say]"},
    ...
  ],
  "key_phrases": ["phrase1", "phrase2"],
  "cultural_notes": ["note1", "note2"]
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert at creating language learning conversations.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.8,
  });

  try {
    const generated = JSON.parse(response.choices[0].message.content || '{}');

    return {
      id: `conv_${Date.now()}`,
      scenario: generated.scenario,
      difficulty: generated.difficulty,
      dialogue: generated.dialogue,
      keyPhrases: generated.key_phrases,
      culturalNotes: generated.cultural_notes,
    };
  } catch (error) {
    console.error('Error generating conversation:', error);
    throw error;
  }
}

// ============================================================================
// 4. ADAPTIVE QUIZ GENERATION
// ============================================================================

export interface AdaptiveQuiz {
  id: string;
  questions: VocabularyExercise[];
  currentDifficulty: number;
  adaptiveRules: {
    correctStreak: number;
    incorrectStreak: number;
    nextDifficulty: number;
  };
}

/**
 * Generate adaptive quiz that adjusts difficulty in real-time
 */
export async function generateAdaptiveQuiz(
  userProfile: UserProfile,
  difficultWords: DifficultWord[],
  initialCount: number = 15
): Promise<AdaptiveQuiz> {
  const initialDifficulty = userProfile.currentLevel;

  // Generate initial question pool
  const questions = await generateVocabularyExercises(
    difficultWords,
    userProfile,
    initialCount
  );

  // Sort by difficulty
  questions.sort((a, b) => a.difficulty - b.difficulty);

  return {
    id: `quiz_${Date.now()}`,
    questions,
    currentDifficulty: initialDifficulty,
    adaptiveRules: {
      correctStreak: 0,
      incorrectStreak: 0,
      nextDifficulty: initialDifficulty,
    },
  };
}

/**
 * Update quiz difficulty based on performance
 */
export function updateQuizDifficulty(
  quiz: AdaptiveQuiz,
  wasCorrect: boolean
): AdaptiveQuiz {
  const updated = { ...quiz };

  if (wasCorrect) {
    updated.adaptiveRules.correctStreak++;
    updated.adaptiveRules.incorrectStreak = 0;

    // After 3 correct answers, increase difficulty
    if (updated.adaptiveRules.correctStreak >= 3) {
      updated.currentDifficulty = Math.min(5, updated.currentDifficulty + 0.5);
      updated.adaptiveRules.correctStreak = 0;
    }
  } else {
    updated.adaptiveRules.incorrectStreak++;
    updated.adaptiveRules.correctStreak = 0;

    // After 2 incorrect answers, decrease difficulty
    if (updated.adaptiveRules.incorrectStreak >= 2) {
      updated.currentDifficulty = Math.max(1, updated.currentDifficulty - 0.5);
      updated.adaptiveRules.incorrectStreak = 0;
    }
  }

  return updated;
}

// ============================================================================
// 5. HELPER FUNCTIONS
// ============================================================================

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate a complete practice session
 */
export async function generatePracticeSession(
  userProfile: UserProfile,
  difficultWords: DifficultWord[],
  sessionType: 'mixed' | 'vocabulary' | 'grammar' | 'conversation' = 'mixed'
): Promise<{
  vocabulary: VocabularyExercise[];
  grammar?: GrammarExercise[];
  conversation?: ConversationPractice;
}> {
  const session: any = {};

  if (sessionType === 'mixed' || sessionType === 'vocabulary') {
    session.vocabulary = await generateVocabularyExercises(difficultWords, userProfile, 10);
  }

  if (sessionType === 'mixed' || sessionType === 'grammar') {
    const weakTopics = ['present tense', 'ser vs estar', 'por vs para'];
    session.grammar = await generateGrammarExercises(userProfile, weakTopics, 5);
  }

  if (sessionType === 'mixed' || sessionType === 'conversation') {
    session.conversation = await generateConversationPractice('restaurant', userProfile);
  }

  return session;
}
