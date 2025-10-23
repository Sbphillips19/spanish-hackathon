# Complete News Pulse System - Implementation Guide

## 🎯 Overview

A comprehensive news reading platform for Spanish language learners that:
- **Fetches live news** from Spanish RSS feeds (customizable sources)
- **Reads articles aloud** with Spanish text-to-speech
- **Tracks difficult words** and removes them when mastered
- **Monitors screen time** and engagement
- **Personalizes content** based on interests

---

## 📁 Files Created

### Core Services
1. **`apps/web/lib/newsRssFeed.ts`** - RSS feed fetching and parsing
2. **`apps/web/lib/customNewsSources.ts`** - Custom RSS source management
3. **`apps/web/lib/wordDifficultyTracker.ts`** - Word difficulty tracking system

### Hooks
4. **`apps/web/hooks/useTextToSpeech.ts`** - Spanish TTS functionality
5. **`apps/web/hooks/useScreenTimeTracker.ts`** - Screen time and engagement tracking

### Components
6. **`apps/web/components/NewsPulse.tsx`** - Basic news reader
7. **`apps/web/components/NewsPulseEnhanced.tsx`** - Advanced with word tracking
8. **`apps/web/components/CustomSourceManager.tsx`** - Manage RSS sources
9. **`apps/web/components/VocabularyDashboard.tsx`** - Vocabulary progress dashboard

### API Routes
10. **`apps/web/app/api/news/route.ts`** - News fetching API

---

## 🚀 Quick Start

### 1. Install Dependencies

**Fix Workspace Issue First:**
The project uses `workspace:*` protocol (pnpm-style) but you're using npm.

**Option A: Use pnpm (Recommended)**
```bash
npm install -g pnpm
pnpm install
```

**Option B: Fix workspace references**
Edit `packages/scripts/package.json` and change:
```json
"@spanish/database": "workspace:*"
```
to:
```json
"@spanish/database": "*"
```

Then:
```bash
npm install
```

### 2. Add the Component to Your App

Create a news page:
```tsx
// app/news/page.tsx
import NewsPulseEnhanced from '@/components/NewsPulseEnhanced';
import CustomSourceManager from '@/components/CustomSourceManager';
import VocabularyDashboard from '@/components/VocabularyDashboard';

export default function NewsPage() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* News Feed */}
      <NewsPulseEnhanced userInterests={['sports', 'technology']} limit={20} />

      {/* Vocabulary Progress */}
      <VocabularyDashboard />

      {/* Manage Sources */}
      <CustomSourceManager />
    </div>
  );
}
```

### 3. Run Development Server

```bash
npm run dev
```

Navigate to `http://localhost:3000/news`

---

## 🎨 Features in Detail

### Feature 1: Custom RSS Sources

**What it does:**
- Users can add RSS feeds from ANY website (not just pre-configured sources)
- Browse suggested sources (pets, animals, coding, National Geographic, etc.)
- Activate/deactivate sources
- Organize by custom categories

**Suggested sources include:**
- **Coding:** Hacker News, Dev.to Spanish
- **Animals:** National Geographic Español, Pet care sites
- **Science:** Muy Interesante, Scientific research
- **Entertainment:** Gaming news (IGN España), movies/TV
- **Lifestyle:** Cooking, travel, business

**How to use:**
```tsx
<CustomSourceManager />
```

**Adding a custom source:**
1. Click "Add Custom"
2. Enter RSS feed URL (e.g., `https://example.com/rss.xml`)
3. Choose category (sports, pets, coding, etc.)
4. Submit

**Quick-add suggested sources:**
1. Click "Browse Sources"
2. Click "Add" next to any suggested source

**Data Storage:** Local storage (`localStorage`)

---

### Feature 2: Word Difficulty Tracking

**What it does:**
- Tracks which Spanish words you struggle with
- Automatically removes words when you master them (85% success rate, 5+ encounters)
- Shows difficulty scores (0-100)
- Provides review lists

**How it works:**
1. User clicks on a Spanish word
2. System shows translation
3. User indicates if they knew it (Yes/No)
4. System tracks: correct/incorrect attempts, contexts, last seen date
5. After 5+ encounters with 85%+ success → marked as "mastered"

**Mastery criteria:**
- Minimum 5 encounters
- 85% success rate
- Recent encounters weighted higher

**Usage in code:**
```typescript
import { recordWordInteraction, getDifficultWordsSorted } from '@/lib/wordDifficultyTracker';

// Record interaction
recordWordInteraction({
  word: 'gato',
  translation: 'cat',
  correct: true,
  context: 'El gato es pequeño',
  timestamp: new Date(),
  timeSpentSeconds: 3
});

// Get difficult words
const difficultWords = getDifficultWordsSorted();
```

