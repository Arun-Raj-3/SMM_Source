# Plan verification – SMM

Date: 22-Dec-2026 · Written by: analyst (plan check, read-only) · Status: **Waiting for the founder's review**

This checks the existing plan before coding starts. It does not replace the plan. The Decisions Log still wins over
everything, and nothing here is a decision. Everything marked **Proposal** is a suggestion for the founder to accept,
change or reject. New open questions are Q-03 to Q-19 in `questions.md`.

Files read: Decisions Log v2.0, Implementation Phases v2.0, Development Checklist v2.0, Master Execution Plan, Solo
Founder AI Stack Plan, Sprint 1 Backlog, SMMPlan2 (F1–F32, read in full for F1–F12, F14, F20–F23, F30–F32), the three
architecture files, `Plan/README.md`, `CLAUDE.md`, everything in `docs/delivery/`, both stack references, and all
files in `src/`, plus `package.json`, `.gitignore` and the configs. The Strategy files and Sprint 2–4 backlogs were
only searched for stack terms, because they cover Phase 4 and later. I ran `npm run lint`, which passed with no
findings. I did not run `npm run build` because it writes to `dist/`.

---

## 1. Consistency – where the documents disagree

The architecture and backlog files have a v2.0 note at the top that says "the Decisions Log wins". Their body text was
not updated, though, so an agent that reads a task's Ref still finds the old instructions. Each row below shows what
an agent will actually read and what it should follow instead.

