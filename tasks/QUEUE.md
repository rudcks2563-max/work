# Task queue

Codex is the lead and assigns tasks here. Antigravity works only on a task marked `ready`, claims it by changing it to `in-progress`, and uses the assigned task branch. `QUEUE.md` is a summary; the full specification lives in `tasks/active/<task-id>.md`.

## Active task

No feature task has been created yet. Start by discussing the product in `docs/PRODUCT_BRIEF.md` with Codex.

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
