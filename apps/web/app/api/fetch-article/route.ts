import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Fetch the article content from the URL
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,es;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Cache-Control': 'max-age=0',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();

    // Load HTML with Cheerio
    const $ = cheerio.load(html);

    // Remove unwanted elements
    $('script, style, nav, header, footer, aside, iframe, noscript, .ad, .advertisement, .social-share, .comments').remove();

    // Extract title
    let title = $('meta[property="og:title"]').attr('content') ||
                $('meta[name="twitter:title"]').attr('content') ||
                $('h1').first().text() ||
                $('title').text() ||
                'Untitled Article';
    title = title.trim();

    // Try multiple content extraction strategies
    let content = '';

    // Strategy 1: Use article schema or meta tags
    const articleBody = $('meta[property="og:description"]').attr('content') ||
                        $('meta[name="description"]').attr('content') ||
                        '';

    // Strategy 2: Find article/main content areas (ordered by specificity)
    const contentSelectors = [
      'article[role="main"]',
      'div[role="main"]',
      'article',
      'main article',
      'main',
      '.article-body',
      '.article-content',
      '.post-content',
      '.entry-content',
      '.content-body',
      '.story-body',
      '[itemprop="articleBody"]',
      '.article__body',
      '.post__content',
    ];

    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length) {
        // Get text from paragraphs
        const paragraphs = element.find('p').map((_, el) => $(el).text().trim()).get();
        if (paragraphs.length > 0) {
          content = paragraphs.join('\n\n');
          break;
        }
      }
    }

    // Strategy 3: If still no content, find all paragraphs in body
    if (!content) {
      const allParagraphs = $('body p')
        .map((_, el) => $(el).text().trim())
        .get()
        .filter(text => text.length > 50); // Only meaningful paragraphs

      if (allParagraphs.length > 0) {
        content = allParagraphs.join('\n\n');
      }
    }

    // Strategy 4: Use meta description as fallback
    if (!content && articleBody) {
      content = articleBody;
    }

    // Clean up content
    content = content
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/\n\s*\n/g, '\n\n') // Remove extra blank lines
      .trim();

    // Limit content length to prevent token overflow
    if (content.length > 5000) {
      content = content.substring(0, 5000) + '...';
    }

    // Extract source from URL
    const urlObj = new URL(url);
    const source = urlObj.hostname.replace('www.', '');

    // Validation
    if (!content || content.length < 50) {
      // Try one more time with a more aggressive approach
      const bodyText = $('body').text()
        .replace(/\s+/g, ' ')
        .trim();

      if (bodyText.length > 100) {
        content = bodyText.substring(0, 5000);
      } else {
        return NextResponse.json({
          error: 'Could not extract meaningful content from this URL',
          details: 'The page might be JavaScript-rendered, behind a paywall, or require authentication',
          title,
          source,
          url,
        }, { status: 422 });
      }
    }

    return NextResponse.json({
      title,
      content: content || 'Content could not be extracted',
      source,
      url,
      wordCount: content.split(' ').length,
      extractionMethod: content === articleBody ? 'meta-description' : 'html-parsing',
    });

  } catch (error) {
    console.error('Error fetching article:', error);

    // Provide more helpful error messages
    let errorMessage = 'Failed to fetch article';
    let details = error instanceof Error ? error.message : 'Unknown error';

    if (error instanceof TypeError && error.message.includes('fetch')) {
      errorMessage = 'Network error while fetching article';
      details = 'The URL might be invalid, require authentication, or block automated access';
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details,
      },
      { status: 500 }
    );
  }
}