**Component:**
```tsx
<VocabularyDashboard />
```

Shows:
- Total words learning vs mastered
- Success rate percentage
- Words needing review (not practiced in 7+ days)
- Recently mastered words (motivation!)

**Data Storage:** Local storage (`localStorage`)

---

### Feature 3: Screen Time Tracking

**What it does:**
- Tracks how long you spend reading articles
- Monitors active vs inactive time (stops counting after 1 minute of inactivity)
- Calculates daily/weekly/monthly totals
- Tracks learning streaks

**Stats tracked:**
- Current session time
- Today's total time
- Weekly/monthly time
- Average session length
- Longest session
- Streak days (consecutive days with activity)

**Hook usage:**
```typescript
import { useScreenTimeTracker } from '@/hooks/useScreenTimeTracker';

const { currentSessionSeconds, isActive, stats } = useScreenTimeTracker(
  articleId,
  'sports',
  'reading'
);

// Current session: 145 seconds
// Today: 1800 seconds (30 minutes)
// Streak: 5 days
```

**Activity detection:**
- Mouse clicks, keyboard input, scrolling, touch events
- Pauses tracking when tab is hidden
- Ends session after 1 minute of inactivity
- Automatically saves sessions to local storage

**Data Storage:** Local storage (`localStorage`)

---

### Feature 4: Text-to-Speech (Spanish)

**What it does:**
- Reads articles aloud in Spanish
- Slower speed (0.9x) for language learners
- Automatic Spanish voice selection
- Play/pause/stop controls

**Hook usage:**
```typescript
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

const { speak, stop, pause, resume, isPlaying, voices } = useTextToSpeech({
  lang: 'es-ES',
  rate: 0.9,  // Slower for learners
  pitch: 1,
  volume: 1
});

// Speak text
speak('Hola, ¿cómo estás?');

// Stop
stop();
```

**Browser support:**
- ✅ Chrome/Edge (excellent Spanish voices)
- ✅ Safari (good voices)
- ✅ Firefox (basic)
- ❌ IE11

**Voice selection:**
Automatically selects Spanish voice. Manual selection:
```typescript
const spanishVoices = voices.filter(v => v.lang.startsWith('es'));
setVoice(spanishVoices[0]);
```

---

### Feature 5: Live RSS News Fetching

**What it does:**
- Fetches real-time news from Spanish sources
- Parses RSS/Atom feeds
- Extracts title, content, images, publication date
- Categorizes by topic

**Pre-configured sources:**
- El País (politics, sports, tech, business, culture)
- BBC Mundo (general news)
- 20 Minutos (politics, sports, tech)
- Marca & AS (sports)
- El Mundo (politics, sports, tech)

**API endpoints:**

```bash
# Get all news
GET /api/news?limit=20

# Filter by category
GET /api/news?category=sports&limit=10

# Filter by interests
GET /api/news?interests=sports,technology&limit=15

# POST with interests
POST /api/news
{
  "interests": ["sports", "pets", "coding"],
  "limit": 20
}
```

**Response:**
```json
{
  "success": true,
  "articles": [
    {
      "title": "Spanish title",
      "content": "Article preview...",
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

---

## 💡 Usage Examples

### Example 1: Basic News Reader

```tsx
import NewsPulse from '@/components/NewsPulse';

export default function Page() {
  return (
    <NewsPulse userInterests={['sports']} limit={10} />
  );
}
```

### Example 2: Full-Featured News Platform

```tsx
import NewsPulseEnhanced from '@/components/NewsPulseEnhanced';
import VocabularyDashboard from '@/components/VocabularyDashboard';
import CustomSourceManager from '@/components/CustomSourceManager';

