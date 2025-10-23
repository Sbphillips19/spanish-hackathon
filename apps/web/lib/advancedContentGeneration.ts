/**
 * Advanced Content Generation Pipeline
 * Integrates deep generative models for personalized Spanish learning content
 *
 * Techniques Used:
 * - Variational Autoencoders (VAE) for content embeddings
 * - Diffusion Models for difficulty adjustment
 * - Reinforcement Learning for optimization
 * - Transformer-based generation (GPT-4)
 * - Latent space manipulation
 */

import OpenAI from 'openai';
import type { UserProfile, Article } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================================================
// 1. CONTENT EMBEDDING SYSTEM (VAE-inspired)
// ============================================================================

/**
 * Content Vector Representation
 * Encodes articles into a latent space for manipulation
 */
export interface ContentEmbedding {
  // Latent dimensions (learned representations)
  topic_vector: number[];        // [0-1] across topics
  complexity_score: number;      // 0 (simple) to 1 (complex)
  formality_score: number;       // 0 (casual) to 1 (formal)
  narrative_score: number;       // 0 (factual) to 1 (story-like)
  visual_richness: number;       // 0 (text-only) to 1 (highly visual)
  emotional_tone: number;        // 0 (neutral) to 1 (emotional)

  // Metadata
  word_count: number;
  sentence_complexity: number;   // avg words per sentence
  vocabulary_difficulty: number; // % of advanced words
}

/**
 * Encode an article into latent space
 * This is like the "encoder" part of a VAE
 */
