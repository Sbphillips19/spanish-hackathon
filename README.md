# Spanish that Learns You

An AI-powered Spanish learning companion that doesn't just teach you Spanish — it learns YOU.

## The Core Idea

Traditional language apps teach everyone the same way. This app is different. From your first interaction, it listens to who you are: your hobbies, your passions, what makes you laugh. Love dogs? Into crypto? Design enthusiast? Your Spanish lessons will be built from YOUR world.

Over time, the app actually gets smarter about you. It remembers what bores you, what excites you, what you struggle with, and what you nail easily. Then it reshapes everything — the tone, the topics, the exercises — to fit your evolving brain.

## Features

### Personalized Onboarding
- Share your name and interests
- Pick from common hobbies or add custom ones
- Warm, conversational introduction

### Multiple Learning Modes
Choose how you want to learn today:

**💬 Quick Lessons**
- AI generates short, personalized Spanish phrases
- Based on YOUR specific interests
- Real-time translation and context
- Perfect for daily practice

**📝 Vocabulary Lists**
- 10-12 curated words per topic
- Organized around your interests
- Each word includes example sentences
- Expandable cards with translations
- Practical vocabulary you'll actually use

**📰 Current Events Articles**
- AI-generated Spanish news articles
- Topics matched to your interests
- Simplified for beginner/intermediate level
- Real journalism style
- Full translations available
- Learn Spanish while staying informed about 2025 events

## Morphology Data Pipeline

This repository now ships with a Prisma-backed morphology pipeline that builds a Spanish verb paradigm dataset from open linguistic corpora and fills any gaps with schema-validated OpenAI completions.

- **Data sources:** Wiktextract (CC BY-SA 3.0) JSONL dump and UniMorph (CC BY-SA 3.0) TSV tables. Both are ingested with NFC normalization and stored with explicit license attribution metadata.
- **Workspace layout:**
  - `apps/web` – Next.js app router experience, including the `/paradigms` browser for reviewing paradigms.
  - `packages/database` – Prisma schema, generated client, and helpers for seeding and refreshing paradigms.
  - `packages/scripts` – TS toolchain for fetching, merging, generating, auditing, and reporting verb paradigms.
- **Script sequence:** `01_fetch_wiktextract` → `02_fetch_unimorph` → `03_merge_sources` → `04_fill_missing_paradigms` → `05_audit_paradigms` → `06_report_coverage`.
  - Each script reads and writes to `data/` (configurable via `DATA_ROOT`) and is safe to run independently.
  - High-concurrency PQueue workers keep GPT calls parallel while respecting rate limits.
- **OpenAI usage:** Only the official OpenAI SDK is used. GPT-5 Chat runs at temperature 0 with strict Zod schemas to enforce JSON structures for paradigm completion and auditing.
- **Pilot cohort:** The pipeline defaults to a 200-lemma pilot (`PILOT_SAMPLE_SIZE`) before scaling to the 10k most frequent verbs (`TARGET_VERB_COUNT`). Override via environment variables when you are ready for the full run.

### Running the pilot end-to-end

```bash
npm install
npm run prisma:generate
DATABASE_URL="postgres://..." npm run pilot
```

- Scripts stream raw assets into `data/raw/`, merged seeds into `data/processed/`, and coverage reports into `data/reports/`.
- The output coverage summary (`data/reports/coverage.json`) highlights paradigm completion, outstanding slots, and OpenAI contribution counts.
- Inspect verbs in the UI at `http://localhost:3000/paradigms` (`npm run dev --workspace @spanish/web`).

### Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `DATABASE_URL` | _required_ | Postgres connection string for Prisma |
| `OPENAI_API_KEY` | _required_ | Used by scripts `04` and `05` |
| `WIKTEXTRACT_URL` | kaikki.org dump | Override to pin a local mirror |
| `UNIMORPH_URL` | GitHub TSV | Override for custom builds |
| `DATA_ROOT` | `data` | Root folder for raw/processed/report assets |
| `TARGET_VERB_COUNT` | `10000` | Total lemmas to consider |
| `PILOT_SAMPLE_SIZE` | `200` | Pilot subset for dry runs |
| `PQUEUE_CONCURRENCY` | `12` | Parallelism for fetch/generation |

### License attribution

