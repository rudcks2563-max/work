<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project agent orchestration

When starting or resuming work after a context reset, read `docs/SESSION_HANDOFF.md` before planning or editing. Do not ask the user to repeat setup already recorded there; verify the documented state against the repository and continue from the next action.

This repository uses a two-agent workflow:

- **Codex (lead agent):** product planning, requirements, task breakdown, architecture decisions, code review, verification, and release checks.
- **Antigravity (implementation agent):** implement the assigned task, run local checks, and report changed files and test results.
- **Sub-agents:** handle isolated support work such as image assets, icons, copy, or research only when explicitly assigned in a task.

Before changing code, read `docs/AGENT_PROTOCOL.md` and the active task in `tasks/QUEUE.md`.

Do not start unrelated work. Only modify files listed in the task's write scope. Antigravity must work on an assigned task branch and must not push directly to `main`. When implementation is complete, update the task status, add a result report under `tasks/outbox/`, and commit the changes with the task ID in the commit message. Codex reviews the branch and owns the final merge to `main`.