export default function AdvancedNewsPage() {
  const userInterests = ['sports', 'technology', 'science'];

  return (
    <div className="space-y-8">
      {/* Header with stats */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h1 className="text-3xl font-bold">Your Personalized News</h1>
        <p className="text-gray-600">
          Read Spanish news, track words, improve your skills
        </p>
      </div>

      {/* News feed with word tracking */}
      <NewsPulseEnhanced
        userInterests={userInterests}
        limit={20}
      />

      {/* Vocabulary progress */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Your Vocabulary</h2>
        <VocabularyDashboard />
      </section>

      {/* Manage news sources */}
      <section>
        <h2 className="text-2xl font-bold mb-4">News Sources</h2>
        <CustomSourceManager />
      </section>
    </div>
  );
}
```

### Example 3: Custom Hook Usage

```tsx
import { useScreenTimeTracker } from '@/hooks/useScreenTimeTracker';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

function MyCustomReader() {
  const { currentSessionSeconds, stats } = useScreenTimeTracker(
    'article-123',
    'sports',
    'reading'
  );

  const { speak, isPlaying } = useTextToSpeech({ rate: 0.8 });

  return (
    <div>
      <p>Reading for: {currentSessionSeconds}s</p>
      <p>Today's total: {stats?.todaySeconds}s</p>
      <button onClick={() => speak('Hola mundo')}>
        {isPlaying ? 'Stop' : 'Speak'}
      </button>
    </div>
  );
}
```

---

## 🎯 Integration with Thompson Sampling

Your existing app uses Thompson Sampling for article recommendations. Here's how to integrate:

### Track News Article Engagement

```typescript
import { updateArticlePreferences } from '@/lib/articleRecommendation';

function handleNewsArticleEngagement(article: NewsArticle, completed: boolean) {
  updateArticlePreferences(
    {
      topic: article.category,
      length: article.content.length < 500 ? 'short' : 'long',
      style: 'news',
      tone: 'informative',
    },
    completed
  );
}
```

### Select Optimal News Categories

```typescript
import { selectOptimalFeatures } from '@/lib/articleRecommendation';

function getPersonalizedNewsCategories(userProfile: UserProfile): NewsCategory[] {
  const optimalFeatures = selectOptimalFeatures(userProfile.articlePreferences);

  // Map optimal topics to news categories
  return optimalFeatures.topic.map(topic => topic as NewsCategory);
}
```

---

## 🗄️ Data Storage

All data is stored in browser `localStorage`:

| Key | Data | Size Limit |
|-----|------|------------|
| `news_custom_sources` | Custom RSS feeds | ~500 sources |
| `user_difficult_words` | Vocabulary tracking | ~500 words |
| `screen_time_sessions` | Reading sessions | ~1000 sessions |

**Export/Import:**
```typescript
// Export difficult words
import { exportWords, importWords } from '@/lib/wordDifficultyTracker';

const backup = exportWords(); // JSON string
localStorage.setItem('backup', backup);

// Import later
const restored = localStorage.getItem('backup');
importWords(restored);
```

---

## 🎨 UI Components Reference

### NewsPulseEnhanced

**Props:**
```typescript
interface Props {
  userInterests?: NewsCategory[];
  limit?: number;
}
```

**Features:**
- Category filter buttons
- Click words to translate
- Mark words as known/unknown
- Text-to-speech playback
- Screen time display
- Expandable articles

### VocabularyDashboard

**Displays:**
- Stats: words learning, mastered, success rate
- Difficult words list (sorted by difficulty)
- Words needing review
- Recently mastered words
- Progress bar

### CustomSourceManager

**Features:**
- Add custom RSS feeds
- Browse suggested sources
- Activate/deactivate sources
- Remove sources
- Validation for RSS URLs

---

## 🔧 Configuration

### Adjust TTS Speed

```typescript
<NewsPulseEnhanced />
// Default rate: 0.9

// Custom rate:
const { speak } = useTextToSpeech({ rate: 0.7 }); // Slower
```

### Change Mastery Threshold

Edit `apps/web/lib/wordDifficultyTracker.ts`:
```typescript
const MASTERY_THRESHOLD = 0.85; // 85% → change to 0.90 for 90%
const MIN_ENCOUNTERS_FOR_MASTERY = 5; // 5 encounters → change to 10
```

### Adjust Inactivity Timer

Edit `apps/web/hooks/useScreenTimeTracker.ts`:
```typescript
const INACTIVITY_THRESHOLD = 60000; // 1 minute → change to 120000 for 2 minutes
```

---

## 📊 Analytics & Insights

### Get User Statistics

```typescript
import { getWordStatistics } from '@/lib/wordDifficultyTracker';
import { useScreenTimeTracker } from '@/hooks/useScreenTimeTracker';

const wordStats = getWordStatistics();
const { stats } = useScreenTimeTracker();

console.log({
  wordsLearning: wordStats.totalActive,
  wordsMastered: wordStats.totalMastered,
  successRate: wordStats.successRate,
  todayReadingTime: stats.todaySeconds,
  weekReadingTime: stats.weekSeconds,
  streak: stats.streakDays
});
```

### Track Article Performance

```typescript
import { getSessionsInRange } from '@/hooks/useScreenTimeTracker';

const today = new Date();
const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

const sessions = getSessionsInRange(weekAgo, today);

const sportsSessions = sessions.filter(s => s.category === 'sports');
const avgSportsTime = sportsSessions.reduce((sum, s) => sum + s.durationSeconds, 0) / sportsSessions.length;

console.log(`Average sports article time: ${avgSportsTime}s`);
```

---

## 🐛 Troubleshooting

### Issue: RSS feeds not loading

**Cause:** CORS restrictions on RSS feed URLs

**Solution:** Use a CORS proxy or server-side fetching:
```typescript
// Update newsRssFeed.ts to use server-side fetch
// Option 1: Use CORS proxy
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';
const feedData = await parser.parseURL(CORS_PROXY + feed.url);

// Option 2: Move to API route (recommended)
```

### Issue: Text-to-speech not working

**Cause:** Browser doesn't support or Spanish voices not installed

**Solution:**
```typescript
const { isSupported, voices } = useTextToSpeech();

if (!isSupported) {
  alert('Your browser does not support text-to-speech');
}

if (voices.filter(v => v.lang.startsWith('es')).length === 0) {
  alert('No Spanish voices available. Try Chrome or Safari.');
}
```

### Issue: npm install fails with workspace error

**Cause:** Using npm with pnpm-style workspace protocol

**Solution:** See "Quick Start" section - use pnpm or fix package.json

---

## 🚀 Advanced Customization

### Add New RSS Source Programmatically

```typescript
import { addCustomSource, loadCustomSources } from '@/lib/customNewsSources';

const sources = loadCustomSources();

const newSource = addCustomSource({
  name: 'My Blog',
  url: 'https://myblog.com/rss',
  category: 'personal',
  language: 'es',
  description: 'My personal blog',
  isActive: true,
  addedBy: 'user-123'
}, sources);
```

### Create Custom Word Practice Game

```typescript
import { getWordsNeedingReview } from '@/lib/wordDifficultyTracker';

function WordPracticeGame() {
  const words = getWordsNeedingReview(7);
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentWord = words[currentIndex];

  return (
    <div>
      <h2>{currentWord.word}</h2>
      <input type="text" placeholder="Type translation..." />
      <button onClick={() => checkAnswer()}>Check</button>
    </div>
  );
}
```

---

## 📝 Next Steps

### Recommended Enhancements

1. **Server-side RSS caching** - Cache feeds for 15 minutes to reduce load
2. **Podcast mode** - Auto-play next article
3. **Offline mode** - Save articles for offline reading
4. **Spaced repetition** - Use SRS algorithm for word review
5. **Social features** - Share articles, see what friends are reading
6. **Progress graphs** - Visualize learning over time
7. **Mobile app** - React Native version

### Database Integration

For production, move from localStorage to a database:

```typescript
// Example with Prisma (you already have this!)

// prisma/schema.prisma
model DifficultWord {
  id              String   @id @default(cuid())
  userId          String
  word            String
  translation     String
  timesCorrect    Int      @default(0)
  timesIncorrect  Int      @default(0)
  lastEncountered DateTime @default(now())
  mastered        Boolean  @default(false)

  @@index([userId, mastered])
}

model ScreenTimeSession {
  id             String   @id @default(cuid())
  userId         String
  startTime      DateTime
  endTime        DateTime
  durationSeconds Int
  articleId      String?
  category       String?
  activity       String

  @@index([userId, startTime])
}
```

---

## 📚 API Reference Summary

### News API (`/api/news`)
- `GET ?category=sports&limit=10` - Get by category
- `GET ?interests=sports,tech&limit=20` - Get by interests
- `POST {interests: [...], limit: 20}` - Get personalized

### Custom Sources
- `loadCustomSources()` - Load from localStorage
- `addCustomSource(source, existing)` - Add new source
- `removeCustomSource(id, existing)` - Remove source
- `toggleSourceActive(id, existing)` - Activate/deactivate

### Word Tracking
- `recordWordInteraction(interaction)` - Track word
- `getDifficultWordsSorted()` - Get difficult words
- `getWordStatistics()` - Get stats
- `getWordsNeedingReview()` - Get review list

### Screen Time
- `useScreenTimeTracker(articleId, category, activity)` - Hook
- `getSessionsInRange(start, end)` - Get sessions
- `formatDuration(seconds)` - Format time

### Text-to-Speech
- `useTextToSpeech(options)` - Hook
- `speak(text, options)` - Speak text
- `stop()` - Stop speaking

---

## 🎉 Conclusion

You now have a complete news reading platform with:
- ✅ Live RSS feed fetching (customizable sources)
- ✅ Spanish text-to-speech
- ✅ Word difficulty tracking with automatic mastery
- ✅ Screen time and engagement tracking
- ✅ Vocabulary dashboard
- ✅ Custom source management

**All code is ready to use!** Just fix the npm workspace issue and start the dev server.

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the code comments in each file
3. Test with the example components

Happy coding! 🚀
