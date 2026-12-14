# Product brief

## Status

Draft. Codex maintains this document during planning.

## Product

Working title: `Praise Message Planner`

## Goal

Help worship leaders and church leadership turn a Bible passage into a clear message, study the passage in its original language, and build a coherent worship set around the message. The first version should reduce the time spent moving between separate notes, Bible study tools, song lists, and script drafts.

## Decisions

- Framework: Next.js with TypeScript and App Router
- Styling: Tailwind CSS
- Database and authentication: Supabase
- Source control: GitHub
- Deployment: Vercel
- Bible translation for the first release: Korean Revised Version (`개역개정`)
- Original-language study: AI-assisted Hebrew/Greek research using cited lexical references, with human review required
- Song discovery: external search/catalog collection, storing song metadata and links rather than lyrics
- Recommendation target: collect up to 100 valid candidates, then rank the top five for each of the three keywords
- Quality priority: original-language explanation quality and transparent keyword-to-song relevance are release-blocking review areas

## Scope

### MVP core experience

1. A user in the Worship Leader group or Leadership group enters the main Bible passage.
2. The system researches the passage's original-language terms and produces a structured explanation of the original-language meaning.
3. From that explanation, the user confirms one primary keyword and two supporting keywords.
4. The system collects up to 100 candidate worship songs related to the keywords and ranks the five strongest matches for each keyword.
5. The praise team can add songs that were not recommended, with a reason or note from the team member.
6. The user reviews the message, keywords, recommended songs, custom songs, related Bible references, and spoken transitions as one service plan.

### User roles and permissions

- `Worship Leader`: create and edit a plan, request original-language research, set keywords, review recommendations, add custom songs, and draft remarks.
- `Leadership`: the same planning permissions, with authority to review and approve a plan for use.
- Other users are out of scope for the MVP until the permission model is confirmed.

### Recommendation behavior

- Recommendations are grouped by primary keyword and each supporting keyword.
- The interface distinguishes the full candidate pool from the top five per keyword.
- Each recommendation includes a short relevance explanation, source or catalog reference, and a human-review status.
- Team-added songs remain visible alongside recommendations and are never silently overwritten.

### Initial screen model

- A guided planner with sections for passage, original-language study, keywords, candidate songs, selected songs, related verses, and remarks.
- A persistent plan summary showing the message, three-keyword structure, and current worship flow.
- Supabase authentication and role-based access for Worship Leader and Leadership.
- Supabase persistence for plans after the first screen flow is validated.

### Content and safety boundaries

- Store references, summaries, and user-written notes rather than reproducing copyrighted song lyrics.
- Use `개역개정` for Korean Bible references and display the exact reference used for every result.
- Bible original-language source, translation source, and song catalog source must be recorded with every automated result.
- The original-language explanation must be labeled as AI-assisted research and reviewed by a qualified human.
- Song recommendations should store metadata and links, not copyrighted lyrics or unauthorized audio.
- AI-generated recommendations are drafts for human review, not theological or pastoral authority.

## Non-goals

- Full church management, member accounts, scheduling, or attendance tracking.
- Automatic publishing of lyrics or copyrighted song content.
- Automatic theological approval or unsupervised service publication.
- Multi-team collaboration and permissions in the first MVP.
- Unbounded automatic collection of 100 songs without a defined catalog/source policy.

## Open decisions

- Primary audience: Worship Leader group and Leadership group.
- Exact Supabase role model for Worship Leader and Leadership.
- Song catalog/search source and acceptable external links.
- Account invitation and approval flow for the two groups.