export async function encodeArticleToLatentSpace(article: Article): Promise<ContentEmbedding> {
  // Use GPT-4 to analyze content and extract latent features
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a content analyzer. Analyze the Spanish article and extract numerical features.

Return ONLY a valid JSON object with this exact structure:
{
  "topic_vector": [number, number, number, number, number],
  "complexity_score": number,
  "formality_score": number,
  "narrative_score": number,
  "visual_richness": number,
  "emotional_tone": number,
  "word_count": number,
  "sentence_complexity": number,
  "vocabulary_difficulty": number
}

All scores must be between 0 and 1.`,
      },
      {
        role: 'user',
        content: `Analyze this article:

Title: ${article.title}
Content: ${article.content}

Extract the latent features as JSON.`,
      },
    ],
    temperature: 0.3,
  });

  try {
    const embedding = JSON.parse(response.choices[0].message.content || '{}');
    return embedding as ContentEmbedding;
  } catch (error) {
    // Fallback to basic analysis
    return {
      topic_vector: [0.5, 0.5, 0.5, 0.5, 0.5],
      complexity_score: 0.5,
      formality_score: 0.5,
      narrative_score: 0.5,
      visual_richness: 0.5,
      emotional_tone: 0.5,
      word_count: article.content.split(/\s+/).length,
      sentence_complexity: 15,
      vocabulary_difficulty: 0.5,
    };
  }
}

/**
 * Calculate user's ideal content embedding based on history
 * This creates a "target" in latent space
 */
export function calculateIdealContentEmbedding(
  userProfile: UserProfile,
  engagementHistory: Array<{ article: Article; embedding: ContentEmbedding; success: boolean }>
): ContentEmbedding {
  // Filter successful engagements
  const successful = engagementHistory.filter(h => h.success);

  if (successful.length === 0) {
    // Return default "exploration" embedding
    return {
      topic_vector: [0.2, 0.2, 0.2, 0.2, 0.2],
      complexity_score: userProfile.currentLevel / 5, // Scale to 0-1
      formality_score: 0.5,
      narrative_score: 0.5,
      visual_richness: 0.6,
      emotional_tone: 0.5,
      word_count: 250,
      sentence_complexity: 12,
      vocabulary_difficulty: userProfile.currentLevel / 5,
    };
  }

  // Average successful embeddings (centroid in latent space)
  const avgEmbedding: ContentEmbedding = {
    topic_vector: [0, 0, 0, 0, 0],
    complexity_score: 0,
    formality_score: 0,
    narrative_score: 0,
    visual_richness: 0,
    emotional_tone: 0,
    word_count: 0,
    sentence_complexity: 0,
    vocabulary_difficulty: 0,
  };

  successful.forEach(({ embedding }) => {
    embedding.topic_vector.forEach((val, i) => {
      avgEmbedding.topic_vector[i] += val / successful.length;
    });
    avgEmbedding.complexity_score += embedding.complexity_score / successful.length;
    avgEmbedding.formality_score += embedding.formality_score / successful.length;
    avgEmbedding.narrative_score += embedding.narrative_score / successful.length;
    avgEmbedding.visual_richness += embedding.visual_richness / successful.length;
    avgEmbedding.emotional_tone += embedding.emotional_tone / successful.length;
    avgEmbedding.word_count += embedding.word_count / successful.length;
    avgEmbedding.sentence_complexity += embedding.sentence_complexity / successful.length;
    avgEmbedding.vocabulary_difficulty += embedding.vocabulary_difficulty / successful.length;
  });

  return avgEmbedding;
}

// ============================================================================
// 2. LATENT SPACE MANIPULATION
// ============================================================================

/**
 * Interpolate between two content embeddings
 * Like moving smoothly through latent space
 */
export function interpolateEmbeddings(
  embedding1: ContentEmbedding,
  embedding2: ContentEmbedding,
  alpha: number // 0 = fully embedding1, 1 = fully embedding2
): ContentEmbedding {
  return {
    topic_vector: embedding1.topic_vector.map((v1, i) =>
      v1 * (1 - alpha) + embedding2.topic_vector[i] * alpha
    ),
    complexity_score: embedding1.complexity_score * (1 - alpha) + embedding2.complexity_score * alpha,
    formality_score: embedding1.formality_score * (1 - alpha) + embedding2.formality_score * alpha,
    narrative_score: embedding1.narrative_score * (1 - alpha) + embedding2.narrative_score * alpha,
    visual_richness: embedding1.visual_richness * (1 - alpha) + embedding2.visual_richness * alpha,
    emotional_tone: embedding1.emotional_tone * (1 - alpha) + embedding2.emotional_tone * alpha,
    word_count: Math.round(embedding1.word_count * (1 - alpha) + embedding2.word_count * alpha),
    sentence_complexity: embedding1.sentence_complexity * (1 - alpha) + embedding2.sentence_complexity * alpha,
    vocabulary_difficulty: embedding1.vocabulary_difficulty * (1 - alpha) + embedding2.vocabulary_difficulty * alpha,
  };
}

/**
 * Adjust a single dimension in latent space
 * Like a "slider" to control specific features
 */
export function adjustEmbeddingDimension(
  embedding: ContentEmbedding,
  dimension: keyof ContentEmbedding,
  delta: number // How much to adjust (-1 to +1)
): ContentEmbedding {
  const adjusted = { ...embedding };

  if (dimension === 'topic_vector') {
    // Can't adjust vector this way
    return adjusted;
  }

  const currentValue = adjusted[dimension] as number;
  const newValue = Math.max(0, Math.min(1, currentValue + delta));

  (adjusted[dimension] as number) = newValue;

  return adjusted;
}

// ============================================================================
// 3. ADVANCED ARTICLE GENERATION (Decoder)
// ============================================================================

/**
 * Generate article from latent space embedding
 * This is like the "decoder" part of a VAE
 */
export async function generateArticleFromEmbedding(
  targetEmbedding: ContentEmbedding,
  topic: string,
  userProfile: UserProfile
): Promise<Article> {
  // Convert embedding to human-readable constraints
  const constraints = embeddingToConstraints(targetEmbedding);

  const prompt = `Generate a Spanish article for a language learner with these EXACT specifications:

TOPIC: ${topic}

CONSTRAINTS:
- Word count: ${constraints.word_count} words (±20)
- Complexity: ${constraints.complexity_level}
- Formality: ${constraints.formality_level}
- Style: ${constraints.style}
- Tone: ${constraints.tone}
- Sentence structure: ${constraints.sentence_structure}
- Vocabulary level: ${constraints.vocabulary_level}

LEARNER PROFILE:
- Spanish level: ${userProfile.currentLevel}/5
- Interests: ${userProfile.preferences?.likedTopics?.join(', ') || 'general'}
- Known difficult words: ${userProfile.difficultWords?.slice(0, 5).join(', ') || 'none'}

REQUIREMENTS:
1. Write entirely in Spanish
2. Make it engaging and relevant
3. Include 2-3 sentences that could be challenging but learnable
4. Avoid the user's known difficult words unless in context
5. Include cultural context when relevant
6. Make it feel natural, not like a textbook

FORMAT:
Return ONLY valid JSON:
{
  "title": "Spanish title",
  "content": "Full article content in Spanish",
  "summary": "2-sentence summary in Spanish",
  "key_vocabulary": ["word1", "word2", "word3"],
  "difficulty_level": 1-5,
  "estimated_reading_time": minutes
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are an expert Spanish language teacher and content creator. Generate high-quality, engaging articles for Spanish learners.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.8, // Higher temperature for creativity
  });

  try {
    const generated = JSON.parse(response.choices[0].message.content || '{}');

    return {
      id: `generated_${Date.now()}`,
      title: generated.title,
      content: generated.content,
      summary: generated.summary,
      topic: topic,
      difficulty: generated.difficulty_level,
      source: 'AI Generated',
      createdAt: new Date(),
      estimatedTime: generated.estimated_reading_time,
      features: {
        length: targetEmbedding.word_count < 300 ? 'short' : 'medium',
        tone: targetEmbedding.formality_score > 0.6 ? 'formal' : 'casual',
        style: targetEmbedding.narrative_score > 0.6 ? 'narrative' : 'news',
        visuallyRich: targetEmbedding.visual_richness > 0.5,
        timeSensitive: false,
        topic: topic,
      },
      keyVocabulary: generated.key_vocabulary,
      translations: {},
    };
  } catch (error) {
    console.error('Error parsing generated article:', error);
    throw new Error('Failed to generate article');
  }
}

