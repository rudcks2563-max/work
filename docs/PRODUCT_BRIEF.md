# Product brief

## Status

Draft. Codex maintains this document during planning.

## Product

Working title: `찬양 메시지 플래너`

## Goal

Help a worship leader or praise team turn a Bible passage into a clear service message, then build a coherent worship set around that message. The first version should reduce the time spent moving between separate notes, Bible searches, song lists, and script drafts.

## Decisions

- Framework: Next.js with TypeScript and App Router
- Styling: Tailwind CSS
- Database and authentication: Supabase
- Source control: GitHub
- Deployment: Vercel

## Scope

### MVP core experience

1. Enter or paste the main Bible passage and service context.
2. Define the intended message in one sentence.
3. Extract or enter message keywords.
4. Select songs that match the keywords and message arc.
5. Collect related Bible passages with references and short relevance notes.
6. Draft spoken transitions and stage comments for the praise team.
7. Review the complete plan as one shareable service sheet.

### Initial screen model

- A guided planner with sections for passage, message, keywords, songs, related verses, and remarks.
- A persistent plan summary showing the message and current worship flow.
- Save a draft locally first; Supabase persistence can be added after the core flow is proven.

### Content and safety boundaries

- Store references, summaries, and user-written notes rather than reproducing copyrighted song lyrics.
- Bible text source and song catalog source must be chosen before automated search or recommendations are implemented.
- AI-generated recommendations are drafts for human review, not theological or pastoral authority.

## Non-goals

- Full church management, member accounts, scheduling, or attendance tracking.
- Automatic publishing of lyrics or copyrighted song content.
- Automatic theological approval or unsupervised service publication.
- Multi-team collaboration and permissions in the first MVP.

## Open decisions

- Primary audience: individual worship leader, praise team, or church staff.
- First release: local draft-only planner or Supabase-backed saved plans.
- Bible translation/source and song catalog/source.
- Whether the first recommendation engine is manual keyword filtering or AI-assisted.