| # | Where (file and section) | What conflicts | Proposed resolution (Decisions Log wins) |
|---|---|---|---|
| C-01 | Backend Arch §2 and §10; Development Guide Step 3; Sprint 1 SMM-101 acceptance criteria (Ref of P1-01) | Worker folder is `services/worker` | `apps/worker` (D24). Read the SMM-101 criterion as `apps/worker`. |
| C-02 | SMMPlan2 F1 (Ref of P1-01) | Turborepo or Nx; packages `packages/types` and `packages/config` | npm workspaces only, one package `packages/shared-types` (D24). Shared ESLint/TS config stays at the root and no `packages/config` is created. |
| C-03 | Sprint 1 SMM-102 criterion 1 (Ref of P1-09); Backend Arch §4.1 (`auth` module: login, refresh tokens, password reset); SMMPlan2 F4 and F6 (Auth0, `@auth0/auth0-react`, `auth0_id`) | Custom login endpoint or Auth0 | Supabase Auth (D16). The API has **no** login endpoint. It only verifies the Supabase JWT. The web app signs in with the Supabase client. Drop the SMM-102 criterion "Login endpoint returns access and refresh tokens". |
| C-04 | SMMPlan2 F3, F4, F5, F9 | Tenant is "Organization": `Organizations`, `OrganizationMembers`, `organization_id`, header `X-Organization-Id`, `OrganizationsModule` | Workspace (D25): `Workspace`, `RoleMembership`, `workspaceId`. See Q-06 for how the workspace reaches the API. |
| C-05 | SMMPlan2 F3 (role enum), F4, F20 | `viewer` is an MVP role, and roles are lower-case | MVP roles are `Admin`, `Editor`, `Approver`. `Viewer` comes in P3-08 (D26). |
| C-06 | SMMPlan2 F3 (`pending_approval`, no `rejected`, no `publishing`), F21 (`pending_approval`), F9 ("revert to draft/approved"); Sprint 1 SMM-105 (lists "In Approval", no Approved/Rejected/Publishing) | Content status names and the set of statuses | D27 enum values exactly: `Draft`, `InApproval`, `Approved`, `Rejected`, `Scheduled`, `Publishing`, `Published`, `Failed`. UI labels may read "In approval". D27 lists the order but not every allowed move (unschedule, retry, editing after rejection). See Q-04. |
| C-07 | SMMPlan2 F5 | Error body `{ statusCode, message, error }` | `{ code, message, details?, requestId }` (D29). |
| C-08 | `src/shared/types/api-types.ts` vs D29 | `requestId` is optional in the code (`requestId?`) but listed without `?` in D29 | **Proposal:** the API always sends `requestId`. Keep the web type optional so network errors that never reach the API still parse. See Q-17. |
| C-09 | SMMPlan2 F7, F8, F9, F21 (Refs of P2-02, P2-07, P2-10, P2-11) | Endpoints `/content`, `/content/:id/schedule`, `/content/:id/submit-for-approval`, `/social-accounts/...` | Follow Backend Arch §6.2 (D30). §6.2 lists only drafts, approval, schedule/reschedule and job status. Endpoints the Phase 2 tasks still need are proposed in §2.4 below. |
| C-10 | SMMPlan2 F31 | Health endpoint `GET /health` | `/healthz` and `/readyz` (D28), served outside the `/api/v1` prefix. |
| C-11 | Frontend Arch §2 (`shared/state/queryClient.ts`, `zustandStores.ts`) and §11 ("use React Query"); SMMPlan2 F6 (Zustand, React Query) | Second state library | Redux Toolkit + RTK Query only (D12). The store goes in `src/app/store.ts` and the base API in `src/shared/api/baseApi.ts` (stack reference). |
| C-12 | Frontend Arch §2 and §4 vs current code | Arch puts `PublishStatusPage.tsx` under `scheduling/` and suggests `/scheduling/calendar`. The code has `features/publishing/PublishJobStatusPage.tsx` and route `/scheduling`. | Keep the existing files and routes (`stack.md`: keep the existing layout; guardrail: don't rename what works). Add `/scheduling/calendar` in P2-13 as a new route. |
| C-13 | Frontend stack reference (`src/components/ui`, `src/constants`, `src/mocks`) vs Frontend Arch §2 (`shared/components/Button/…`) vs `stack.md` ("keep `src/features/*`, `src/shared/*`") | Where shadcn/ui components go | Founder decides (Q-12). **Proposal:** `src/shared/components/ui`, set in shadcn's `components.json` aliases. |
| C-14 | SMMPlan2 F2 (Ref of P1-05) – "Merge to main produces Docker images"; Backend Arch §8 "Use Docker"; Blueprint (Docker + Kubernetes) | Docker build and deploy | D19: Vercel + Render/Railway, which build from the repository. **Proposal:** no Docker images in P1-05 (Q-08). Docker only for local Postgres/Redis if Q-07 chooses that. |
| C-15 | SMMPlan2 F7 (5 platforms, "connect at least 3"), F10 ("each connected platform"), F12 (specs for 5 platforms), §1.2 | Several platforms in the MVP | LinkedIn only in Phase 2 (D7). For P2-10 and P2-11, read every multi-platform criterion as "LinkedIn". |
| C-16 | SMMPlan2 F3 (migrations "reversible") | Prisma Migrate has no down migrations | **Proposal:** forward-only migrations that stay backward-compatible (Master Plan §8). Mistakes are fixed with a new migration. See Q-07. |
| C-17 | SMMPlan2 F3, F14 (S3 + CloudFront URLs) | File storage | Supabase Storage (D17). |
| C-18 | SMMPlan2 F3 table names (`ScheduledJobs`, `AuditLog`, `ContentMedia`, `auth0_id`, snake_case); Backend Arch §4.4 (`MediaAssetRef`) vs Checklist P1-07/P2-01 (`AuditEvent`, `MediaAsset`, `PublishJob`, `PublishAttempt`) | Model names | Checklist names (they follow SMM-103). Prisma models in PascalCase. The user link is `supabaseUserId` (not `auth0_id`). |
| C-19 | SMMPlan2 F21 ("approval_required" setting that skips approval; "default approver") and F8 (`DELETE /content/:id`) | Features that are not in P2-02 or P2-05 | Not in scope unless the founder adds them (guardrail: no unrequested features). Draft delete is Q-13. Skipping approval is out. |
| C-20 | Backend stack reference ("Return 404 for things the user may not see") vs Phase 1 exit ("Wrong-workspace access returns 403") | Status code for another tenant's data | **Proposal:** `403` when the requested workspace isn't one the user belongs to (Phase 1 exit). `404` when an entity id belongs to a different workspace, so ids can't be probed. Both get tests in P1-09. |
| C-21 | Development Guide §3, §5, §6; SMMPlan2 §2 ("Months 1–4"); Sprint 1 ("40–45 points, 6–7 person team"); Implementation Phases gantt (starts 12-Oct-2026) | Timeline and team size | D1, D2, D4: solo founder, 15–25 points per 2 weeks, weeks counted from Week 1. The gantt dates have already passed (today is 22-Dec-2026). See Q-10. |
| C-22 | Checklist Refs | Wrong or weak references | P0-03 and P3-12 point to "Master Plan §9", which is the Team Plan; the pilot strategy is **§8**. P2-04 points to F14, which is the AI image generator, so it only implies "store in storage" and gives no upload criteria. P1-02 should also cite Frontend Arch **§4** (shell with sidebar and workspace switcher). P1-08 gets its sign-in/out criteria from **F6**, not only F4. P1-06's "Backend Arch §3" doesn't cover config validation or logging fields (those are in **§7.1**). |
| C-23 | Sprint 1 SMM-112 and SMMPlan2 F23 (Ref of P1-10) include "audit API for admin read access" | Overlaps P2-14 ("admin audit log page") | **Proposal:** P1-10 is the write side only (service and table). The read API and page go in P2-14. |
| C-24 | Checklist §2 Definition of Done ("Sentry captures failures", "Tests added and passing") vs task order | Sentry arrives only in P1-11, and no task installs a test runner | **Proposal:** the Sentry item applies from P1-11. Test tooling is set up as part of P1-05 (Q-08). |
| C-25 | `plan.md` (Phase 0 exit "Repo + CLAUDE.md ready" ticked) and Checklist P0-10 `[x]` vs `board.md` (P0-10 "Waiting for approval"), `git status` (`CLAUDE.md` untracked) and P0-11 (branch protection unconfirmed) | Phase 0 progress | Treat P0-10 as not done until the founder approves and commits `CLAUDE.md`. The exit tick in `plan.md` comes after P0-10 and P0-11 close. (I didn't change it. The board belongs to the coordinator.) |
| C-26 | Implementation Phases §1 (Phase 0 gate "Accounts ready, platform reviews submitted, 3+ pilots") vs §2 exit criteria (no "accounts ready"); Cross-phase rule 1 and Checklist §0 step 2 ("current phase only") vs Q-01 | Phase 0 gate wording, and whether Phase 1 can start early | Add "P0-07 accounts created" to the §2 exit list (founder edit). Starting Phase 1 before the Phase 0 gate is an exception that only the founder can grant (Q-01). |

**Count: 26 conflicts.** None of them changes the Decisions Log. All of them can be fixed by following it, except
C-06, C-13, C-14, C-16, C-19, C-20 and C-21. Those need a founder answer or acceptance of the proposal.

---

## 2. Task readiness – Phases 0, 1 and 2

Labels:
- **Ready:** a testable acceptance criterion exists (in the task or its Ref, after applying §1), and nothing outside
  the team is missing. Dependencies on earlier tasks are listed but don't count as blockers.
- **Needs AC:** the criteria are missing or too vague to test. Proposed criteria are in §2.3 and need the founder's
  approval before building (SKILL "existing plan" rule 3).
- **Blocked:** waiting for a founder decision, an account, an approval or an external review.

### 2.1 Phase 0 (founder tasks, except P0-10)

| Id | Readiness | Ref correct? | Dependencies and blockers | Testable criterion (from plan, or **Proposal**) |
|---|---|---|---|---|
| P0-01 | Ready | Yes (§6) | – | O1–O4 each show an answer or "default accepted", with a date, in Decisions Log §6 |
| P0-02 | Ready | No ref | – | **Proposal:** 10 call notes saved (pains, current tools, willingness to pay in ₹). The ICP result goes into O3. |
| P0-03 | Ready | **No** – Master Plan §9 → §8 | P0-02 | At least 3 written free-pilot agreements (the Phase 0 exit criterion) |
| P0-04 | **Blocked** | Yes (D7) | Privacy Policy at a public URL (P0-09, Q-11); a LinkedIn Company Page to link the app to (LinkedIn requires one – please check); app name (O4); which LinkedIn product (Q-05) | App created; posting product requested; request date logged |
| P0-05 | **Blocked** | Yes (D7) | Privacy Policy URL; Meta Business verification; Meta App Review normally asks for a screencast of the working feature, so a real submission may only be possible once the flow runs on staging (Q-11) | **Proposal:** Phase 0 = app registered and business verification started; App Review submitted when the publish flow works (early Phase 3) |
| P0-06 | Ready | No ref | Only needed in Phase 4 | Developer account and test portal exist |
| P0-07 | Ready | Yes (D15–D22) | Q-09 (separate staging/prod Supabase projects, region), Q-15 (email sender, Google OAuth client) may add accounts | Every listed account exists; keys stored only in the founder's password manager |
| P0-08 | **Blocked** | Yes (D33) | O4 product name | Both domains registered; DNS reachable |
| P0-09 | **Blocked** (final version) | Yes (D32) | O4 name, P0-08 domain, the legal entity and contact details (Q-18). A draft with placeholders can start now (Claude can write it). | **Proposal:** drafts cover DPDP notice, purposes, sub-processors (Supabase, Sentry, PostHog, Razorpay, LLM provider), retention, rights, grievance contact; hosted at a public URL (Q-11) |
| P0-10 | Ready – waiting for approval | No ref | Founder reviews and commits `CLAUDE.md` | Founder approves in chat; file committed |
| P0-11 | **Blocked** (Q-02) | No ref | Branch protection on `main`. Also `.gitignore` covers `.claude/settings.local.json` but not `.claude/settings.json`, which the guardrails also say never to commit. | `main` rejects force-push and direct pushes (or requires a PR); `.gitignore` covers `.env*` and both `.claude/settings*.json` |
| P0-12 | Ready | Yes (Solo Plan §7) | – | **Proposal:** a hard monthly cap at the top of the "Build mode" band (₹20,000–₹60,000) and an alert at 80% |

### 2.2 Phase 1 and Phase 2

| Id | Readiness | Ref correct? | Dependencies, installs (founder runs) and blockers |
|---|---|---|---|
| P1-01 | **Needs AC** | Partly – SMM-101 and F1 conflict (C-01, C-02) and mix in P1-05/P1-12 items | Founder commits the current working tree first (clean starting point); founder runs `npm install` after the move (regenerates `package-lock.json`) |
| P1-02 | **Needs AC** | Partly (add §4) | Q-12; mock-up of the new shell first (guardrail); installs: `tailwindcss`, `@tailwindcss/vite`, `npx shadcn@latest init`, `lucide-react`, chosen shadcn components |
| P1-03 | **Needs AC** | Decision only (D12) | None – RTK, react-redux and axios are already installed |
| P1-04 | **Needs AC** | No ref | P1-03; install `msw` (dev) and run `npx msw init` |
| P1-05 | **Needs AC** | Partly (F2 Docker part, C-14) | P1-01; Q-08 (test tooling); "CI blocks merges" needs branch protection (Q-02) |
| P1-06 | **Needs AC** (partial) | Partly (§3 + §7.1) | P1-01; installs: NestJS CLI packages, `@nestjs/config`, a schema validator, `pino`/`nestjs-pino`, `@nestjs/swagger`; `/readyz` needs Postgres and Redis to test (Q-07) |
| P1-07 | **Blocked** | Yes (SMM-103, F3 after C-16/C-18) | Q-07 (where the dev database runs and who applies migrations); P0-07 Supabase project for staging; installs `prisma`, `@prisma/client` |
| P1-08 | **Blocked** | Yes after C-03 (better: F6 + F4) | P0-07 Supabase project and keys; Q-15 (sign-in methods, Google OAuth client, email sender); Q-06 (how users exist before self sign-up); install `@supabase/supabase-js` and a JWT verification library |
| P1-09 | **Blocked** | Yes after C-03, C-05 (F20, F4) | Q-03 permission matrix; Q-06 workspace header; P1-07, P1-08 |
| P1-10 | Ready | Yes after C-23 | P1-07 |
| P1-11 | **Needs AC** | Decision only (D20) | Sentry DSNs (P0-07); installs `@sentry/react`, `@sentry/nestjs` (or `@sentry/node`) |
| P1-12 | **Blocked** | Yes (F32) | P0-07 (Vercel, Render/Railway, Supabase staging, Redis); Q-09 environments |
| P2-01 | Ready | Yes (SMM-103) | P1-07; founder applies the migration |
| P2-02 | Ready | Yes (SMM-104, F8 after C-19) | P2-01; Q-13 decides only whether delete is included |
| P2-03 | **Needs AC** | Partly – SMM-105 has nothing on preview or character limit | P2-02; mock-up first |
| P2-04 | **Needs AC** | **Weak** (F14 is AI image) | P2-01; Supabase Storage bucket (P0-07) |
| P2-05 | **Blocked** | Yes (SMM-106, F21) | Q-03 (who may approve, self-approval), Q-04 (transitions) – Gate 1 depends on both |
| P2-06 | Ready | Yes (SMM-107) | P2-05; mock-up first |
| P2-07 | **Needs AC** | Yes (SMM-108, F9) | Q-04 (where unschedule goes back to); Workspace needs a `timezone` field (add in P1-07) |
| P2-08 | Ready | Yes (SMM-109) | Redis (Q-07 locally, P0-07 for staging); installs `bullmq`, `ioredis` |
| P2-09 | **Needs AC** | Partly (§4.8 has the interface; the mock provider is from the Sprint 1 risks) | P2-08 |
| P2-10 | **Blocked** | Yes after C-15 | P0-04 approved by LinkedIn; Q-05 (member vs Page posting, token refresh); encryption key in the secret store (§3 gap 3) |
| P2-11 | **Needs AC** | Partly (F7 multi-platform) | P2-10; mock-up first |
| P2-12 | Ready | Yes (SMM-111) | P2-08, P2-10; retry roles from Q-03 |
| P2-13 | Ready | Yes (F11) | P2-07; mock-up first. **Proposal:** drag-to-reschedule stays out (F11 marks it optional). |
| P2-14 | Ready | Yes (SMM-112, F23) | P1-10 and all workflow tasks |
| P2-15 | Ready | Yes (SMM-114) | Install `@playwright/test` and browsers; a test-only sign-in with seeded users per role (Q-06); runs on the mock connector (P2-09) |
| P2-16 | **Needs AC** | Partly (SMM-113 leaves the alert channel and threshold open) | Q-14 |

**Counts (40 tasks):**

| | Ready | Needs AC | Blocked |
|---|---|---|---|
| Phase 0 (12) | 7 | 0 | 5 |
| Phase 1 (12) | 1 | 7 | 4 |
| Phase 2 (16) | 8 | 6 | 2 |
| **Total** | **16** | **13** | **11** |

### 2.3 Proposed acceptance criteria (Proposals – need the founder's approval)

Once approved, these go into `plan.md` under "Acceptance criteria added here".

**P1-01 – Monorepo**
1. The root `package.json` is an npm workspace root with `apps/web`, `apps/api`, `apps/worker`, `packages/shared-types`.
2. The current app is moved unchanged into `apps/web` (src, public, index.html, vite and ts configs, eslint config). File contents and CRLF line endings stay the same.
3. Today's root commands still work: `npm run dev`, `npm run build`, `npm run lint` run the web app (they delegate with `-w apps/web`).
4. All six current routes render as before (`/`, `/content/drafts`, `/content/drafts/:id/edit`, `/approvals/inbox`, `/scheduling`, `/publishing/jobs/:id`).
5. `apps/api` and `apps/worker` are minimal TypeScript packages with a `build` script that succeeds. The NestJS code itself comes in P1-06 and P2-08.
6. `packages/shared-types` exports the error type (`ApiErrorResponse`). `apps/web` imports it and the old import path keeps working (re-export).
7. The README gets a short "Project layout" note. The full rewrite stays in P1-12.

**P1-02 – Tailwind + shadcn/ui shell**
1. The mock-up is approved first.
2. Tailwind runs through the Vite plugin, with design tokens as CSS variables in `index.css`.
3. The shell has a left sidebar with today's links (Home, Drafts, Approvals, Scheduling – same names and order), a top bar with an empty workspace-switcher slot, and the main area.
4. At about 400 px wide the sidebar collapses behind a menu button.
5. Every link is reachable and usable with the keyboard, and focus is visible.
6. The Vite template styles that fight the shell (`#root` fixed width 1126 px and centred text in `index.css`, the unused `.hero` styles in `App.css`) are removed, and the founder confirms this. These are the only existing styles that change.
7. Build and lint pass.

**P1-03 – Store and RTK Query**
1. `src/app/store.ts` with typed hooks; `<Provider>` wraps the app in `main.tsx`.
2. One `baseApi` uses the existing Axios client as its base query.
3. An Axios error carrying the D29 body becomes `{ code, message, details?, requestId }`. A network error becomes `code: "NETWORK_ERROR"` with a readable message.
4. Unit tests cover both error paths (needs Q-08 tooling).
5. No page behaviour changes.

**P1-04 – MSW mock API**
1. MSW starts only in development, when `VITE_USE_MOCKS=true`. Production builds never include it.
2. There are handlers for the list and detail endpoints the Phase 2 pages will call (drafts, approvals, publish job), using neutral sample data labelled as sample data.
3. With mocks on and no backend running, every page loads without console errors.
4. The same handlers are reused in Vitest.

**P1-05 – CI**
1. `.github/workflows/ci.yml` runs on every pull request and every push to `main`: install (`npm ci`), lint, typecheck, test, build for every workspace.
2. A failing step fails the run.
3. Merges are blocked by branch protection (Q-02).
4. No Docker images (Q-08).
5. A README section says how to run the same checks locally.

**P1-06 – NestJS API skeleton (additions to Backend Arch §3)**
1. The API refuses to start when a required setting is missing and names the setting.
2. `GET /healthz` returns 200 with no dependency checks. `GET /readyz` returns 200 only when Postgres and Redis respond, otherwise 503.
3. Every response has an `x-request-id` header (taken from the request, or newly made).
4. Every error, including validation errors (400 with field details) and unknown errors (500, no stack trace), uses the D29 body with the same `requestId`.
5. Logs are JSON with `requestId`, and `workspaceId`/`userId` when known.
6. Swagger is at `/api/docs` in development only.
7. CORS allows only the configured web origins.
8. Supertest tests cover all of the above.

**P1-07 – Schema v1 (additions to SMM-103)**
1. `Workspace` has `timezone` (IANA name, default `Asia/Kolkata`).
2. `User` links to Supabase by `supabaseUserId`.
3. `RoleMembership` is unique per user and workspace.
4. All times are `timestamptz`.
5. Migrations are forward-only (C-16).
6. The seed creates one workspace with an Admin, an Editor and an Approver using neutral sample names.

**P1-08 – Sign-in**
F6 criteria 1–3 plus F4 criteria 1–2, rewritten for Supabase:
1. Signing in with the methods chosen in Q-15 shows the shell.
2. Signing out clears the session and returns to the sign-in page.
3. Opening a protected route while signed out goes to sign-in, then back to that route after sign-in.
4. The API returns 401 for a missing, invalid or expired token.
5. The Axios client attaches the token and sends the user to sign-in on 401.

**P1-09 – Workspace and RBAC**
F20 and F4 criteria using the matrix from Q-03, plus:
1. A request for a workspace the user isn't a member of returns 403. An entity from another workspace returns 404 (C-20).
2. Unit tests cover every role against every permission in the matrix.

**P1-10 – Audit service**
1. The SMM-112 fields are stored.
2. No update or delete method exists on the service. **Proposal:** also block it at database level (no UPDATE/DELETE grant, or a trigger) – founder approves the SQL.
3. Metadata never contains tokens or secrets (F23); a unit test checks this.

**P1-11 – Sentry**
1. An unhandled error in web, api and worker shows up in the matching Sentry project, tagged with `requestId`, `workspaceId` and the environment.
2. Sentry is switched off when no DSN is set (local development).
3. No email addresses or post text are sent (scrubbing turned on).
4. A test error from each app was seen once in Sentry.

**P1-12 – Env, README, staging**
F32 criteria, plus:
1. `.env.example` in every app holds placeholders only.
2. Staging web and api URLs are written in the README.
3. The Phase 1 exit check (sign in on staging and see the shell) is done by the founder and recorded.

**P2-03 – Editor with LinkedIn preview**
SMM-105 criteria, plus:
1. A live preview looks like a LinkedIn post (text with line breaks, first image).
2. A character counter shows the LinkedIn limit (**Proposal:** 3,000 characters – check against LinkedIn's current documentation).
3. Saving over the limit is blocked with a clear message.
4. Loading, empty and error states are handled.

**P2-04 – Image upload**
1. JPG or PNG only, up to 10 MB, one image per post in the MVP (**Proposals**; check against LinkedIn's limits).
2. Wrong type or size is refused in the browser and again in the API, with a plain message.
3. Files go to a private workspace-scoped path and are shown through short-lived signed URLs.
4. Removing the image from a draft keeps the file until the draft is deleted (version history needs it).

**P2-07 – Scheduling (additions to SMM-108)**
1. The time is sent in UTC and shown in the workspace timezone.
2. A past time or a time less than 5 minutes ahead (**Proposal**) is refused.
3. Unschedule sets the status back to `Approved` (Q-04) and removes the queued job.
4. Reschedule replaces the job without creating a second one.
5. Only the roles in Q-03 may schedule.

**P2-09 – Connector interface and mock**
1. One interface (`publishPost`, `getPublishStatus`, `refreshToken`) is used by the worker.
2. A mock provider can be told to succeed, fail with a temporary error, fail with an auth error, or hit a rate limit.
3. CI and local development use the mock unless a real connector is set up.
4. Unit tests cover each mode.

**P2-11 – Connected accounts page**
1. Shows the LinkedIn account (name, picture, connected date, status: connected / needs reconnecting).
2. Connect and disconnect are available to Admin only (Q-03).
3. Disconnecting asks for confirmation and stops future publishes for that account, which then show a clear failure reason.
4. Tokens never reach the browser.

**P2-16 – Metrics and alerts**
1. Queue depth, publish success/failure counts by reason, and API p95 latency are visible (Sentry or logs-based – Q-14).
2. An alert reaches the founder when (**Proposal**) 3 publishes fail within 15 minutes, or any job lands in the dead-letter queue.
3. The alert was tested once with the mock connector.

### 2.4 Endpoints Phase 2 needs that Backend Arch §6.2 doesn't list (Proposal)

These follow the §6.2 style. They need the founder's approval because D30 points to §6.2.

| Task | Proposed endpoint |
|---|---|
| P2-04 | `POST /api/v1/content/drafts/:id/media`, `DELETE /api/v1/content/drafts/:id/media/:mediaId` |
| P2-06 | `GET /api/v1/approval/requests?status=Pending` (inbox list), `GET /api/v1/approval/requests/:requestId` |
| P2-07 | `POST /api/v1/scheduling/:publishJobId/unschedule` |
| P2-10/11 | `GET /api/v1/integrations/social/accounts`, `POST /api/v1/integrations/social/linkedin/connect` (returns the sign-in URL), `GET /api/v1/integrations/social/linkedin/callback`, `DELETE /api/v1/integrations/social/accounts/:id` |
| P2-12 | `POST /api/v1/publishing/jobs/:publishJobId/retry`, `GET /api/v1/publishing/jobs?status=` |
| P2-13 | `GET /api/v1/scheduling/calendar?from=&to=` |
| P2-14 | `GET /api/v1/audit/events?entityType=&actorId=&from=&to=&page=` |
| P1-08/09 | `GET /api/v1/me` (current user, workspaces and roles) |

---

## 3. Gaps – what a production app needs that Phases 0–3 don't cover

| # | Gap | Why it matters | Proposed answer (Proposal) | Question |
|---|---|---|---|---|
| 1 | **Test tooling** | The DoD asks for tests and CI runs "test", but no task installs Vitest, Testing Library, Jest/Supertest or Playwright | Set up in P1-05: web gets Vitest + Testing Library + MSW; api and worker get Jest + Supertest; Playwright is installed in P1-05 and first used in P2-15 | Q-08 |
| 2 | **Environments, production included** | P1-12 deploys staging only. No task in Phases 1–3 creates production, yet pilots in Phase 3 need it. | Three environments: local, staging, production. Separate Supabase projects for staging and production. Production is created in a new Phase 3 task before P3-12 (pilots). | Q-09 |
| 3 | **Secrets management** | D34 needs an encryption key; there are Supabase service keys, LinkedIn secrets and Razorpay keys | Secrets only in Vercel / Render / GitHub Actions secret settings and the founder's password manager. A separate token-encryption key per environment, with a documented rotation step. The service-role key never goes to the web app. | Q-09 |
| 4 | **Migrations workflow** | Guardrails: the founder applies schema changes; nothing says how staging and production get migrated | The developer writes the migration and runs `prisma generate`. The founder runs `prisma migrate dev` locally and `prisma migrate deploy` for staging/production. Forward-only and backward-compatible. | Q-07 |
| 5 | **Local Postgres and Redis** | P1-06 `/readyz`, P1-07 and P2-08 can't be tested without them | Supabase CLI local stack + Redis in Docker (founder installs Docker Desktop), or a free cloud dev project | Q-07 |
| 6 | **Seed and test data** | E2E tests and demos need users for each role; the guardrails ban customer data | One seed with neutral names (Admin, Editor, Approver) per environment except production; Playwright uses seeded users through a test-only sign-in | Q-06 |
| 7 | **Users and workspaces before self sign-up** | Self sign-up is P3-01, but P1-08 and Gate 1 need users now. Open Supabase sign-up would let anyone in. | Public sign-up switched off in Supabase until P3-01. Users added by seed or the Supabase dashboard; a user can belong to several workspaces (the switcher slot in P1-02 implies this). | Q-06 |
| 8 | **Error monitoring and uptime** | Sentry is planned (P1-11); nobody is alerted if the API or worker is down | A free uptime check on `/healthz` (API) and a worker heartbeat, alerting the founder by email | Q-19 |
| 9 | **Backups and restore** | Losing pilot data before Gate 2 is the worst outcome; free Supabase plans have limited backups | Check the Supabase plan's daily backups before pilots; one restore test into staging before Phase 3; storage bucket backup is a manual export for now | Q-19 |
| 10 | **Rate limits** | Security rules say "rate limiting on public endpoints", but no task does it; LinkedIn also limits calls | NestJS throttler on the whole API (**Proposal:** 100 requests per minute per user, 20 per minute per IP before sign-in); the connector respects LinkedIn's limits with backoff (P2-08) | Q-19 |
| 11 | **Accessibility** | Not in the plan; agencies and enterprise buyers ask about it | WCAG 2.1 AA basics from the stack reference: labels, keyboard, visible focus, 4.5:1 contrast, `aria-live` for status messages; one keyboard pass per phase | Q-19 |
| 12 | **Browsers and devices** | Not stated; affects testing effort | Latest two versions of Chrome, Edge, Firefox and Safari; widths from 360 px; Playwright runs Chromium in CI and WebKit before each gate | Q-19 |
| 13 | **Performance targets** | Backend Arch §7.2 measures p95 latency but sets no target; publish timing isn't defined | API p95 under 500 ms for reads; a scheduled post starts publishing within 2 minutes of its time; pages interactive within 3 s on a mid-range phone | Q-19 |
| 14 | **Timezones and formats** | "Workspace timezone" appears in P2-07 but not in the schema task; pilots may be outside India | UTC in the database; IANA timezone on Workspace (default `Asia/Kolkata`); one shared date formatter; ₹ with Indian digit grouping; English only (localization is deferred, D8) | covered by P1-07/P2-07 criteria |
| 15 | **Email delivery** | Supabase's built-in email is heavily rate-limited and meant for testing, so sign-in emails on staging can fail. Phase 3 notifications need a provider too. | A transactional email provider with the P0-08 domain, set as Supabase's custom SMTP and reused in P3-03 | Q-15 |
| 16 | **Google sign-in** | D16 says email + Google, but P0-07 has no Google Cloud OAuth client | Add a Google OAuth client to P0-07, or start with email only and add Google before pilots | Q-15 |
| 17 | **Legal entity and payments KYC** | Razorpay live mode (Gate 2) needs business KYC; DPDP and the policies need a named data fiduciary and grievance contact; GST invoicing | Start entity registration and Razorpay KYC in Phase 0 as a founder task – it takes weeks | Q-18 |
| 18 | **Privacy policy URL in Phase 0** | LinkedIn and Meta ask for a public policy URL at registration, but P3-09 is where policy pages get published | A simple static page on the product domain in Phase 0; P3-09 later moves it into the app | Q-11 |
| 19 | **Data retention** | D32 asks for retention limits; no periods are defined anywhere | Audit events 2 years; publish attempts 1 year; media of deleted drafts purged after 30 days; a deleted workspace purged after 30 days; Sentry/PostHog at their shortest useful retention | Q-19 |
| 20 | **Data region and sub-processors** | DPDP notice and pilot trust; the region can't easily be changed later | Supabase in the Mumbai region; sub-processor list in the privacy policy | Q-09 |
| 21 | **Token expiry for connected accounts** | LinkedIn member tokens expire (about 60 days, to verify) and refresh tokens may not be available, so publishes would fail silently | Show "needs reconnecting" on the accounts page and in publish failures; email the Admin before expiry from Phase 3 | Q-05 |
| 22 | **Dependency and security checks** | AI-written code plus many packages | Dependabot (or `npm audit` in CI, report-only); Helmet security headers on the API; CSP on the web app before pilots | Q-19 |
| 23 | **Feature flags for core modules** | Cross-phase rule 3 says every new module is flagged; the flag list has no core-workflow keys | Core Phase 2 workflow is not flagged (it *is* the product). New optional pieces are flagged: `linkedinConnector` (falls back to mock), `calendar`. | Q-16 |
| 24 | **API success envelope** | The code has `ApiSuccessResponse<T> = { data }`, but no decision covers successful responses or list paging | `{ data }` for single items; `{ data, page: { cursor or number, size, total } }` for lists | Q-17 |
| 25 | **Supabase project pausing** | Free Supabase projects pause after a period of no activity (please check the current rule), which would break staging between work sessions | Accept it for local/dev projects; use a paid plan for staging and production, or a scheduled ping | Q-09 |

---

## 4. Current code vs the plan

### What already matches

| Plan item | In the code | Notes |
|---|---|---|
| D10 Vite + React 19 + TS | `package.json` (React 19.2, Vite 8, TS 5.9, strict) | OK. Lint passes with no findings. |
| D12 Redux Toolkit installed | `@reduxjs/toolkit`, `react-redux` | No store yet (P1-03) |
| D13 Axios client, `/api/v1` | `src/shared/api/client.ts` (`VITE_API_BASE_URL` or `/api/v1`, 30 s timeout) | No token or error handling yet (P1-03, P1-08 add these) |
| D29 error type | `src/shared/types/api-types.ts` | `requestId` is optional (C-08) |
| D21 env feature flags | `src/shared/utils/featureFlags.ts` (`VITE_FEATURE_<KEY>`) | Has keys for later modules only (gap 23) |
| Routes from Frontend Arch §4 | `/content/drafts`, `/content/drafts/:draftId/edit`, `/approvals/inbox`, `/publishing/jobs/:jobId` | `/scheduling` instead of `/scheduling/calendar` (C-12) |
| Feature folders | `src/app/{layout,router}`, `src/features/{home,content/drafts,approval,scheduling,publishing}`, `src/shared/{api,types,utils}` | Matches `stack.md` |
| `.gitignore` for env files | `.env`, `.env.*`, `!.env.example`, `.claude/settings.local.json` | Missing `.claude/settings.json` (P0-11) |

### What will have to change, and where it could break

| Task | Change | Risk to what works today | How to keep it safe (Proposal) |
|---|---|---|---|
| P1-01 | Move `src/`, `public/`, `index.html`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js` into `apps/web`; new root `package.json` (workspaces); `package-lock.json` regenerated | `npm run dev/build/lint` stop working from the root; `tsBuildInfoFile` path under `node_modules/.tmp`; ESLint at the root would also lint the api/worker with browser globals; stale root `dist/`; Vercel needs `apps/web` as its root | Root scripts delegate to `-w apps/web` so today's commands still work; one ESLint config per app; move files rather than delete (founder confirms); founder commits the current changes first so the move shows as renames; founder runs `npm install` |
| P1-01 | Paths written in the plan and docs become stale: `CLAUDE.md` ("Current code", `src/shared/types/api-types.ts`), Decisions Log D10 ("existing app in `SMM_Source/`"), D13, D29, `stack.md` checks | Agents follow stale paths | Founder updates the Decisions Log (agents don't edit plan files); `CLAUDE.md` and `stack.md` updated in the same task with founder approval |
| P1-02 | Rebuild `AppShell` (currently inline styles and a centred link bar using `var(--border)` from `index.css`); `index.css` and `App.css` are the Vite template's styles (`#root` fixed at 1126 px, centred text, dark-mode colours, unused `.hero` classes) | The look of every page changes – that is the task, but it's an existing-UI change | Mock-up first; same link names and order; list the removed template styles for the founder to confirm |
| P1-03 | `main.tsx` gets `<Provider store>`; `client.ts` gets interceptors | Low – additive | Keep `apiClient` exported with the same name and base URL |
| P1-08 | Router gets a sign-in route and a protected-route wrapper | Pages become unreachable while signed out | Expected behaviour; MSW/dev mode keeps pages usable for UI work (proposal: a dev-only bypass only when mocks are on) |
| – | `App.tsx` exports `default App` before the function declaration, and also a named `App` | None (works because of hoisting) | Leave as is – not needed by any task |
| – | `src/assets/hero.png`, `react.svg`, `vite.svg`, `public/icons.svg` look unused (template files); `index.html` title is "smm"; README is the Vite template | None | Leave until a task needs it (title in O4/P3-07, README in P1-12). Ask before deleting. |
| – | Source files use CRLF line endings | Diff noise if an editor switches them | Keep CRLF in moved and edited files (guardrail 2) |

No backend code exists yet, so nothing on the server side can break.

---

## 5. Verdict

**Coding can start, on conditions.** It should start with **P1-01**, once the founder:
1. answers Q-01 "yes" and that is recorded in `decisions.md`,
2. approves the P1-01 acceptance criteria above (written into `plan.md`), and
3. commits the current working tree (the `CLAUDE.md`, `.gitignore`, checklist and `docs/` changes).

Without those three steps the plan's own rules stop it. Cross-phase rule 1 says no phase starts before the previous
gate, and the Phase 0 gate needs submitted platform reviews and 3 pilots. Those depend on calls and external reviews
that take weeks.

### What can run alongside the founder-only Phase 0 tasks

Only if Q-01 is approved, and only the tasks that need no accounts, approvals or open decisions. This keeps the rest of
the plan's rules: one task at a time through Build → Test → Review → Close, the founder runs installs and migrations,
and Phase 2 still waits for the Phase 1 gate.

| Order | Task | Can start when | Needs from the founder |
|---|---|---|---|
| 1 | P1-01 monorepo | Q-01 yes + criteria approved + clean commit | `npm install` after the move |
| 2 | P1-03 store + RTK Query | after P1-01 | criteria approval only (no installs) |
| 3 | P1-02 shell | after P1-01, mock-up approved, Q-12 answered | Tailwind/shadcn installs |
| 4 | P1-04 MSW | after P1-03 | `msw` install |
| 5 | P1-05 CI + test tooling | after P1-01, Q-08 answered | test tool installs; Q-02 for merge blocking |
| 6 | P1-06 API skeleton | after P1-01; `/readyz` fully tested once Q-07 is answered | NestJS installs |
| – | P0-09 drafts (Claude writes, founder reviews) | now, with placeholders for name and entity | review only |

**Not yet:**
- P1-07, P1-08 and P1-12 wait for P0-07 accounts and Q-07, Q-09 and Q-15.
- P1-09 waits for Q-03.
- P1-10 and P1-11 follow P1-07 and the Sentry account.
- Everything in Phase 2 waits for the Phase 1 gate.
- P2-10 also waits for LinkedIn's approval (P0-04).

### Risks (most serious first)

1. **LinkedIn posting scope (Q-05).** D7 says "self-serve member posting", which posts to a person's profile.
   Agencies and D2C brands (the ICP, D5) mostly post to company Pages. As far as I know, LinkedIn grants Page posting
   through a separately approved product, and refresh tokens aren't available to every app. If so, Gate 1 could
   demo a feature the ICP doesn't use, and P2-10's "refresh" criterion may not be possible. Please check LinkedIn's
   current rules before P0-04.
2. **Meta App Review in Phase 0 (Q-11).** Review normally needs a working demo of the permissions. As written, the
   Phase 0 exit criterion "all platform applications submitted" may be impossible.
3. **No permission matrix or transition table (Q-03, Q-04).** These are the core of Gate 1 ("Editor cannot
   self-approve"). Without them, P1-09, P2-05 and P2-07 would be built on guesses.
4. **The monorepo move (P1-01)** is the only task that touches every existing file. It is safe if the root commands
   keep working and the tree is committed first. Otherwise it's the easiest place to break today's app.
5. **No test tooling and no production environment** in the plan (Q-08, Q-09). The DoD can't be met from the first
   task, and pilots in Phase 3 have nowhere to run.
6. **Stale timeline (Q-10).** The gantt starts 12-Oct-2026. Weekly KPIs and "first ₹ by Week 16" need a new Week 1.
7. **Email and hosting limits** (Q-15, gap 25). Supabase's built-in email and free-plan pausing can make staging
   unreliable at the Phase 1 exit check.

### Recommendation

1. Answer Q-01 (yes, for P1-01 to P1-06 only).
2. Answer Q-02.
3. Approve `CLAUDE.md` and commit.
4. Answer Q-03 to Q-05 and Q-11 this week – they decide whether Phase 0 and Gate 1 are achievable as written.
5. Approve the P1-01 criteria and start P1-01 with the feature developer.
6. Answer the remaining questions before the task that needs them (the "Can start when" column above).
7. Ask the founder to fix the reference errors in C-22 and the worker path in C-01 in the plan files, since agents
   read those Refs literally.