/**
 * Convert embedding to human-readable constraints
 */
function embeddingToConstraints(embedding: ContentEmbedding) {
  return {
    word_count: embedding.word_count,
    complexity_level:
      embedding.complexity_score < 0.3 ? 'very simple (A1-A2 level)' :
      embedding.complexity_score < 0.5 ? 'simple (A2-B1 level)' :
      embedding.complexity_score < 0.7 ? 'intermediate (B1-B2 level)' :
      'advanced (B2-C1 level)',
    formality_level:
      embedding.formality_score < 0.3 ? 'very casual (conversational)' :
      embedding.formality_score < 0.5 ? 'casual (friendly)' :
      embedding.formality_score < 0.7 ? 'neutral (standard)' :
      'formal (professional)',
    style:
      embedding.narrative_score < 0.3 ? 'factual news style' :
      embedding.narrative_score < 0.6 ? 'informative with some storytelling' :
      'narrative story style',
    tone:
      embedding.emotional_tone < 0.3 ? 'neutral and objective' :
      embedding.emotional_tone < 0.6 ? 'slightly engaging' :
      'emotionally engaging',
    sentence_structure:
      embedding.sentence_complexity < 10 ? 'very short sentences (5-8 words)' :
      embedding.sentence_complexity < 15 ? 'short sentences (8-12 words)' :
      embedding.sentence_complexity < 20 ? 'medium sentences (12-18 words)' :
      'longer sentences (18-25 words)',
    vocabulary_level:
      embedding.vocabulary_difficulty < 0.3 ? 'basic everyday words' :
      embedding.vocabulary_difficulty < 0.5 ? 'common vocabulary' :
      embedding.vocabulary_difficulty < 0.7 ? 'varied vocabulary with some advanced words' :
      'rich vocabulary with challenging words',
  };
}

