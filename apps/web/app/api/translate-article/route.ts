import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const { title, content } = await request.json() as {
      title: string;
      content: string;
    };

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const systemPrompt = `You are a professional English-to-Spanish translator. Translate articles naturally while preserving the tone and style.

CRITICAL: Respond with JSON containing the Spanish translations.`;

    const userPrompt = `Translate this English article to Spanish:

Title: ${title}

Content: ${content.substring(0, 2000)}${content.length > 2000 ? '...' : ''}

Respond with JSON:
{
  "title": "Spanish translation of title",
  "content": "Spanish translation of full content"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const translated = JSON.parse(response.choices[0]?.message?.content || '{}');

    console.log('✅ Translation successful:', {
      originalTitle: title.substring(0, 50),
      translatedTitle: translated.title?.substring(0, 50),
    });

    return NextResponse.json({
      success: true,
      title: translated.title || title,
      content: translated.content || content,
    });
  } catch (error) {
    console.error('❌ Translation failed:', error);
    return NextResponse.json(
      { error: 'Translation failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