- **Wiktextract** — Creative Commons Attribution-ShareAlike 3.0; attribution recorded in `data/raw/wiktextract-metadata.json`.
- **UniMorph** — Creative Commons Attribution-ShareAlike 3.0; attribution recorded in `data/raw/unimorph-metadata.json`.
- **OpenAI completions** — GPT-5 Chat with temperature 0; responses stored with source metadata `OPENAI_COMPLETION` for traceability.

**🎴 Flashcards with Spaced Repetition**
- Beautiful flip-card interface
- SM-2 spaced repetition algorithm
- Track your progress through each set
- Rate cards: "Again", "Good", or "Easy"
- Cards automatically scheduled for optimal review
- Progress bar and completion celebration

### Sentiment Feedback
- React to every lesson with ❤️ (Love it!) or 🙅 (Not for me)
- The AI learns from each reaction
- Gets immediate, friendly feedback showing it understands

### Self-Improving System
- Tracks what topics you love and avoid
- Adapts future lessons based on your preferences
- Shows you exactly how it's learning you in the dashboard
- Remembers your flashcard progress with spaced repetition

### Progress Dashboard
- See all your completed lessons across all modes
- View topics you love vs. topics you don't vibe with
- Track engagement stats
- Review your learning history
- Understand how the app is evolving with you

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **AI**: OpenAI GPT-4o-mini
- **State Management**: Zustand with persistence
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- OpenAI API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Add your OpenAI API key to `.env.local`:
   ```
   OPENAI_API_KEY=your_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3001](http://localhost:3001) in your browser

## How It Works

### 1. First Meeting
The app starts by getting to know you - your name, interests, and what you're passionate about.

### 2. Personalized Lessons
Using OpenAI, the app generates short Spanish lessons (2-3 sentences) that relate directly to your interests. Each lesson includes:
- Spanish content
- English translation
- Topic and type tags
- A friendly explanation of why this was chosen for you

### 3. Feedback Loop
After each lesson, you react with ❤️ or 🙅. This teaches the app:
- What topics to bring more of
- What to avoid
- How to adjust difficulty and style

### 4. Adaptive Response
The AI acknowledges your feedback with personality, showing it's learning from you in real-time.

### 5. Continuous Improvement
Your preferences are tracked and used to generate better, more personalized lessons over time.

## Project Structure

```
app/
├── page.tsx                  # Router (redirects to onboarding or learn)
├── layout.tsx                # Root layout with metadata
├── globals.css               # Global styles and animations
├── onboarding/
│   └── page.tsx             # User profile setup
├── learn/
│   └── page.tsx             # Main learning interface
├── dashboard/
│   └── page.tsx             # Progress and insights
└── api/
    ├── generate-lesson/
    │   └── route.ts         # AI lesson generation
    └── adapt/
        └── route.ts         # Adaptive feedback responses

lib/
├── types.ts                  # TypeScript interfaces
├── store.ts                  # Zustand state management
└── openai.ts                 # OpenAI client setup
```

## The Vision

This isn't Duolingo 2.0. It's you + Spanish + AI that evolves with your life.

One day, it could say:
- "I noticed you started watching Spanish football clips. Want to learn slang from those commentators?"
- "You've been more confident lately — shall we switch to real conversations about your projects?"

It becomes your personal Spanish universe, always alive, always learning — about the language, and about you.

## What's New in This Version

✅ **Multiple Learning Modes** - Choose between quick lessons, vocab lists, articles, or flashcards
✅ **Vocabulary Lists** - Curated word lists with examples, organized by your interests
✅ **Current Events Articles** - AI-generated Spanish news about 2025 topics you care about
✅ **Flashcard System** - Beautiful flip animations with full spaced repetition
✅ **SM-2 Algorithm** - Scientifically-proven spaced repetition for optimal retention
✅ **Mode Selector** - Easy switching between learning styles

## Future Enhancements

- Voice interaction for pronunciation practice
- Real-time content fetching from actual Spanish news sites/social media
- Grammar explanations personalized to your learning patterns
- Conversation practice with AI tutor
- Social features to practice with other learners
- Mobile app for on-the-go learning
- Difficulty adjustment based on response time and accuracy
- Cultural insights and fun facts woven into lessons
- Multi-language support (the concept works for any language!)
- Weekly personalized learning reports
- Achievement badges and streaks

## License

MIT

---

Built with ❤️ for learners who want Spanish to feel personal.
