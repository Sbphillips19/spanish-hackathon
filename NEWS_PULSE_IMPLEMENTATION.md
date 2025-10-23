# News Pulse - Live Spanish News with Text-to-Speech

## Overview

News Pulse fetches real-time news articles from Spanish news sources and reads them aloud using text-to-speech. This feature helps Spanish language learners stay informed while practicing listening comprehension.

## Features

- ✅ **Live RSS Feeds** from major Spanish news sources (El País, BBC Mundo, Marca, AS, 20 Minutos, El Mundo)
- ✅ **Category Filtering** (Politics, Sports, Technology, Business, Culture)
- ✅ **Spanish Text-to-Speech** with adjustable speed for language learners
- ✅ **Personalized News** based on user interests
- ✅ **Article Metadata** (source, publish date, images)
- ✅ **Mobile-Responsive** UI

## Installation

### 1. Install Dependencies

The project needs `rss-parser` to fetch RSS feeds. Since this is a monorepo with workspace setup issues, you have two options:

**Option A: Switch to pnpm (Recommended)**
```bash
npm install -g pnpm
pnpm install
```

**Option B: Fix npm workspaces**
Remove `"workspace:*"` from `packages/scripts/package.json` and replace with the actual version or use `"*"`.

### 2. Add rss-parser to package.json

Already added to `apps/web/package.json`:
```json
"rss-parser": "^3.13.0"
```

## Implementation

### 1. RSS Feed Service (`apps/web/lib/newsRssFeed.ts`)

Handles fetching and parsing news from Spanish RSS feeds:

```typescript
import { fetchNewsByCategory, fetchNewsByInterests, NewsCategory } from '@/lib/newsRssFeed';

// Fetch sports news
const sportsArticles = await fetchNewsByCategory('sports', 10);

// Fetch based on user interests
const personalizedNews = await fetchNewsByInterests(['sports', 'technology'], 20);

// Get all news
const allNews = await fetchAllNews(50);
```

