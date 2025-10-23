/**
 * Multi-Modal Content Generation
 * Generates text + images + audio for immersive learning
 *
 * Techniques:
 * - DALL-E 3 for image generation
 * - GPT-4 Vision for image analysis
 * - Text-to-Speech for audio
 * - Cross-modal consistency checking
 */

import OpenAI from 'openai';
import type { Article } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================================================
// 1. IMAGE GENERATION FOR ARTICLES
// ============================================================================

export interface GeneratedImage {
  url: string;
  prompt: string;
  revisedPrompt?: string;
  altText: string;
}

/**
 * Generate contextually relevant image for an article
 */
export async function generateArticleImage(
  article: Article,
  style: 'photorealistic' | 'illustration' | 'minimalist' | 'educational' = 'illustration'
): Promise<GeneratedImage> {
  // Create image prompt from article content
  const imagePrompt = await createImagePrompt(article, style);

  try {
    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt: imagePrompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      style: style === 'photorealistic' ? 'natural' : 'vivid',
    });

    const image = response.data[0];

    return {
      url: image.url!,
      prompt: imagePrompt,
      revisedPrompt: image.revised_prompt,
      altText: `Illustration for article: ${article.title}`,
    };
  } catch (error) {
    console.error('Error generating image:', error);
    throw new Error('Failed to generate image');
  }
}

/**
 * Create optimized image prompt from article content
 */
