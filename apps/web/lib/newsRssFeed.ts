/**
 * RSS News Feed Service
 * Fetches live news articles from Spanish news sources
 */

import Parser from 'rss-parser';

export type NewsCategory = 'sports' | 'politics' | 'technology' | 'business' | 'entertainment' | 'health' | 'science' | 'culture';

export interface NewsArticle {
  title: string;
  content: string;
  link: string;
  pubDate: Date;
  source: string;
  category: NewsCategory;
  imageUrl?: string;
  author?: string;
}

interface RSSFeed {
  url: string;
  source: string;
  category: NewsCategory;
}

/**
 * Spanish News RSS Feeds
 * All major Spanish news sources with RSS feeds
 */
const RSS_FEEDS: RSSFeed[] = [
  // El País - Spain's most read newspaper
  { url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada', source: 'El País', category: 'politics' },
  { url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/deportes/portada', source: 'El País', category: 'sports' },
  { url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/tecnologia/portada', source: 'El País', category: 'technology' },
  { url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/economia/portada', source: 'El País', category: 'business' },
  { url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/cultura/portada', source: 'El País', category: 'culture' },

  // BBC Mundo - BBC in Spanish
  { url: 'https://feeds.bbci.co.uk/mundo/rss.xml', source: 'BBC Mundo', category: 'politics' },

  // 20 Minutos - Free Spanish daily
  { url: 'https://www.20minutos.es/rss/', source: '20 Minutos', category: 'politics' },
  { url: 'https://www.20minutos.es/rss/deportes/', source: '20 Minutos', category: 'sports' },
  { url: 'https://www.20minutos.es/rss/tecnologia/', source: '20 Minutos', category: 'technology' },

  // Marca - Spain's leading sports newspaper
  { url: 'https://e00-marca.uecdn.es/rss/portada.xml', source: 'Marca', category: 'sports' },

  // AS - Sports newspaper
  { url: 'https://as.com/rss/tags/ultimas_noticias.xml', source: 'AS', category: 'sports' },

  // El Mundo - Major Spanish newspaper
  { url: 'https://e00-elmundo.uecdn.es/elmundo/rss/portada.xml', source: 'El Mundo', category: 'politics' },
  { url: 'https://e00-elmundo.uecdn.es/elmundo/rss/deportes.xml', source: 'El Mundo', category: 'sports' },
  { url: 'https://e00-elmundo.uecdn.es/elmundo/rss/tecnologia.xml', source: 'El Mundo', category: 'technology' },
];

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['enclosure', 'enclosure'],
    ]
  }
});

/**
 * Deduplicate articles by link URL
 * Prevents the same article from appearing multiple times across different feeds
 */
function deduplicateArticles(articles: NewsArticle[]): NewsArticle[] {
  const seen = new Set<string>();
  return articles.filter(article => {
    if (!article.link || seen.has(article.link)) {
      return false;
    }
    seen.add(article.link);
    return true;
  });
}

/**
 * Fetch news articles from RSS feeds by category
 */
export async function fetchNewsByCategory(
  category: NewsCategory,
  limit: number = 10
): Promise<NewsArticle[]> {
  const feeds = RSS_FEEDS.filter(feed => feed.category === category);

  const articles: NewsArticle[] = [];

  for (const feed of feeds) {
    try {
      const feedData = await parser.parseURL(feed.url);

      for (const item of feedData.items.slice(0, limit)) {
        // Extract image URL from various possible fields
        let imageUrl: string | undefined;
        if (item.enclosure?.url) {
          imageUrl = item.enclosure.url;
        } else if ((item as any).mediaContent?.$ ?.url) {
          imageUrl = (item as any).mediaContent.$.url;
        } else if ((item as any).mediaThumbnail?.$ ?.url) {
          imageUrl = (item as any).mediaThumbnail.$.url;
        }

        articles.push({
          title: item.title || '',
          content: item.contentSnippet || item.content || '',
          link: item.link || '',
          pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
          source: feed.source,
          category: feed.category,
          imageUrl,
          author: item.creator || item.author,
        });
      }
    } catch (error) {
      console.error(`Error fetching RSS feed from ${feed.source}:`, error);
      // Continue with other feeds even if one fails
    }
  }

  // Sort by date (newest first)
  articles.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  // Remove duplicates before returning
  const uniqueArticles = deduplicateArticles(articles);

  return uniqueArticles.slice(0, limit);
}

/**
 * Fetch news from all categories
 */
export async function fetchAllNews(limit: number = 50): Promise<NewsArticle[]> {
  const allArticles: NewsArticle[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const feedData = await parser.parseURL(feed.url);

      for (const item of feedData.items.slice(0, 5)) {
        let imageUrl: string | undefined;
        if (item.enclosure?.url) {
          imageUrl = item.enclosure.url;
        } else if ((item as any).mediaContent?.$ ?.url) {
          imageUrl = (item as any).mediaContent.$.url;
        } else if ((item as any).mediaThumbnail?.$ ?.url) {
          imageUrl = (item as any).mediaThumbnail.$.url;
        }

        allArticles.push({
          title: item.title || '',
          content: item.contentSnippet || item.content || '',
          link: item.link || '',
          pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
          source: feed.source,
          category: feed.category,
          imageUrl,
          author: item.creator || item.author,
        });
      }
    } catch (error) {
      console.error(`Error fetching RSS feed from ${feed.source}:`, error);
    }
  }

  // Sort by date (newest first)
  allArticles.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  // Remove duplicates before returning
  const uniqueArticles = deduplicateArticles(allArticles);

  return uniqueArticles.slice(0, limit);
}

/**
 * Fetch news based on user interests
 */
export async function fetchNewsByInterests(
  interests: NewsCategory[],
  limit: number = 20
): Promise<NewsArticle[]> {
  if (interests.length === 0) {
    return fetchAllNews(limit);
  }

  const articles: NewsArticle[] = [];
  const articlesPerCategory = Math.ceil(limit / interests.length);

  for (const interest of interests) {
    const categoryArticles = await fetchNewsByCategory(interest, articlesPerCategory);
    articles.push(...categoryArticles);
  }

  // Sort by date (newest first)
  articles.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  // Remove duplicates before returning (fetchNewsByCategory already deduplicates per category, but this ensures no duplicates across categories)
  const uniqueArticles = deduplicateArticles(articles);

  return uniqueArticles.slice(0, limit);
}

/**
 * Get available news categories
 */
export function getAvailableCategories(): NewsCategory[] {
  return ['sports', 'politics', 'technology', 'business', 'entertainment', 'health', 'science', 'culture'];
}

/**
 * Format relative time for article display (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) {
    return `hace ${minutes} minuto${minutes !== 1 ? 's' : ''}`;
  } else if (hours < 24) {
    return `hace ${hours} hora${hours !== 1 ? 's' : ''}`;
  } else if (days < 7) {
    return `hace ${days} día${days !== 1 ? 's' : ''}`;
  } else {
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
