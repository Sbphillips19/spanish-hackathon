/**
 * News API Route
 * Fetches live news articles from Spanish RSS feeds
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  fetchNewsByCategory,
  fetchNewsByInterests,
  fetchAllNews,
  NewsCategory,
} from '@/lib/newsRssFeed';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category') as NewsCategory | null;
    const interests = searchParams.get('interests')?.split(',') as NewsCategory[] | undefined;
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    let articles;

    if (category) {
      // Fetch by specific category
      articles = await fetchNewsByCategory(category, limit);
    } else if (interests && interests.length > 0) {
      // Fetch by user interests
      articles = await fetchNewsByInterests(interests, limit);
    } else {
      // Fetch all news
      articles = await fetchAllNews(limit);
    }

    return NextResponse.json({
      success: true,
      articles,
      count: articles.length,
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch news articles',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { interests, limit = 20 } = body;

    if (!interests || !Array.isArray(interests)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request. "interests" must be an array of categories.',
        },
        { status: 400 }
      );
    }

    const articles = await fetchNewsByInterests(interests, limit);

    return NextResponse.json({
      success: true,
      articles,
      count: articles.length,
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch news articles',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
