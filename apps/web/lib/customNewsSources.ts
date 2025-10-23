/**
 * Custom News Sources Manager
 * Allows users to add their own RSS feeds from any source
 */

export interface CustomNewsSource {
  id: string;
  name: string;
  url: string;
  category: string; // Can be any custom category
  language: string;
  description?: string;
  addedBy: string; // user ID
  createdAt: Date;
  isActive: boolean;
}

/**
 * Predefined sources users can easily add
 * Covers diverse topics: pets, animals, coding, science, etc.
 */
export const SUGGESTED_SOURCES: Omit<CustomNewsSource, 'id' | 'addedBy' | 'createdAt'>[] = [
  // Coding & Technology
  {
    name: 'Hacker News ES',
    url: 'https://hnrss.org/newest',
    category: 'coding',
    language: 'es',
    description: 'Tech news and programming discussions',
    isActive: true,
  },
  {
    name: 'Dev.to Spanish',
    url: 'https://dev.to/feed/tag/spanish',
    category: 'coding',
    language: 'es',
    description: 'Programming articles and tutorials',
    isActive: true,
  },

  // Animals & Nature
  {
    name: 'National Geographic Español',
    url: 'https://www.nationalgeographic.com.es/feed',
    category: 'animals',
    language: 'es',
    description: 'Wildlife, nature, and science',
    isActive: true,
  },
  {
    name: 'Animales y Mascotas',
    url: 'https://www.expertoanimal.com/rss',
    category: 'pets',
    language: 'es',
    description: 'Pet care and animal welfare',
    isActive: true,
  },

  // Science
  {
    name: 'Muy Interesante',
    url: 'https://www.muyinteresante.es/feed',
    category: 'science',
    language: 'es',
    description: 'Science, technology, and curiosities',
    isActive: true,
  },
  {
    name: 'Ciencia y Tecnología',
    url: 'https://www.agenciasinc.es/rss',
    category: 'science',
    language: 'es',
    description: 'Scientific research news',
    isActive: true,
  },

  // Entertainment & Gaming
  {
    name: 'IGN España',
    url: 'https://es.ign.com/feed.xml',
    category: 'gaming',
    language: 'es',
    description: 'Video game news and reviews',
    isActive: true,
  },
  {
    name: 'Cine y Series',
    url: 'https://www.sensacine.com/rss/noticias.xml',
    category: 'entertainment',
    language: 'es',
    description: 'Movies and TV shows',
    isActive: true,
  },

  // Lifestyle
  {
    name: 'Cocina y Recetas',
    url: 'https://www.directoalpaladar.com/atom.xml',
    category: 'food',
    language: 'es',
    description: 'Recipes and cooking tips',
    isActive: true,
  },
  {
    name: 'Viajar',
    url: 'https://www.traveler.es/rss',
    category: 'travel',
    language: 'es',
    description: 'Travel destinations and tips',
    isActive: true,
  },

  // Business & Finance
  {
    name: 'Expansión Economía',
    url: 'https://e00-expansion.uecdn.es/rss/portada.xml',
    category: 'business',
    language: 'es',
    description: 'Business and economics news',
    isActive: true,
  },

  // Sports
  {
    name: 'Marca Deportes',
    url: 'https://e00-marca.uecdn.es/rss/portada.xml',
    category: 'sports',
    language: 'es',
    description: "Spain's leading sports newspaper",
    isActive: true,
  },
  {
    name: 'AS Deportes',
    url: 'https://as.com/rss/tags/ultimas_noticias.xml',
    category: 'sports',
    language: 'es',
    description: 'Sports coverage',
    isActive: true,
  },
];

/**
 * Validate RSS feed URL
 */
export function validateRSSUrl(url: string): { valid: boolean; error?: string } {
  try {
    const parsedUrl = new URL(url);

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return { valid: false, error: 'URL must use HTTP or HTTPS protocol' };
    }

    // Check if URL looks like an RSS feed
    const urlLower = url.toLowerCase();
    const isLikelyRSS =
      urlLower.includes('rss') ||
      urlLower.includes('feed') ||
      urlLower.endsWith('.xml') ||
      urlLower.includes('/atom');

    if (!isLikelyRSS) {
      return {
        valid: false,
        error: 'URL does not appear to be an RSS feed. Look for URLs containing "rss", "feed", or ending in ".xml"',
      };
    }

    return { valid: true };
  } catch (error) {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Generate unique ID for custom source
 */
export function generateSourceId(): string {
  return `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get all available categories (default + custom)
 */
export function getAllCategories(customSources: CustomNewsSource[]): string[] {
  const defaultCategories = [
    'sports',
    'politics',
    'technology',
    'business',
    'culture',
    'science',
    'health',
    'entertainment',
  ];

  const customCategories = customSources
    .map(source => source.category)
    .filter(cat => !defaultCategories.includes(cat));

  return [...new Set([...defaultCategories, ...customCategories])];
}

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  CUSTOM_SOURCES: 'news_custom_sources',
  USER_CATEGORIES: 'news_user_categories',
};

/**
 * Save custom sources to local storage
 */
export function saveCustomSources(sources: CustomNewsSource[]): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_SOURCES, JSON.stringify(sources));
  }
}

/**
 * Load custom sources from local storage
 */
export function loadCustomSources(): CustomNewsSource[] {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(STORAGE_KEYS.CUSTOM_SOURCES);
    if (stored) {
      try {
        const sources = JSON.parse(stored);
        // Convert date strings back to Date objects
        return sources.map((source: any) => ({
          ...source,
          createdAt: new Date(source.createdAt),
        }));
      } catch (error) {
        console.error('Error loading custom sources:', error);
        return [];
      }
    }
  }
  return [];
}

/**
 * Add custom source
 */
export function addCustomSource(
  source: Omit<CustomNewsSource, 'id' | 'createdAt'>,
  existingSources: CustomNewsSource[]
): CustomNewsSource[] {
  const newSource: CustomNewsSource = {
    ...source,
    id: generateSourceId(),
    createdAt: new Date(),
  };

  const updated = [...existingSources, newSource];
  saveCustomSources(updated);
  return updated;
}

/**
 * Remove custom source
 */
export function removeCustomSource(
  sourceId: string,
  existingSources: CustomNewsSource[]
): CustomNewsSource[] {
  const updated = existingSources.filter(source => source.id !== sourceId);
  saveCustomSources(updated);
  return updated;
}

/**
 * Toggle source active status
 */
export function toggleSourceActive(
  sourceId: string,
  existingSources: CustomNewsSource[]
): CustomNewsSource[] {
  const updated = existingSources.map(source =>
    source.id === sourceId ? { ...source, isActive: !source.isActive } : source
  );
  saveCustomSources(updated);
  return updated;
}

/**
 * Get category display name
 */
export function getCategoryDisplayName(category: string): string {
  const displayNames: Record<string, string> = {
    sports: 'Deportes',
    politics: 'Política',
    technology: 'Tecnología',
    business: 'Negocios',
    culture: 'Cultura',
    science: 'Ciencia',
    health: 'Salud',
    entertainment: 'Entretenimiento',
    coding: 'Programación',
    pets: 'Mascotas',
    animals: 'Animales',
    gaming: 'Videojuegos',
    food: 'Comida',
    travel: 'Viajes',
  };

  return displayNames[category] || category.charAt(0).toUpperCase() + category.slice(1);
}