**Available News Sources:**
- **El País**: Politics, Sports, Technology, Business, Culture
- **BBC Mundo**: General news
- **20 Minutos**: Politics, Sports, Technology
- **Marca**: Sports (Spain's #1 sports newspaper)
- **AS**: Sports
- **El Mundo**: Politics, Sports, Technology

**Supported Categories:**
- `sports` - Deportes
- `politics` - Política
- `technology` - Tecnología
- `business` - Negocios
- `entertainment` - Entretenimiento
- `health` - Salud
- `science` - Ciencia
- `culture` - Cultura

### 2. News API Route (`apps/web/app/api/news/route.ts`)

RESTful API endpoint for fetching news:

**GET Request:**
```bash
# All news
GET /api/news?limit=20

# By category
GET /api/news?category=sports&limit=10

# By interests
GET /api/news?interests=sports,technology&limit=15
```

**POST Request:**
```bash
POST /api/news
Content-Type: application/json

{
  "interests": ["sports", "politics"],
  "limit": 20
}
```

**Response:**
```json
{
  "success": true,
  "articles": [
    {
      "title": "Article title in Spanish",
      "content": "Article preview text...",
      "link": "https://...",
      "pubDate": "2025-10-23T12:00:00.000Z",
      "source": "El País",
      "category": "sports",
      "imageUrl": "https://...",
      "author": "Author name"
    }
  ],
  "count": 20
}
```

### 3. NewsPulse Component (`apps/web/components/NewsPulse.tsx`)

React component with text-to-speech functionality:

```tsx
import NewsPulse from '@/components/NewsPulse';

// Basic usage
<NewsPulse />

// With user interests
<NewsPulse userInterests={['sports', 'technology']} limit={20} />
```

**Features:**
- Category filter buttons
- Play/Stop buttons for each article
- "Read more" links to original sources
- Responsive card layout
- Article images and metadata
- Spanish text-to-speech with slower rate (0.9x) for learners

### 4. Text-to-Speech Hook (`apps/web/hooks/useTextToSpeech.ts`)

Reusable hook for TTS functionality:

```tsx
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

function MyComponent() {
  const { speak, stop, pause, resume, isPlaying, isSupported, voices } = useTextToSpeech({
    lang: 'es-ES',
    rate: 0.9,
    pitch: 1,
    volume: 1
  });

  const handleSpeak = () => {
    speak('Hola, esto es una prueba de texto a voz en español.');
  };

  return (
    <div>
      <button onClick={handleSpeak} disabled={!isSupported}>
        {isPlaying ? 'Stop' : 'Speak'}
      </button>
      <button onClick={pause}>Pause</button>
      <button onClick={resume}>Resume</button>
    </div>
  );
}
```

## Usage Example

### Add to an Existing Page

```tsx
// app/news/page.tsx
import NewsPulse from '@/components/NewsPulse';

export default function NewsPage() {
  const userInterests = ['sports', 'technology']; // From user profile

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">News Pulse</h1>
      <NewsPulse userInterests={userInterests} limit={30} />
    </div>
  );
}
```

### Integrate with Existing User Preferences

```tsx
// Use with your existing user preference system
import { useUserPreferences } from '@/hooks/useUserPreferences';
import NewsPulse from '@/components/NewsPulse';

export default function PersonalizedNews() {
  const { preferences } = useUserPreferences();

  // Map your existing topic preferences to news categories
  const newsInterests = preferences.likedTopics
    .map(topic => mapTopicToNewsCategory(topic))
    .filter(Boolean);

  return <NewsPulse userInterests={newsInterests} />;
}
```

## Integration with Thompson Sampling

To integrate live news with your existing Thompson Sampling recommendation system:

1. **Track news article engagement** like you do for curated articles
2. **Store article features** (category, source, length) in preferences
3. **Use Thompson Sampling** to select which categories to show
4. **Update preferences** based on play/read actions

```typescript
// Example integration
import { updateArticlePreferences } from '@/lib/articleRecommendation';
import { fetchNewsByInterests } from '@/lib/newsRssFeed';

async function getPersonalizedNews(userProfile: UserProfile) {
  // Get optimal news categories using Thompson Sampling
  const optimalCategories = selectOptimalNewsCategories(userProfile);

  // Fetch news
  const articles = await fetchNewsByInterests(optimalCategories, 20);

  return articles;
}

function handleArticlePlay(article: NewsArticle, didComplete: boolean) {
  // Update Thompson Sampling based on engagement
  updateArticlePreferences(
    {
      topic: article.category,
      length: article.content.length < 500 ? 'short' : 'long',
      // ... other features
    },
    didComplete // success = listened to completion
  );
}
```

## Browser Compatibility

**Text-to-Speech Support:**
- ✅ Chrome/Edge (excellent Spanish voices)
- ✅ Safari (good Spanish voices)
- ✅ Firefox (basic support)
- ❌ IE11 (not supported)

**Check support in code:**
```typescript
const isSupported = 'speechSynthesis' in window;
```

## Performance Considerations

1. **RSS Feed Caching**: Consider caching RSS feeds for 5-15 minutes to reduce load
2. **Image Loading**: Images use lazy loading and error handling
3. **API Rate Limiting**: RSS feeds don't have strict rate limits, but be respectful
4. **Text-to-Speech**: Only one article can play at a time (handled automatically)

## Future Enhancements

- [ ] **Server-side caching** of RSS feeds with Redis
- [ ] **Podcast mode** - continuous playback of multiple articles
- [ ] **Difficulty rating** for articles (like existing curated articles)
- [ ] **Word-by-word translation** (like existing ArticleView component)
- [ ] **Save articles** for later reading
- [ ] **Offline mode** with saved articles
- [ ] **Voice selection** UI for different Spanish accents
- [ ] **Playback speed control** for advanced learners
- [ ] **Article history** and progress tracking

## File Structure

```
apps/web/
├── lib/
│   └── newsRssFeed.ts          # RSS feed fetching service
├── app/
│   └── api/
│       └── news/
│           └── route.ts         # News API endpoint
├── components/
│   └── NewsPulse.tsx           # News display component with TTS
└── hooks/
    └── useTextToSpeech.ts      # Reusable TTS hook
```

## API Endpoints

### GET /api/news
Fetch news articles with optional filtering

**Query Parameters:**
- `category` - Filter by specific category
- `interests` - Comma-separated list of categories
- `limit` - Number of articles to return (default: 20)

### POST /api/news
Fetch personalized news based on user interests

**Request Body:**
```json
{
  "interests": ["sports", "technology"],
  "limit": 20
}
```

## Testing

```bash
# Test RSS feed fetching
curl "http://localhost:3000/api/news?category=sports&limit=5"

# Test with interests
curl -X POST http://localhost:3000/api/news \
  -H "Content-Type: application/json" \
  -d '{"interests": ["sports", "technology"], "limit": 10}'
```

## Troubleshooting

### No articles showing
- Check internet connection
- Verify RSS feed URLs are accessible
- Check browser console for CORS errors
- Some feeds may be temporarily unavailable

### Text-to-speech not working
- Verify browser support (`'speechSynthesis' in window`)
- Check if Spanish voices are installed on the system
- Try different browser (Chrome has best support)
- On iOS, ensure Silent Mode is off

### Installation issues
- Use `pnpm install` instead of `npm install`
- Or remove `workspace:*` protocol from package.json files

## Credits

**News Sources:**
- [El País](https://elpais.com) - Spain's most-read newspaper
- [BBC Mundo](https://www.bbc.com/mundo) - BBC in Spanish
- [20 Minutos](https://www.20minutos.es) - Free Spanish daily
- [Marca](https://www.marca.com) - Leading sports newspaper
- [AS](https://as.com) - Sports coverage
- [El Mundo](https://www.elmundo.es) - Major Spanish newspaper

## License

Part of the Spanish Learning Platform - All rights reserved
