# Task queue

Codex is the lead and assigns tasks here. Antigravity works only on a task marked `ready`, claims it by changing it to `in-progress`, and uses the assigned task branch. `QUEUE.md` is a summary; the full specification lives in `tasks/active/<task-id>.md`.

## Active task

### TASK-20261214-003 — Replace OpenAI lexical research with Gemini API

- Status: ready-for-review
- Owner: Antigravity
- Branch: `rudcks2563-max/task-20261214-003`
- Handoff: 2026-12-14 23:25 Asia/Seoul
- Claimed: 2026-12-14 23:22 Asia/Seoul
- Implementation Commit: `08fe85e`
- Outbox Report: `tasks/outbox/TASK-20261214-003.md`
- Specification: `tasks/active/TASK-20261214-003.md`
- Scope: Gemini server adapter, lexical research route/UI/tests/docs; Tavily unchanged
- Next gate: Codex reviews branch diff, outbox report, and verification results before merging to `main`

### TASK-20261214-002 — Connect lexical research and external song discovery

- Status: accepted
- Owner: Antigravity
- Branch: `rudcks2563-max/task-20261214-002`
- Handoff: 2026-12-14 11:20 Asia/Seoul
- Claimed: 2026-12-14 10:55 Asia/Seoul
- Implementation Commit: `30b2d74`
- Outbox Report: `tasks/outbox/TASK-20261214-002.md`
- Specification: `tasks/active/TASK-20261214-002.md`
- Scope: server-only OpenAI lexical research, Tavily song discovery, typed UI loading/error/fallback states
- Next gate: Add server environment keys and create the Supabase persistence/auth task.

### TASK-20261214-001 — Build the worship message planner MVP shell

- Status: accepted
- Owner: Antigravity
- Branch: `rudcks2563-max/task-20261214-001` (assigned: `codex/task-20261214-001`)
- Claimed: 2026-12-14 10:37 Asia/Seoul
- Implementation Commit: `cc7499b`
- Review Fix Commit: `e6baa7a`
- Outbox Report: `tasks/outbox/TASK-20261214-001.md`
- Specification: `tasks/active/TASK-20261214-001.md`
- Scope: planner UI, typed domain model, local fixtures, and responsive review panels
- Next gate: Create the next scoped task for server-backed lexical research and external song discovery.

## Task template

```markdown
### TASK-YYYYMMDD-NNN — Short title
- Status: planned | ready | in-progress | ready-for-review | changes-requested | accepted | blocked
- Owner: Antigravity | Codex | support-agent
- Branch: `codex/task-YYYYMMDD-NNN`
- Handoff: YYYY-MM-DD HH:mm Asia/Seoul
- Product context: why this matters
- User story: As a ..., I want ..., so that ...
- Objective: one clear outcome
- Technical approach: key implementation decisions
- Acceptance criteria:
  - [ ] observable criterion
- Write scope:
  - `src/...`
- Expected changed files:
  - `src/...`
- Out-of-scope files:
  - `.env.local`
- Non-goals:
  - unrelated work
- Inputs/references: links or paths
- Environment assumptions: required variables/services without secret values
- Definition of done: implementation, report, commit, and checks complete
- Rollback notes: how to revert safely
- Verification:
  - `npm run lint`
  - `npm run build`
- Dependencies: none
```
