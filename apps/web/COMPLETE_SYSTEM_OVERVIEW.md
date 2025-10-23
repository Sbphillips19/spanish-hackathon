# Complete Article Learning & Recommendation System

## Overview

This document describes the complete integration of article uploads, intelligent recommendations, and interactive learning in the Spanish learning platform.

## System Architecture

```
┌─────────────────┐
│  Upload Article │ (Any URL - English or Spanish)
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Article Processing                 │
│  - Fetch & extract content         │
│  - Translate if English            │
│  - Verify authenticity             │
│  - Generate discovery suggestions  │
└────────┬────────────────────────────┘
         │
         ├──────────────────┬──────────────────┐
         ▼                  ▼                  ▼
┌────────────────┐  ┌──────────────┐  ┌─────────────────┐
│ Start Learning │  │ Save for     │  │ Learn from      │
│ Immediately    │  │ Later        │  │ Upload Patterns │
└────────┬───────┘  └──────┬───────┘  └─────────┬───────┘
         │                  │                     │
         │                  ▼                     │
         │         ┌────────────────┐            │
         │         │ Reading List   │            │
         │         │ - Track status │            │
         │         │ - Track vocab  │            │
         │         └────────────────┘            │
         │                                        │
         ▼                                        ▼
┌─────────────────┐                    ┌──────────────────────┐
│ Interactive     │                    │ Recommendation Engine│
│ Learning Page   │                    │ - Analyze patterns   │
│ - Click words   │                    │ - Score articles     │
│ - Build vocab   │                    │ - Personalize feed   │
│ - Practice      │                    └──────────┬───────────┘
└─────────────────┘                               │
                                                  ▼
                                         ┌────────────────────┐
                                         │ News Pulse         │
                                         │ Personalized Feed  │
                                         │ - Sorted by match  │
                                         │ - Show top topics  │
                                         └────────────────────┘
```

---

## Feature 1: Article Upload & Learning Integration

### Location
`apps/web/components/SimpleArticleUpload.tsx`

### User Flow

1. **Upload**: User pastes any article URL (English or Spanish)
2. **Processing**: System fetches, extracts, and translates if needed
3. **Verification**: Shows credibility score and metadata
4. **Discovery**: Shows similar articles from database
5. **Action Choice**:
   - **Start Learning Now**: Immediately opens in interactive learning mode
   - **Save for Later**: Adds to reading list for future study
   - **Upload Another**: Reset and upload more

### Key Features

- **Bilingual Support**: Automatically translates English articles to Spanish
- **Interactive Content**: Every Spanish word is clickable for instant translation
- **Vocabulary Tracking**: Clicked words are automatically saved
- **Article Verification**: Shows credibility score and source information
- **Similar Articles**: Discovers related content from your database

### Technical Implementation

```typescript
// After successful upload:
learnFromUploadedArticle(article); // ✅ Trains recommendation engine

// Start Learning Button:
const startLearning = () => {
  const lesson: Lesson = {
    id: generateUniqueId('lesson'),
    content: uploadedArticle.title,
    translation: uploadedArticle.titleTranslation || uploadedArticle.title,
    topic: uploadedArticle.topic,
    difficulty: uploadedArticle.difficulty,
    type: 'article',
    createdAt: new Date(),
    article: uploadedArticle
  };

  addLesson(lesson);
  setCurrentLesson(lesson);
  router.push('/learn'); // Navigate to interactive learning
};

// Save for Later Button:
const saveForLater = () => {
  saveArticleToReadingList(uploadedArticle);
};
```

---

## Feature 2: Reading List System

### Location
`apps/web/lib/readingList.ts`
`apps/web/app/reading-list/page.tsx`

### User Flow

1. **Save Articles**: Click "Save for Later" from upload screen
2. **View List**: Navigate to `/reading-list` to see all saved articles
3. **Filter**: View by status (All, Not Started, In Progress, Completed)
4. **Start Reading**: Click "Start Reading" to open article in learning mode
5. **Track Progress**: System automatically tracks:
   - Words clicked (vocabulary extracted)
   - Time spent reading
   - Completion status
   - Last read date

### Statistics Dashboard

Displays:
- **Total Articles**: Count of all saved articles
- **Completed**: Articles you've finished
- **In Progress**: Articles you've started
- **Words Learned**: Total unique vocabulary words extracted

