# Project retrospective

Use this document at the end of each feature, milestone, or release. Keep it factual and do not include secrets, tokens, passwords, OAuth codes, or raw sensitive logs.

## Release or milestone

- Name: Live lexical research and external song discovery adapters
- Date: 2026-12-14
- Commit or tag: `58cba3f` (pushed to `origin/main`)
- Reviewer: Codex

## Outcome

- What shipped: Server-only OpenAI Responses API lexical research, Tavily metadata search, validation/sanitization, typed route errors, and planner live/loading/fallback states.
- What was intentionally deferred: API key registration, live smoke testing, Supabase persistence/auth/RLS, rate limiting, and automatic theological approval.
- Evidence: `tasks/reviews/TASK-20261214-002.md`, `tasks/outbox/TASK-20261214-002.md`, 6 compiled provider/route tests, lint, and build.

## Failures and fixes

| Symptom | Root cause | Fix | Prevention | Evidence |
| --- | --- | --- | --- | --- |
| Live provider output must not be treated as authoritative | AI lexical output and web metadata require human review and can be malformed or noisy | Enforced structured output, pending-review status, source fields, URL sanitization, and explicit UI review/fallback states | Keep provider output typed, reviewable, and reversible | 6 focused tests; lint/build pass |
| Provider configuration was intentionally absent during review | Keys must not be placed in Git, reports, or chat | Typed `provider_not_configured` responses preserve fixture mode and document required server variables | Test missing-key behavior before any live smoke test | Route tests return 503 without secrets |

## Successful techniques

| Technique | Why it worked | Evidence | Reuse when |
| --- | --- | --- | --- |
| Separate server adapters from client UI using route handlers | Keeps credentials server-only and makes provider failures explicit | `/api/planner/original-study` and `/api/planner/song-discovery` compile as dynamic routes | Any external provider integration | Build output lists both dynamic routes |
| Deduplicate and rank metadata before rendering | External search returns overlapping pages and non-song content | Canonical URL/title-artist deduplication, 100 cap, per-keyword top five, no-lyrics sanitization | Search/catalog integrations | Focused ranking and sanitization test |

## Agent collaboration

- Codex planning/review: Defined the provider task, reviewed the branch/report, ran lint/build/tests, checked scope and secret boundaries, and accepted the merge.
- Antigravity implementation: Implemented adapters, route handlers, validation, UI states, docs, and focused tests on the assigned branch.
- Support-agent work:
- Handoff or communication problems:

## Promotion candidates

List only lessons that are repeatable beyond this project. The lead agent may promote validated items to the `web-project-quality` skill without copying project-specific details.

- [x] Keep external provider credentials server-only and make missing-key behavior a first-class tested state.
- [x] Require human-review status and source/uncertainty fields for AI-assisted theological research.

## Milestone update — 2026-12-15

- Gemini replaced the OpenAI lexical adapter without changing the planner route contract or the Tavily song-search boundary.
- Evidence: `tasks/reviews/TASK-20261214-003.md`, `tasks/outbox/TASK-20261214-003.md`, 6 focused tests passed, `npm run lint`, and `npm run build`.
- Deferred: entering `GEMINI_API_KEY`, live smoke testing, and Supabase persistence/auth.
