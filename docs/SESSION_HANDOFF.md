# Session handoff

> 컨텍스트가 초기화된 뒤 작업을 이어가기 위한 영구 핸드오프입니다.
> 마지막 갱신: 2026-12-03 (Asia/Seoul)

## 현재 목표와 역할

- Codex: 상위 에이전트. 기획, 요구사항, 작업 분해, 아키텍처, 리뷰, 검증, 릴리스 담당.
- Antigravity: 구현 에이전트. 승인된 작업을 전용 브랜치에서 구현하고 결과를 보고.
- 지원 에이전트: 필요한 경우 이미지·카피·리서치 등 격리된 범위만 수행.
- 제품 목표와 첫 기능은 아직 확정되지 않았으므로 `docs/PRODUCT_BRIEF.md`에서 먼저 합의한다.

## 저장소와 기술 스택

- 로컬 경로: `D:\work`
- GitHub 원격: `https://github.com/rudcks2563-max/work.git`
- 기본 브랜치: `main`
- 최신 확인 커밋: `4ce17b7 docs: add project retrospective quality loop`
- 최신 확인 상태: `main`이 `origin/main`을 추적하며 clean
- 스택: Next.js 16.5.0, React 19.3.1, TypeScript, Tailwind 4.3.3, App Router, `src/`
- `npm run lint`와 `npm run build`가 통과한 상태

## 연결된 서비스

- Supabase project ref: `ztzqtnbidqkuuagsvesh`
- Supabase URL: `https://ztzqtnbidqkuuagsvesh.supabase.co`
- Supabase 상태: Healthy, Free/Nano, Sydney (`ap-southeast-2`)
- Vercel 프로젝트: `work`
- Vercel 프로젝트 페이지: `https://vercel.com/rudcks2563-max/work`
- Production URL: `https://work-ashy-phi.vercel.app`
- `.env.local`은 로컬에 존재하며 Git에서 무시된다. 값, 키, DB 비밀번호, service-role key, Vercel token은 이 문서나 커밋에 기록하지 않는다.

## 새 컨텍스트에서 읽을 문서

1. `docs/SESSION_HANDOFF.md`
2. `AGENTS.md`
3. `docs/AGENT_PROTOCOL.md`
4. `docs/PRODUCT_BRIEF.md`
5. `tasks/QUEUE.md`
6. `docs/PROJECT_RETROSPECTIVE.md`
7. 관련 `tasks/outbox/`와 `tasks/reviews/`

작업 상태는 `planned -> ready -> in-progress -> ready-for-review -> accepted`를 따른다. 구현자는 전용 브랜치에서만 작업하고, Codex가 diff·검증 결과·범위를 리뷰한 뒤 수용한다.

## 현재 오케스트레이션 상태와 다음 작업

- Orca runtime은 재시작 후 ready/reachable/connected 상태로 확인되었다.
- `work` 저장소와 기본 worktree가 Orca에 정상 등록되어 있다.
- Antigravity 터미널 세션이 `work` worktree에 등록되어 있고, 고유 테스트 `DIRECT_ORCHESTRATION_TEST_8F3K`에 `ANTIGRAVITY_ACK_8F3K`로 응답했다.
- 별도 `gemini` 에이전트 항목은 없으며 Antigravity가 Agy/Gemini 백엔드를 사용하는 구조다.
- 이전 `spawn git ENOENT` 문제는 Git PATH 추가 후 Orca 재시작으로 해소되었다.

다음 재개 순서:

1. 새 컨텍스트에서는 `orca status --json`, `orca worktree list --json`, `orca agent list --json`으로 상태만 확인한다.
2. Antigravity 세션이 이미 있으면 중복 생성하지 않고 기존 세션에 작업을 보낸다.
3. 제품 요구사항이 정해진 뒤에만 첫 작업 파일을 `tasks/active/`에 만들고 구현을 요청한다.

예상 작업 명령의 핵심 인자:

```text
orca worktree create --repo id:0bc8119a-8955-413d-abae-801d8e11eacf --name antigravity-implementation --agent antigravity --surface chat --setup run --no-parent --base-branch main --prompt "Read AGENTS.md, docs/SESSION_HANDOFF.md, docs/AGENT_PROTOCOL.md, and the assigned task before editing."
```

## 컨텍스트 초기화 후 안전 체크

- 사용자가 설정을 다시 입력할 필요는 없다. 이 문서와 저장소 문서를 기준으로 이어간다.
- 먼저 `git status --short --branch`와 `git log -5 --oneline`을 확인한다.
- `.env.local`, DB 비밀번호, API 키, OAuth 코드, service-role key, Vercel token은 출력·커밋·보고서에 포함하지 않는다.
- 기능 개발 전 `docs/PRODUCT_BRIEF.md`에서 제품 목표와 수용 기준을 확정한다.
- 기능 완료 후 lint/build/테스트/배포 확인을 수행하고, 실패 원인과 성공한 방법을 `docs/PROJECT_RETROSPECTIVE.md`에 기록한다.
## Current product progress (2026-12-14)

- The product is a worship message planner for Worship Leader and Leadership roles.
- `TASK-20261214-001` is accepted and merged into `main` as the responsive MVP shell.
- The MVP uses local fixture studies and song metadata only. It does not yet call external lexical research or song catalog providers.
- `TASK-20261214-002` is accepted and merged into `main`; it adds server-only OpenAI lexical research and Tavily song discovery route handlers with typed fallback states.
- Before live use, add `OPENAI_API_KEY` and `TAVILY_API_KEY` to local/Vercel server environments. Do not place values in Git or chat.
- Next recommended task: Supabase persistence, authentication, role permissions, rate limiting, and a controlled live smoke test with human review.

## Current product progress (2026-12-15)

- `TASK-20261214-003` is accepted and merged into `main`; original-language research now uses the server-only Gemini adapter.
- OpenAI is no longer required by runtime code, UI, or project environment documentation.
- Before live use, add `GEMINI_API_KEY` to `.env.local` and Vercel server environments. Tavily still requires `TAVILY_API_KEY` for external song discovery.
- Next recommended task: controlled live smoke testing, then Supabase persistence, authentication, and role permissions.