### Status Badges

- 🆕 **Not Started**: Never opened yet
- 📖 **In Progress**: Started but not completed
- ✅ **Completed**: Finished reading

### Technical Implementation

```typescript
export interface SavedArticle {
  article: UploadedArticle;
  savedAt: Date;
  completed: boolean;
  wordCount: number;
  vocabularyExtracted: string[]; // Words user clicked on
  timeSpentReading: number; // in seconds
  lastReadAt?: Date;
}

// Key Functions:
saveArticleToReadingList(article);
getReadingList();
markArticleComplete(articleId);
updateReadingProgress(articleId, vocabularyExtracted, timeSpent);
getReadingStats();
```

---

## Feature 3: Intelligent Recommendation Engine

### Location
`apps/web/lib/articleRecommendationEngine.ts`

### How It Works

The recommendation engine **learns from every article you upload** and uses that knowledge to personalize your News Pulse feed.

### Learning Process

Every time you upload an article, the system tracks:

```typescript
export interface UserArticlePreferences {
  topics: Record<string, number>;        // sports: 5, technology: 3, etc.
  sources: Record<string, number>;       // ESPN: 4, BBC: 2, etc.
  difficultyRange: { min: number; max: number };
  averageDifficulty: number;
  preferredStyles: string[];             // news, story, casual, formal
  preferredLength: string[];             // short, medium, long
  totalArticlesUploaded: number;
  lastUpdated: Date;
}
```

### Scoring Algorithm

Each article in the News Pulse feed is scored (0-100) based on:

| Factor | Weight | Description |
|--------|--------|-------------|
| **Topic Match** | 40% | How often you upload this topic |
| **Source Match** | 20% | How often you upload from this source |
| **Difficulty Match** | 20% | How close to your preferred difficulty |
| **Recency** | 10% | Recently published (< 24 hours = 10pts) |
| **Diversity Bonus** | 10% | New topics to explore (after 3+ uploads) |

### Example Scoring

**User has uploaded:**
- 5 sports articles (3 from ESPN, 2 from BBC)
- 2 technology articles (1 from TechCrunch, 1 from Wired)
- Average difficulty: 3.2

**New article in feed: ESPN Sports article (difficulty 3)**
- Topic: sports → 5/5 frequency → **40 points**
- Source: ESPN → 3/3 frequency → **20 points**
- Difficulty: 3 vs 3.2 → **18 points** (very close)
- Recency: published 12 hours ago → **10 points**
- Total: **88/100** ⭐ Highly recommended!

**New article in feed: CNN Politics article (difficulty 4)**
- Topic: politics → 0/5 frequency → **0 points**
- Source: CNN → 0/3 frequency → **0 points**
- Difficulty: 4 vs 3.2 → **16 points** (acceptable)
- Recency: published 36 hours ago → **5 points**
- Diversity: new topic → **10 points**
- Total: **31/100** → Lower priority, but offered for discovery

### Technical Implementation

```typescript
// Called automatically after every upload:
export function learnFromUploadedArticle(article: UploadedArticle): void {
  const prefs = getUserArticlePreferences();

  // Update topic frequency
  prefs.topics[article.topic] = (prefs.topics[article.topic] || 0) + 1;

  // Update source frequency
  prefs.sources[article.source] = (prefs.sources[article.source] || 0) + 1;

  // Update difficulty range
  prefs.difficultyRange.min = Math.min(prefs.difficultyRange.min, article.difficulty);
  prefs.difficultyRange.max = Math.max(prefs.difficultyRange.max, article.difficulty);

  // Update average difficulty
  const totalDifficulty = prefs.averageDifficulty * prefs.totalArticlesUploaded + article.difficulty;
  prefs.totalArticlesUploaded += 1;
  prefs.averageDifficulty = totalDifficulty / prefs.totalArticlesUploaded;

  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
}

// Generate personalized recommendations:
export function generateRecommendations(
  availableArticles: NewsArticle[],
  count: number = 10
): RecommendedArticle[] {
  const prefs = getUserArticlePreferences();

  const scored = availableArticles.map(article => {
    const { score, reasons, matches } = scoreArticle(article, prefs);
    return {
      ...article,
      recommendationScore: score,
      recommendationReasons: reasons,
      matchedPreferences: matches,
    };
  });

  return scored
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, count);
}
```