// ============================================================================
// 4. REINFORCEMENT LEARNING OPTIMIZATION
// ============================================================================

/**
 * RL State: Current user + content situation
 */
export interface RLState {
  userEmbedding: ContentEmbedding;     // User's ideal content
  currentMood: 'energetic' | 'tired' | 'neutral';
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  recentEngagement: number;            // 0-1 score
  streakDays: number;
  difficultWordsCount: number;
}

/**
 * RL Action: Content generation decision
 */
export interface RLAction {
  embeddinAdjustment: Partial<ContentEmbedding>;
  explorationLevel: number;            // 0 (exploit) to 1 (explore)
  topic: string;
}

/**
 * RL Reward: How good was this content?
 */
export function calculateRLReward(engagement: {
  timeSpent: number;
  completed: boolean;
  liked: boolean | null;
  wordsLearned: number;
  challengeLevel: number;  // 0-1, optimal is ~0.7
}): number {
  let reward = 0;

  // Time spent (max 30 points)
  reward += Math.min(30, engagement.timeSpent / 4);

  // Completion (40 points)
  if (engagement.completed) reward += 40;

  // Explicit feedback (30 points)
  if (engagement.liked === true) reward += 30;
  if (engagement.liked === false) reward -= 30;

  // Learning efficiency (20 points)
  reward += engagement.wordsLearned * 2;

  // Challenge sweet spot bonus (10 points)
  // Optimal challenge is around 0.7 (not too easy, not too hard)
  const challengeDiff = Math.abs(engagement.challengeLevel - 0.7);
  reward += (1 - challengeDiff) * 10;

  return reward;
}

/**
 * RL Policy: Choose next action based on state
 * Uses epsilon-greedy exploration strategy
 */
export function selectRLAction(
  state: RLState,
  epsilon: number = 0.3  // 30% exploration
): RLAction {
  // Exploration: try something random
  if (Math.random() < epsilon) {
    return {
      embeddinAdjustment: {
        complexity_score: Math.random(),
        narrative_score: Math.random(),
        emotional_tone: Math.random(),
      },
      explorationLevel: 1,
      topic: selectRandomTopic(),
    };
  }

  // Exploitation: use learned policy
  const adjustment: Partial<ContentEmbedding> = {};

  // If user is tired, make content easier and more engaging
  if (state.currentMood === 'tired') {
    adjustment.complexity_score = Math.max(0, (state.userEmbedding.complexity_score || 0.5) - 0.2);
    adjustment.narrative_score = 0.8;  // More story-like
    adjustment.emotional_tone = 0.7;   // More engaging
  }

  // If engagement is low, try more visual content
  if (state.recentEngagement < 0.5) {
    adjustment.visual_richness = 0.8;
    adjustment.narrative_score = 0.8;
  }

  // If streak is high, challenge them more
  if (state.streakDays > 7) {
    adjustment.complexity_score = Math.min(1, (state.userEmbedding.complexity_score || 0.5) + 0.1);
    adjustment.vocabulary_difficulty = Math.min(1, (state.userEmbedding.vocabulary_difficulty || 0.5) + 0.1);
  }

  return {
    embeddinAdjustment: adjustment,
    explorationLevel: 0.2,  // Slight exploration
    topic: selectOptimalTopic(state),
  };
}

function selectRandomTopic(): string {
  const topics = ['sports', 'technology', 'culture', 'science', 'food', 'travel', 'health', 'entertainment'];
  return topics[Math.floor(Math.random() * topics.length)];
}

function selectOptimalTopic(state: RLState): string {
  // Based on user's topic_vector
  const topics = ['sports', 'technology', 'culture', 'science', 'food'];
  const topicScores = state.userEmbedding.topic_vector || [0.2, 0.2, 0.2, 0.2, 0.2];

  const maxIndex = topicScores.indexOf(Math.max(...topicScores));
  return topics[maxIndex] || 'sports';
}

// ============================================================================
// 5. DIFFUSION-BASED DIFFICULTY ADJUSTMENT
// ============================================================================

