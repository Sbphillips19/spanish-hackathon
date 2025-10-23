import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

const MAX_WORDS = 60;

export async function POST(request: NextRequest) {
  try {
    const { words } = await request.json() as { words?: unknown };

    if (!Array.isArray(words) || words.length === 0) {
      return NextResponse.json(
        { error: 'Request must include non-empty "words" array.' },
        { status: 400 },
      );
    }

    const normalized = words
      .map((word) => (typeof word === 'string' ? word.trim() : ''))
      .filter((word) => word.length > 0);

    if (normalized.length === 0) {
      return NextResponse.json(
        { error: 'No valid words provided.' },
        { status: 400 },
      );
    }

    const uniqueWords = Array.from(new Set(normalized));

    if (uniqueWords.length > MAX_WORDS) {
      return NextResponse.json(
        {
          error: `Too many words requested. Maximum ${MAX_WORDS} per request.`,
          limit: MAX_WORDS,
        },
        { status: 400 },
      );
    }

    const systemPrompt = `You are a precise Spanish to English translator.
Return the translation for each word exactly as requested.
Respond strictly in JSON with the following shape:
{
  "translations": {
    "spanish_word": {
      "english": "english translation",
      "notes": "optional short note about usage or nuance"
    }
  }
}
Only include keys for the words provided.
Use lowercase keys matching the original word casing (except for proper nouns).
If a translation is uncertain, provide your best guess in English.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Translate each of these Spanish words to English:\n${uniqueWords.join('\n')}`,
        },
      ],
      temperature: 0,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content ?? '{}';
    const parsed = JSON.parse(content) as {
      translations?: Record<string, { english: string; notes?: string }>;
    };

    if (!parsed.translations) {
      return NextResponse.json(
        { error: 'Failed to parse translations from model response.' },
        { status: 502 },
      );
    }

    return NextResponse.json({
      translations: parsed.translations,
      meta: {
        requested: normalized.length,
        unique: uniqueWords.length,
      },
    });
  } catch (error) {
    console.error('Error translating words:', error);
    return NextResponse.json(
      { error: 'Failed to translate words' },
      { status: 500 },
    );
  }
}
