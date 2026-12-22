# Decisions and approvals

Only written after the user said it in chat. Newest at the bottom.
Product decisions live in `Plan/02_Execution/SMM_Decisions_Log.md`; this file records delivery approvals.

| Date | Topic | Decision / approval | Given in |
|---|---|---|---|
| 22-Dec-2026 | Agents and stack | Adapt the brd-to-app skill and agents to support the SMM stack (stack profiles), keeping MUI + .NET as the default for other projects | coordinator session ("ok") |
| 22-Dec-2026 | Stack | SMM uses `frontend-react-shadcn-redux.md` + `backend-nestjs-prisma.md`; the Decisions Log wins where more specific | coordinator session ("ok") |
| 22-Dec-2026 | Start mode | Start from the existing plan (Decisions Log, Implementation Phases, Checklist) – no BRD analysis or new plan | coordinator session ("ok") |
| 22-Dec-2026 | Commits and installs | The founder commits and runs installs/migrations; the SMM checklist is aligned to this | coordinator session ("ok") |
| 22-Dec-2026 | Q-01 Phase 1 in parallel | Yes: P1-01 … P1-06 may run alongside the founder-only Phase 0 tasks; P1-07 onwards waits for its blockers | coordinator session ("yes for all 4") |
| 22-Dec-2026 | P1-01 acceptance criteria | Approved as proposed in `plan-verification.md` §2.3 (copied into `plan.md`) | coordinator session ("yes for all 4") |
| 22-Dec-2026 | Commit before P1-01 | The founder commits the current working tree before P1-01 starts | coordinator session ("yes for all 4") |
| 22-Dec-2026 | P0-09 drafts | Claude drafts the Privacy Policy and Terms of Service for the founder's review | coordinator session ("yes for all 4") |
| 22-Dec-2026 | Q-08 test tooling (option A) | Accept Q-08: web tests with Vitest + Testing Library + jsdom installed now by the founder; API/worker Jest + Supertest with P1-06; Playwright from Phase 2; no Docker images in CI | coordinator session ("A") |
| 22-Dec-2026 | P1-03 acceptance criteria | Approved as proposed in `plan-verification.md` §2.3, paths under `apps/web`, unit tests with Vitest (copied into `plan.md`) | coordinator session ("A") |
| 22-Dec-2026 | Close P1-04 | P1-04 closed after a clean re-review | coordinator session ("yes") |
| 22-Dec-2026 | Approval read endpoints | Approve from `plan-verification.md` §2.4 (P2-06 row): `GET /api/v1/approval/requests?status=Pending` and `GET /api/v1/approval/requests/:requestId`; Backend Arch §6.2 action routes (submit/approve/reject) stay as they are | coordinator session ("approve the endpoints") |
| 22-Dec-2026 | P1-04 review fixes | Fix should-fix #1 (mock start failure leaves a blank app) and #2 (warn on unmocked API calls) and nice-to-haves (a) label out of the production bundle, (b) drop the tooltip, (c) mistyped simulate id → 404 | coordinator session ("fix all") |
| 22-Dec-2026 | P1-04 test results and review | Test and browser-check results accepted; start the code review (incl. the tester's two minor findings and the `/approval/requests` endpoint from the §2.4 proposal) | coordinator session ("start review") |
| 22-Dec-2026 | Q-17 response shapes | Accepted as proposed: `{ data }` for single items, `{ data, page: { … } }` for lists; the API always sends `requestId` on errors; the web type keeps it optional for network errors | coordinator session ("approved") |
| 22-Dec-2026 | P1-04 acceptance criteria | Approved as proposed in chat (4 criteria from `plan-verification.md` §2.3 plus a visible "Sample data" label and simulated slow/failing responses); copied into `plan.md`. Founder installs `msw` and runs `msw init` | coordinator session ("approved") |
| 22-Dec-2026 | Close P1-05 | P1-05 closed after a clean re-review and two green GitHub runs | coordinator session ("yes") |
| 22-Dec-2026 | P1-05 review fixes | #1 option A: lint for api, worker and shared-types moves to P1-06 (P1-05 criterion 1 reworded: lint covers the web app); fix #2 (don't cancel runs on `main`) and #3 (no `--if-present` on `typecheck` and `build:all`) in a follow-up commit | coordinator session ("as you recommend") |
| 22-Dec-2026 | P1-05 test results and review | Green GitHub run and local results accepted; start the code review (any fixes go in a follow-up commit) | coordinator session ("start review") |
| 22-Dec-2026 | P1-05 acceptance criteria | Approved as proposed in chat (CI on push to main and pull requests, all 4 packages, Node 24, root `test`/`typecheck` scripts, no Docker, README "Checks", proof of a green run on GitHub); copied into `plan.md`. Q-02 (branch protection) stays open | coordinator session ("approve") |
| 22-Dec-2026 | Close P1-03 | P1-03 closed after a clean re-review | coordinator session ("yes") |
| 22-Dec-2026 | P1-03 review fixes | Fix both should-fix findings and both nice-to-haves; approve new error codes `TIMEOUT` and `REQUEST_CANCELLED` (extends P1-03 criterion 3) | coordinator session ("fix all") |
| 22-Dec-2026 | code-reviewer agent rule | Add to the code-reviewer agent: never delete files, including caches or build output – report instead (after it deleted two `*.tsbuildinfo` cache files during the P1-03 review; they were rebuilt) | coordinator session ("yes to the agent rule") |
| 22-Dec-2026 | P1-03 test results and review | Test and browser-check results accepted; start the code review, including the cancelled/timeout → NETWORK_ERROR observation | coordinator session ("start review") |
| 22-Dec-2026 | Close P1-01 | P1-01 closed after re-review; exception: no automated tests until P1-05 (test runner, Q-08) | coordinator session ("Yes") |
| 22-Dec-2026 | P1-01 review fixes | Fix the 3 should-fix findings plus the two wording nice-to-haves (api-types comment, README task ids); keep shared-types type-only as a note for P1-06 | coordinator session ("Fix as you recommend") |
| 22-Dec-2026 | P1-01 test results and review | Test and browser-check results accepted; start the code review. GIF not downloaded (no clear OK for a download) – screenshot + results table are the evidence | coordinator session ("Ok") |
