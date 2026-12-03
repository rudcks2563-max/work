# Agent orchestration protocol

## Roles

### Lead: Codex

Codex owns product direction and final integration. Codex must:

1. Turn the conversation into a written product brief.
2. Create small, independently verifiable tasks.
3. Assign implementation tasks to Antigravity through `tasks/QUEUE.md`.
4. Review the diff and the implementation report.
5. Run `npm run lint` and `npm run build` before accepting a task.
6. Decide whether a task is accepted, needs revision, or is blocked.
7. Merge accepted task branches into `main` and push only after verification.

### Implementer: Antigravity

Antigravity must:

1. Read this file and the active task before coding.
2. Stay within the task's write scope.
3. Avoid changing secrets, `.env.local`, deployment settings, or unrelated files.
4. Run relevant checks after implementation.
5. Write a report to `tasks/outbox/<task-id>.md`.
6. Commit on the assigned task branch using the task ID in the commit message.
7. Set the task status to `ready-for-review` and wait for Codex.

### Support agents

Use support agents only for isolated work that does not overlap with Antigravity's write scope. Examples: generate a hero illustration, create icon variants, research a library, or audit accessibility. Each support task must state its input, output path, and acceptance criteria.

## Shared communication

After a context reset, read `docs/SESSION_HANDOFF.md` first. It is the durable project state and must be updated when the active blocker, deployment state, or next action changes.

The filesystem and Git history are the shared coordination channel:

```text
docs/PRODUCT_BRIEF.md       product goals and decisions
docs/PROJECT_RETROSPECTIVE.md milestone failures, successes, and evidence
tasks/QUEUE.md              current task queue and status
tasks/active/               one complete task specification per active task
tasks/inbox/                optional requests from Codex to Antigravity
tasks/outbox/               implementation reports from Antigravity
tasks/reviews/              Codex review results
public/assets/              approved image and static assets
```

Allowed statuses:

```text
planned -> in-progress -> ready-for-review -> changes-requested -> accepted
                              \-> blocked
```

Codex changes `planned`, `ready`, `accepted`, and `blocked`. Antigravity changes `in-progress` and `ready-for-review`. Codex changes `changes-requested` back to `in-progress` after a revision is assigned.

Before coding, Antigravity claims the task by changing it to `in-progress` and recording its branch name and timestamp. After writing the outbox report and commit hash, it changes the task to `ready-for-review`. Codex compares the report, branch diff, and commit before making a review decision.

Every task must include: ID, product context, user story, objective, technical approach, acceptance criteria, write scope, non-goals, inputs/references, environment assumptions, definition of done, rollback notes, assigned branch, handoff timestamp, verification commands, and dependencies.

## Review gate

An implementation is not complete when the code merely exists. Codex must inspect the diff, run the verification commands, perform a security/scope review, and record the decision in `tasks/reviews/<task-id>.md` using `docs/REVIEW_TEMPLATE.md`.

## Secrets and deployment

Never commit `.env.local`, database passwords, Supabase secret keys, Vercel tokens, or OAuth codes. Never place secrets in task reports, screenshots, logs, or support-agent prompts. Only the user may type passwords, OTPs, or secret/service-role keys. Codex may register a previously confirmed project URL and publishable key in Vercel, but must not expose the value in chat or commit it. Before acceptance, verify `.env*` is ignored and inspect the staged diff for secrets.

Support agents may write only inside their explicitly assigned asset scope, normally `public/assets/`. They must not modify application code, configuration, environment files, or deployment settings. Asset reports must include source/licence or generation provenance, dimensions, format, and exact output paths.

## Project-end learning loop

At the end of every meaningful milestone, Codex completes `docs/PROJECT_RETROSPECTIVE.md` with evidence. Reusable, validated lessons are promoted to the `web-project-quality` skill at `C:\Users\rudck\.agents\skills\web-project-quality\references\lessons.md`; project-specific details remain in the repository. Do not promote secrets, private identifiers, one-off guesses, or unverified opinions.
