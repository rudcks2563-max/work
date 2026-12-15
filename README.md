# Praise Message Planner

A Next.js App Router worship message planner connecting passage study (`개역개정` reference standard), AI-assisted Hebrew/Greek lexical review, a `1 Primary + 2 Supporting` keyword structure, external worship-song metadata discovery, isolated team custom songs, and service flow planning.

## Getting Started

1. Copy `.env.example` to `.env.local` and fill in your environment values:
   - Public Supabase settings: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - Server-only research & search providers:
     - `GEMINI_API_KEY` (required for live `POST /api/planner/original-study`)
     - `GEMINI_RESEARCH_MODEL` (optional; defaults to `gemini-3.8-flash`)
     - `TAVILY_API_KEY` (required for live `POST /api/planner/song-discovery`)
2. Install dependencies if needed and start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000).

## Provider Boundaries & Safe Defaults

- **No-key fallback:** When `GEMINI_API_KEY` or `TAVILY_API_KEY` is absent, the API routes return typed `503` `provider_not_configured` responses and the planner UI displays setup guidance while remaining fully usable in **Local Fixture Mode**.
- **Server-only secrets:** Provider API keys are read only inside server modules (`src/lib/planner/gemini-research.ts` and `src/lib/planner/tavily-discovery.ts`) called by Route Handlers (`src/app/api/planner/**/route.ts`). Never expose secrets via `NEXT_PUBLIC_` variables or client components.
- **Human theological review:** All live lexical entries and ranked song recommendations start with `pending_review` status and uncertainty/verification notes.
- **Copyright-safe song metadata:** External song discovery stores titles, artists, sanitized theme metadata, relevance explanations, and external links only—never copyrighted lyrics or audio files. Team-added custom songs stay isolated from recommendations and external discovery updates.

## Verification

```bash
npm run lint
npm run build
node --test src/lib/planner/providers.test.ts
```