---

## Feature 4: Personalized News Pulse

### Location
`apps/web/components/NewsPulse.tsx`

### How It Enhances News Feed

**Before Uploads:**
- Shows random Spanish news articles
- No personalization
- Generic feed

**After Uploads:**
- Articles sorted by recommendation score
- Shows personalization banner
- Displays your top 3 topics with frequency counts
- The more you upload, the smarter it gets!

### Personalization Banner

When you have uploaded articles, you'll see:

```
🎯 Personalized for You!

Based on your 5 uploaded articles, we're showing news you'll love.
The more you upload, the smarter this gets!

[sports (5)] [technology (2)] [culture (1)]
```

### Technical Implementation

```typescript
const fetchNews = useCallback(async () => {
  const response = await fetch(url);
  const data = await response.json();

  if (data.success) {
    const prefs = getUserArticlePreferences();

    if (prefs.totalArticlesUploaded > 0) {
      // ✅ Use intelligent recommendations
      const recommended = generateRecommendations(data.articles, limit);
      setArticles(recommended);
      setShowRecommendations(true);
    } else {
      // ❌ No uploads yet, show random
      setArticles(data.articles);
      setShowRecommendations(false);
    }

    setPreferences(prefs);
  }
}, [selectedCategory, userInterests, limit]);
```

---

## Complete User Journey Example

### Scenario: Sarah wants to learn Spanish through NBA content

1. **Day 1 - First Upload**
   - Sarah uploads: `https://www.espn.com/nba/story/lebron-injury`
   - System extracts content, translates to Spanish
   - Sarah clicks "Start Learning Now"
   - She reads the article, clicking on words like "lesión" (injury), "partido" (game)
   - System saves: Topic=sports, Source=ESPN, Difficulty=2, Vocabulary=["lesión", "partido"]

2. **Day 2 - Second Upload**
   - Sarah uploads: `https://www.espn.com/nba/standings`
   - System learns: sports +1, ESPN +1
   - Sarah clicks "Save for Later" (wants to read tonight)

3. **Day 3 - Personalized Recommendations Start**
   - Sarah opens News Pulse
   - Sees banner: "Based on your 2 uploaded articles..."
   - Top of feed: Sports articles from ESPN (high score!)
   - Also sees: Soccer from BBC (similar topic, new source)
   - Bottom of feed: Politics articles (diversity bonus)

4. **Day 4 - Continue Learning**
   - Sarah goes to `/reading-list`
   - Sees 1 completed, 1 not started
   - Clicks "Start Reading" on saved NBA standings article
   - Completes it, extracts more vocabulary
   - System updates: sports +2, ESPN +2, difficulty stays at 2

5. **Day 7 - Fully Personalized**
   - After 5 sports uploads (4 ESPN, 1 BBC)
   - News Pulse is now dominated by sports content
   - ESPN articles score 80-90/100
   - BBC sports articles score 60-70/100
   - Other topics score 20-40/100 (discovery mode)

---

## Data Storage (localStorage)

### Keys Used

1. **`user_article_preferences`**: Recommendation engine data
   - Topics frequency map
   - Sources frequency map
   - Difficulty preferences
   - Total uploads count

2. **`uploaded_articles_history`**: Last 50 uploaded articles
   - Article ID
   - Topic
   - Source
   - Upload timestamp

3. **`spanish_reading_list`**: Saved articles for later
   - Full article data
   - Completion status
   - Vocabulary extracted
   - Time spent reading

4. **`learning_store`**: Zustand store (current lesson, active vocabulary)

---

## API Endpoints

### `/api/fetch-article` (POST)
Fetches and extracts article content from URL.

**Request:**
```json
{
  "url": "https://www.espn.com/nba/story/..."
}
```

**Response:**
```json
{
  "success": true,
  "title": "LeBron James Injury Report",
  "content": "Los Angeles Lakers forward LeBron James...",
  "source": "ESPN",
  "wordCount": 157
}
```

**Features:**
- Uses Cheerio for robust HTML parsing
- 4-stage extraction strategy with fallbacks
- Handles both static and JavaScript-heavy sites

### `/api/news` (GET)
Fetches RSS news feed articles.

**Parameters:**
- `category`: Filter by topic (sports, politics, etc.)
- `interests`: Comma-separated list of interests
- `limit`: Number of articles to return

