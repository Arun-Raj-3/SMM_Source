# Delivery plan – SMM

**This delivery starts from an existing plan.** No BRD analysis or new plan is written. The project's plan files are
the approved scope and stay the record of it:

| File | Holds |
|---|---|
| `Plan/02_Execution/SMM_Decisions_Log.md` | locked decisions – wins over everything |
| `Plan/02_Execution/SMM_Implementation_Phases.md` | phases 0–6, deliverables, exit gates |
| `Plan/02_Execution/SMM_Autonomous_Development_Checklist.md` | tasks P0-01 … P5-10 with refs, progress log |
| `Plan/03_Backlogs/*` (via each task's Ref column) | detailed acceptance criteria |

Approved as the plan: 22-Dec-2026 (see `decisions.md`).

## Current phase
**Phase 0 – Setup & long-lead items.** Exit criteria (Implementation Phases §2):
- [ ] All platform/developer applications submitted (LinkedIn, Meta, HubSpot)
- [ ] At least 3 pilot partners agreed to a free pilot
- [x] Repo + `CLAUDE.md` ready for AI-assisted coding

**Phase 1 – Foundation (running in parallel, approved 22-Dec-2026 – Q-01):** P1-01 … P1-06 only. P1-07 onwards waits
for its blockers (see `plan-verification.md` §2.2). Phase 1 exit criteria: Implementation Phases §3.

## How tasks run
- Each checklist task, or a small group the founder approves together, is one loop: Build → Test → Review → Close.
- Acceptance criteria: the task's Ref in `Plan/03_Backlogs/` or the architecture docs. If a task has none, write them
  below under "Acceptance criteria added here" and get them approved before building.
- Closing a task: tick it here, on the board and in the checklist; add the checklist progress-log line; give the
  commit commands.

## Acceptance criteria added here
Proposals for other tasks are in `plan-verification.md` §2.3; they are copied here only once approved.

### P1-01 – Monorepo (approved 22-Dec-2026)
1. The root `package.json` is an npm workspace root with `apps/web`, `apps/api`, `apps/worker`, `packages/shared-types`.
2. The current app is moved unchanged into `apps/web` (src, public, index.html, vite and ts configs, eslint config).
   File contents and line endings stay the same.
3. Today's root commands still work: `npm run dev`, `npm run build`, `npm run lint` run the web app (they delegate
   with `-w apps/web`).
4. All six current routes render as before (`/`, `/content/drafts`, `/content/drafts/:id/edit`, `/approvals/inbox`,
   `/scheduling`, `/publishing/jobs/:id`).
5. `apps/api` and `apps/worker` are minimal TypeScript packages with a `build` script that succeeds. The NestJS code
   itself comes in P1-06 and P2-08.
6. `packages/shared-types` exports the error type (`ApiErrorResponse`). `apps/web` imports it and the old import path
   keeps working (re-export).
7. The README gets a short "Project layout" note. The full rewrite stays in P1-12.
- Before starting: the founder has committed the current working tree.
- Founder runs `npm install` after the move (the developer lists the exact command).
- `CLAUDE.md` and `stack.md` paths are updated in the same task; Decisions Log path mentions (D10, D13, D29) are
  listed for the founder to edit.

### P1-03 – Redux store and RTK Query (approved 22-Dec-2026)
1. `apps/web/src/app/store.ts` with typed hooks; `<Provider>` wraps the app in `main.tsx`.
2. One `baseApi` uses the existing Axios client (`apps/web/src/shared/api/client.ts`) as its base query.
3. An Axios error carrying the standard error body becomes `{ code, message, details?, requestId }`. A network error
   becomes `code: "NETWORK_ERROR"` with a readable message.
4. Unit tests (Vitest) cover both error paths; `npm run test -w apps/web` runs them.
5. No page behaviour changes (re-checked in the browser).
- Before starting: the founder installs the web test tools (command given in chat; decision "Q-08 test tooling").

### P1-04 – Mock API with MSW (approved 22-Dec-2026)
1. MSW starts only in development, when `VITE_USE_MOCKS=true`. Production builds never include it.
2. Handlers for the list and detail endpoints the Phase 2 pages will call (drafts, approvals, publish job), using
   neutral sample data, in the response shapes from Q-17 (`{ data }`, `{ data, page }`; errors in the standard shape).
3. With mocks on and no backend running, every page loads without console errors.
4. The same handlers are reused in Vitest.
5. When mocks are on, the app shows a small, visible "Sample data" label (made-up data never looks real).
6. Slow and failing responses can be simulated (e.g. a delay, a timeout, a 500 in the standard error shape) to exercise
   the error mapping from P1-03.
- Before starting: the founder runs `npm install -D -w apps/web msw` and `npx msw init apps/web/public --save`.

### P1-05 – CI pipeline (approved 22-Dec-2026)
1. `.github/workflows/ci.yml` runs on every push to `main` and every pull request: clean install (`npm ci`), then lint
   (web app), type check, tests and build for all four packages. *(Reworded 22-Dec-2026 after review: lint for api,
   worker and shared-types moves to P1-06 – see `decisions.md` "P1-05 review fixes".)*
2. Any failing step fails the run.
3. Node 24 in CI (same as the founder's laptop). Root `npm run test` and `npm run typecheck` scripts exist, so the same
   checks run locally with one command each.
4. No Docker images (Q-08).
5. README has a short "Checks" section.
6. Proof: after the founder pushes, the GitHub Actions run is green (checked by the coordinator in Chrome).
- Branch protection (Q-02) is not part of this task.

## Deferred (postponed by the founder – don't build)
- Everything in Decisions Log D8 (NOVA autonomy, influencer, localization, community hub, video editor, Salesforce,
  multi-touch variants, native mobile app) and all Phase 6 items until after product-market fit.

## TODO
- [x] Set up `docs/delivery/` from the existing plan
- [ ] Phase 0 founder tasks (see board)
- [ ] Phase 0 gate approved
- [x] Add Phase 1 rows (P1-01 … P1-06) to the board
- [x] P1-01 – built · tested · reviewed · closed (22-Dec-2026)
- [x] P1-03 – built · tested · reviewed · closed (22-Dec-2026)
- [x] P1-04 – built · tested · reviewed · closed (22-Dec-2026)
- [x] P1-05 – built · tested (2 green GitHub runs) · reviewed · closed (22-Dec-2026)
- [ ] P0-09 – drafts reviewed by the founder

## Progress log
| Date | What happened |
|---|---|
| 22-Dec-2026 | brd-to-app adapted to the SMM stack; `docs/delivery/` created from the existing plan; `CLAUDE.md` added (P0-10) |
| 22-Dec-2026 | Plan verified by brd-analyst (`plan-verification.md`); founder approved Q-01, P1-01 criteria and P0-09 drafting |
| 22-Dec-2026 | P1-01 monorepo built, tested (commands + browser check), reviewed (3 should-fix fixed, re-review passed) and closed |
| 22-Dec-2026 | Web test tools installed (Q-08); P1-03 store + RTK Query built, tested (32 tests + browser check), reviewed (2 should-fix + 2 nice-to-have fixed; TIMEOUT and REQUEST_CANCELLED added) and closed |
| 22-Dec-2026 | P1-05 CI built, tested (regression in root build caught and fixed; GitHub runs #1 and #2 green), reviewed (non-web lint moved to P1-06; 2 nice-to-have fixed) and closed |
| 22-Dec-2026 | Q-17 and approval read endpoints approved; msw installed; P1-04 mock API built, tested (71 tests + browser check with mocks on/off), reviewed (3 should-fix + 3 nice-to-have fixed) and closed |