async function createImagePrompt(
  article: Article,
  style: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are an expert at creating DALL-E image prompts. Create prompts that are:
- Culturally appropriate for Spanish language learners
- Visually clear and educational
- Safe and appropriate for all ages
- Optimized for ${style} style`,
      },
      {
        role: 'user',
        content: `Create a DALL-E prompt for this Spanish learning article:

Title: ${article.title}
Content: ${article.content.substring(0, 500)}
Style: ${style}

Return ONLY the image prompt (no explanations or JSON).`,
      },
    ],
    temperature: 0.7,
    max_tokens: 200,
  });

  return response.choices[0].message.content || 'A colorful educational illustration';
}

// ============================================================================
// 2. VOCABULARY CARD IMAGE GENERATION
// ============================================================================

export interface VocabularyCard {
  word: string;
  translation: string;
  image: GeneratedImage;
  exampleSentence: string;
  phonetic: string;
}

/**
 * Generate visual vocabulary cards with AI-generated images
 */
export async function generateVocabularyCard(
  word: string,
  translation: string,
  context?: string
): Promise<VocabularyCard> {
  // Generate image for the word
  const imagePrompt = `A simple, clear, educational illustration of "${translation}" (${word} in Spanish). Minimalist style, bright colors, suitable for language learning. No text in image.`;

  const imageResponse = await openai.images.generate({
    model: 'dall-e-3',
    prompt: imagePrompt,
    n: 1,
    size: '1024x1024',
    quality: 'standard',
    style: 'vivid',
  });

  // Generate example sentence
  const sentenceResponse = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a Spanish teacher creating example sentences.',
      },
      {
        role: 'user',
        content: `Create a simple, natural Spanish sentence using the word "${word}" (${translation}).

Context: ${context || 'general use'}

Return ONLY valid JSON:
{
  "sentence": "Spanish sentence",
  "translation": "English translation",
  "phonetic": "pronunciation guide"
}`,
      },
    ],
    temperature: 0.7,
  });

  const generated = JSON.parse(sentenceResponse.choices[0].message.content || '{}');

  return {
    word,
    translation,
    image: {
      url: imageResponse.data[0].url!,
      prompt: imagePrompt,
      revisedPrompt: imageResponse.data[0].revised_prompt,
      altText: `Visual representation of ${translation}`,
    },
    exampleSentence: generated.sentence,
    phonetic: generated.phonetic,
  };
}

// ============================================================================
// 3. COMIC STRIP GENERATION (Story-Based Learning)
// ============================================================================

export interface ComicPanel {
  image: GeneratedImage;
  dialogue: string;
  translation: string;
  panelNumber: number;
}

export interface ComicStrip {
  title: string;
  panels: ComicPanel[];
  vocabulary: string[];
  difficulty: number;
}

/**
 * Generate a comic strip story for immersive learning
 */
export async function generateComicStrip(
  topic: string,
  difficulty: number,
  panelCount: number = 4
): Promise<ComicStrip> {
  // Step 1: Generate story script
  const scriptResponse = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are a creative Spanish teacher making educational comic strips.',
      },
      {
        role: 'user',
        content: `Create a ${panelCount}-panel comic strip story in Spanish about "${topic}".

Difficulty: ${difficulty}/5
Requirements:
- Each panel has 1-2 sentences of dialogue
- Story should be engaging and educational
- Include cultural context
- Use vocabulary appropriate for level ${difficulty}

Return ONLY valid JSON:
{
  "title": "Spanish title",
  "panels": [
    {
      "dialogue": "Spanish text",
      "translation": "English translation",
      "visual_description": "What to show in this panel"
    }
  ],
  "key_vocabulary": ["word1", "word2", "word3"]
}`,
      },
    ],
    temperature: 0.8,
  });

  const script = JSON.parse(scriptResponse.choices[0].message.content || '{}');

  // Step 2: Generate images for each panel
  const panels: ComicPanel[] = [];

  for (let i = 0; i < script.panels.length; i++) {
    const panel = script.panels[i];

    const imagePrompt = `Comic book panel: ${panel.visual_description}. Clean lines, vibrant colors, educational style, no speech bubbles or text. Panel ${i + 1} of ${panelCount}.`;

    try {
      const imageResponse = await openai.images.generate({
        model: 'dall-e-3',
        prompt: imagePrompt,
        n: 1,
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
      });

      panels.push({
        image: {
          url: imageResponse.data[0].url!,
          prompt: imagePrompt,
          revisedPrompt: imageResponse.data[0].revised_prompt,
          altText: panel.visual_description,
        },
        dialogue: panel.dialogue,
        translation: panel.translation,
        panelNumber: i + 1,
      });
    } catch (error) {
      console.error(`Error generating panel ${i + 1}:`, error);
      // Continue with other panels
    }

    // Rate limit: wait between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return {
    title: script.title,
    panels,
    vocabulary: script.key_vocabulary,
    difficulty,
  };
}

// ============================================================================
// 4. IMAGE-TO-TEXT LEARNING (Vision-Based)
// ============================================================================

/**
 * Analyze an image and generate Spanish learning content from it
 */
export async function generateContentFromImage(
  imageUrl: string,
  difficulty: number
): Promise<{
  description: string;
  vocabulary: string[];
  questions: Array<{ question: string; answer: string }>;
}> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a Spanish teacher analyzing images to create learning content.`,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Describe this image in Spanish (difficulty level ${difficulty}/5) and create learning content.

Return ONLY valid JSON:
{
  "description": "Detailed Spanish description",
  "vocabulary": ["key_word1", "key_word2", ...],
  "questions": [
    {"question": "Spanish question about image", "answer": "Spanish answer"}
  ]
}`,
          },
          {
            type: 'image_url',
            image_url: {
              url: imageUrl,
            },
          },
        ],
      },
    ],
    temperature: 0.7,
  });

  return JSON.parse(response.choices[0].message.content || '{}');
}

// ============================================================================
// 5. AUDIO GENERATION (Text-to-Speech)
// ============================================================================

export interface GeneratedAudio {
  url: string;
  duration?: number;
  text: string;
}

/**
 * Generate natural Spanish audio using OpenAI TTS
 */
export async function generateSpanishAudio(
  text: string,
  voice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer' = 'nova',
  speed: number = 0.9
): Promise<GeneratedAudio> {
  try {
    const response = await openai.audio.speech.create({
      model: 'tts-1',
      voice: voice,
      input: text,
      speed: speed,
    });

    // Convert response to data URL
    const buffer = Buffer.from(await response.arrayBuffer());
    const base64 = buffer.toString('base64');
    const dataUrl = `data:audio/mp3;base64,${base64}`;

    return {
      url: dataUrl,
      text,
    };
  } catch (error) {
    console.error('Error generating audio:', error);
    throw new Error('Failed to generate audio');
  }
}

// ============================================================================
// 6. COMPLETE MULTI-MODAL LESSON
// ============================================================================

export interface MultiModalLesson {
  title: string;
  textContent: string;
  images: GeneratedImage[];
  audio?: GeneratedAudio;
  vocabularyCards: VocabularyCard[];
  interactiveElements: Array<{
    type: 'quiz' | 'drag_drop' | 'match' | 'speak';
    content: any;
  }>;
}

/**
 * Generate a complete multi-modal learning lesson
 */
export async function generateMultiModalLesson(
  topic: string,
  difficulty: number,
  userPreferences: {
    includeImages: boolean;
    includeAudio: boolean;
    includeInteractive: boolean;
  }
): Promise<MultiModalLesson> {
  // 1. Generate text content
  const textResponse = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are an expert Spanish teacher creating engaging lessons.',
      },
      {
        role: 'user',
        content: `Create a Spanish learning lesson about "${topic}" at difficulty ${difficulty}/5.

Include:
- Introduction paragraph
- Main content (3-4 paragraphs)
- Key vocabulary (10 words)
- Cultural notes

Return ONLY valid JSON:
{
  "title": "Lesson title in Spanish",
  "content": "Full lesson text",
  "vocabulary": [{"word": "spanish", "translation": "english"}],
  "cultural_notes": ["note1", "note2"]
}`,
      },
    ],
    temperature: 0.7,
  });

  const lesson = JSON.parse(textResponse.choices[0].message.content || '{}');

  const multiModalLesson: MultiModalLesson = {
    title: lesson.title,
    textContent: lesson.content,
    images: [],
    vocabularyCards: [],
    interactiveElements: [],
  };

  // 2. Generate images if requested
  if (userPreferences.includeImages) {
    try {
      const mainImage = await generateArticleImage(
        {
          title: lesson.title,
          content: lesson.content,
        } as Article,
        'illustration'
      );
      multiModalLesson.images.push(mainImage);
    } catch (error) {
      console.error('Error generating lesson image:', error);
    }
  }

  // 3. Generate audio if requested
  if (userPreferences.includeAudio) {
    try {
      const audio = await generateSpanishAudio(lesson.content.substring(0, 1000), 'nova', 0.9);
      multiModalLesson.audio = audio;
    } catch (error) {
      console.error('Error generating audio:', error);
    }
  }

  // 4. Generate vocabulary cards
  for (const vocab of lesson.vocabulary.slice(0, 5)) {
    try {
      const card = await generateVocabularyCard(vocab.word, vocab.translation);
      multiModalLesson.vocabularyCards.push(card);

      // Rate limit
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Error generating card for ${vocab.word}:`, error);
    }
  }

  return multiModalLesson;
}

// ============================================================================
// 7. CROSS-MODAL CONSISTENCY CHECK
// ============================================================================

/**
 * Verify that generated image matches the text content
 */
export async function verifyImageTextConsistency(
  text: string,
  imageUrl: string
): Promise<{
  isConsistent: boolean;
  explanation: string;
  confidence: number;
}> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You verify if images match text descriptions accurately.',
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Does this image accurately represent this text?

Text: ${text}

Return ONLY valid JSON:
{
  "is_consistent": true/false,
  "explanation": "Brief explanation",
  "confidence": 0-1
}`,
          },
          {
            type: 'image_url',
            image_url: { url: imageUrl },
          },
        ],
      },
    ],
    temperature: 0.3,
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');

  return {
    isConsistent: result.is_consistent,
    explanation: result.explanation,
    confidence: result.confidence,
  };
}
