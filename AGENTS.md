# Repository Guidelines

## Project Structure & Module Organization
- `app/` holds all Next.js App Router routes. Keep feature code within the relevant route directory (`onboarding/`, `learn/`, `dashboard/`) and co-locate UI submodules under `components/` when they are shared.
- Place reusable logic in `lib/` (`openai.ts`, `store.ts`, `types.ts`) so API routes and client components can import from a single source.
- Static assets (images, icons, fonts) live in `public/`. Tailwind and PostCSS configuration files at the root control styling behavior; adjust them instead of scattering ad-hoc CSS.

## Build, Test, and Development Commands
- Install dependencies once with:
  ```bash
  npm install
  ```
- Start local development with hot reload via `npm run dev`. The team typically uses `http://localhost:3001`; pass `-- --port 3001` if you need to match the README instructions.
- Produce a production build using `npm run build`, and launch it locally with `npm run start` when validating deployment artifacts.
- Static analysis runs through `npm run lint`, which leverages the `eslint-config-next` core web vitals presets.

## Coding Style & Naming Conventions
- Use TypeScript everywhere; prefer the shared interfaces in `lib/types.ts` before creating duplicates. Components should be functional and named in PascalCase (`FlashcardGrid.tsx`), while hooks/utilities use camelCase.
- Follow Tailwind-first styling inside JSX and keep custom CSS in `app/globals.css` when utilities are insufficient. Maintain 2-space indentation to match existing files.
- Add `"use client"` only on components that require browser APIs or stateful hooks to limit bundle size.

## Testing Guidelines
- Automated tests are not in place yet. Until a Jest or Playwright suite lands, thoroughly walk through onboarding, lesson generation, flashcards, and the dashboard after every change.
- If you contribute tests, group them near the feature (e.g., `app/learn/__tests__/`) and mirror the component or route name to keep intent obvious.

## Commit & Pull Request Guidelines
- Write commits in present tense, imperative voice, and scope by feature (`Add spaced repetition badges`, `Fix onboarding interest tags`). Keep changesets focused; split UI tweaks from API behavior when possible.
- Pull requests should include: summary of the user impact, testing notes (manual or automated), links to any tracking issues, and screenshots for UI-facing work.

## Environment & API Keys
- Create a `.env.local` file with `OPENAI_API_KEY` before running the app. Never commit secrets; double-check with `git diff --cached` prior to pushing.
- When changing OpenAI usage, update `lib/openai.ts` so all routes share the same client behavior and retry logic.
