# Task queue

Codex is the lead and assigns tasks here. Antigravity works only on a task marked `ready`, claims it by changing it to `in-progress`, and uses the assigned task branch. `QUEUE.md` is a summary; the full specification lives in `tasks/active/<task-id>.md`.

## Active task

### TASK-20261214-001 — Build the worship message planner MVP shell

- Status: ready-for-review
- Owner: Antigravity
- Branch: `rudcks2563-max/task-20261214-001` (assigned: `codex/task-20261214-001`)
- Claimed: 2026-12-14 10:37 Asia/Seoul
- Implementation Commit: `cc7499b`
- Review Fix Commit: `e6baa7a`
- Outbox Report: `tasks/outbox/TASK-20261214-001.md`
- Specification: `tasks/active/TASK-20261214-001.md`
- Scope: planner UI, typed domain model, local fixtures, and responsive review panels
- Next gate: Antigravity claims the task, implements on the task branch, and reports lint/build results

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