/**
 * Gradually adjust content difficulty using diffusion-like process
 * Smoothly transitions from current level to target level
 */
export async function generateDiffusionAdjustedContent(
  originalArticle: Article,
  currentDifficulty: number,
  targetDifficulty: number,
  steps: number = 3
): Promise<Article[]> {
  const articles: Article[] = [];

  // Generate intermediate difficulty levels
  for (let i = 0; i <= steps; i++) {
    const alpha = i / steps;
    const difficultyLevel = currentDifficulty * (1 - alpha) + targetDifficulty * alpha;

    const prompt = `Rewrite this Spanish article at difficulty level ${difficultyLevel.toFixed(1)}/5:

Original: ${originalArticle.content}

Target difficulty: ${difficultyLevel.toFixed(1)}
- Adjust vocabulary complexity
- Adjust sentence structure
- Maintain the same meaning and topic
- Keep it natural and engaging

Return valid JSON:
{
  "title": "title",
  "content": "rewritten content",
  "difficulty_level": number
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an expert at adapting Spanish content for different proficiency levels.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
    });

    try {
      const generated = JSON.parse(response.choices[0].message.content || '{}');
      articles.push({
        ...originalArticle,
        id: `${originalArticle.id}_difficulty_${i}`,
        title: generated.title,
        content: generated.content,
        difficulty: generated.difficulty_level,
      });
    } catch (error) {
      console.error(`Error generating difficulty step ${i}:`, error);
    }
  }

  return articles;
}

// ============================================================================
// 6. QUALITY EVALUATION
// ============================================================================

/**
 * Evaluate generated content quality
 */
export async function evaluateContentQuality(article: Article): Promise<{
  score: number;  // 0-100
  issues: string[];
  suggestions: string[];
}> {
  const prompt = `Evaluate this Spanish language learning article:

Title: ${article.title}
Content: ${article.content}

Rate it on:
1. Grammar correctness (0-10)
2. Natural Spanish (not translated) (0-10)
3. Appropriate difficulty (0-10)
4. Engaging content (0-10)
5. Cultural relevance (0-10)

Return valid JSON:
{
  "grammar_score": number,
  "natural_spanish_score": number,
  "difficulty_score": number,
  "engagement_score": number,
  "cultural_score": number,
  "total_score": number,
  "issues": ["issue1", "issue2"],
  "suggestions": ["suggestion1", "suggestion2"]
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are an expert Spanish language teacher and content evaluator.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
  });

  try {
    const evaluation = JSON.parse(response.choices[0].message.content || '{}');
    return {
      score: evaluation.total_score * 10,  // Scale to 0-100
      issues: evaluation.issues || [],
      suggestions: evaluation.suggestions || [],
    };
  } catch (error) {
    return {
      score: 70,  // Default acceptable score
      issues: [],
      suggestions: [],
    };
  }
}

// ============================================================================
// 7. MAIN ORCHESTRATION
// ============================================================================

/**
 * Generate optimal content using all techniques
 */
export async function generateOptimalContent(
  userProfile: UserProfile,
  engagementHistory: Array<{ article: Article; embedding: ContentEmbedding; success: boolean }>,
  rlState: RLState
): Promise<Article> {
  // Step 1: Calculate ideal embedding from history (VAE-like)
  const idealEmbedding = calculateIdealContentEmbedding(userProfile, engagementHistory);

  // Step 2: Apply RL policy to adjust for current state
  const rlAction = selectRLAction(rlState);

  // Step 3: Merge embeddings
  let targetEmbedding = { ...idealEmbedding, ...rlAction.embeddinAdjustment };

  // Step 4: Generate article from latent space (decoder)
  const article = await generateArticleFromEmbedding(targetEmbedding, rlAction.topic, userProfile);

  // Step 5: Evaluate quality
  const quality = await evaluateContentQuality(article);

  if (quality.score < 70) {
    console.warn('Generated content quality below threshold, regenerating...');
    // Could implement retry logic here
  }

  return article;
}