**Response:**
```json
{
  "success": true,
  "articles": [
    {
      "title": "España gana el campeonato",
      "content": "...",
      "source": "BBC Mundo",
      "category": "sports",
      "pubDate": "2025-01-15T10:30:00Z",
      "link": "https://...",
      "imageUrl": "https://..."
    }
  ]
}
```

---

## Key Components

### `TranslatableText`
Makes Spanish text interactive - every word is clickable for instant translation and vocabulary building.

**Usage:**
```tsx
<TranslatableText
  text={article.content}
  lessonId={article.id}
  helperText="Click any word to translate"
/>
```

### `SimpleArticleUpload`
Complete upload interface with verification, discovery, and learning integration.

**Props:**
```typescript
interface SimpleArticleUploadProps {
  userProfile: UserProfile;
  preferences: LearningPreferences;
  existingArticles: Article[];
}
```

### `NewsPulse`
RSS news feed with intelligent personalization.

**Props:**
```typescript
interface NewsPulseProps {
  userInterests?: NewsCategory[];
  limit?: number;
}
```

---

## Developer Notes

### Adding New Scoring Factors

To add a new factor to the recommendation engine:

1. Update `scoreArticle()` in `articleRecommendationEngine.ts`
2. Add weight to the scoring (ensure total = 100%)
3. Update `UserArticlePreferences` interface if tracking new data
4. Update `learnFromUploadedArticle()` to capture new data

Example - adding "time of day" preference:
```typescript
// In UserArticlePreferences:
preferredReadingTimes: Record<string, number>; // morning: 5, evening: 10

// In learnFromUploadedArticle:
const hour = new Date().getHours();
const timeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
prefs.preferredReadingTimes[timeOfDay] = (prefs.preferredReadingTimes[timeOfDay] || 0) + 1;

// In scoreArticle:
const publishedHour = article.pubDate.getHours();
const publishedTime = publishedHour < 12 ? 'morning' : publishedHour < 18 ? 'afternoon' : 'evening';
const timeScore = prefs.preferredReadingTimes[publishedTime] || 0;
score += (timeScore / Math.max(...Object.values(prefs.preferredReadingTimes))) * 10;
```

### Debugging Recommendations

To see why an article was recommended:

```typescript
const recommended = generateRecommendations(articles, 20);

recommended.forEach(article => {
  console.log(article.title);
  console.log('Score:', article.recommendationScore);
  console.log('Reasons:', article.recommendationReasons);
  console.log('Matches:', article.matchedPreferences);
});
```

---

## User Benefits

1. **Seamless Integration**: Upload → Learn → Practice in one flow
2. **Personalized Discovery**: The more you upload, the better the recommendations
3. **Progress Tracking**: See exactly what you've read and learned
4. **Vocabulary Building**: Every clicked word becomes a learning opportunity
5. **Flexible Learning**: Start immediately or save for later
6. **Bilingual Support**: Learn from English or Spanish sources

---

## Future Enhancements

Potential improvements:

1. **Show Recommendation Badges**: Display why each article was recommended
   - "🎯 Same topic you love"
   - "📰 From a source you like"
   - "🆕 New topic to explore"

2. **Reading Time Estimates**: Show "5 min read" based on word count

3. **Smart Notifications**: "You have 3 unread articles in your reading list"

4. **Export/Import**: Download reading list and preferences as JSON

5. **Social Features**: Share articles with other learners

6. **Advanced Filtering**: Filter reading list by topic, difficulty, source

7. **Reading Streaks**: Track consecutive days of reading

8. **Vocabulary Practice Integration**: Auto-generate quizzes from clicked words

---

## Success Metrics

To measure system effectiveness:

- **Upload Count**: Total articles uploaded
- **Reading List Size**: Articles saved for later
- **Completion Rate**: Completed / Total articles
- **Vocabulary Growth**: Unique words clicked over time
- **Engagement**: Time spent reading per day
- **Recommendation Accuracy**: Do users engage with recommended articles?

---

## Conclusion

This system creates a complete learning ecosystem where:

1. **Every upload teaches the AI** about your interests
2. **Every saved article** is tracked and ready to resume
3. **Every word clicked** builds your vocabulary
4. **Every recommendation** gets smarter with your behavior

The more you use it, the more personalized and effective it becomes!
