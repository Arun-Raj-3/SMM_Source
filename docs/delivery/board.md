# Delivery board – SMM

Plan: existing plan (see `plan.md`) · Mode: A (one session) · Last updated: 22-Dec-2026 by coordinator

## Phase 0 – Setup & long-lead items

| Id | Phase | Task | Owner | State | Next step | Updated |
|---|---|---|---|---|---|---|
| P0-01 | 0 | Review Decisions Log; answer or accept defaults for O1–O4 | user | Not started | Answer O1–O4 in Decisions Log §6 | 22-Dec-2026 |
| P0-02 | 0 | 10 customer discovery calls | user | Not started | Book calls | 22-Dec-2026 |
| P0-03 | 0 | Sign up 3–5 pilot design partners | user | Not started | After discovery calls | 22-Dec-2026 |
| P0-04 | 0 | Register LinkedIn developer app; request posting scopes | user | Not started | Needs Privacy Policy URL (P0-09) | 22-Dec-2026 |
| P0-05 | 0 | Register Meta developer app; submit App Review | user | Not started | Needs Privacy Policy URL (P0-09) | 22-Dec-2026 |
| P0-06 | 0 | HubSpot developer account + test portal | user | Not started | | 22-Dec-2026 |
| P0-07 | 0 | Create Supabase, Redis, Vercel, Render/Railway, Sentry, PostHog, Razorpay (test) accounts | user | Not started | | 22-Dec-2026 |
| P0-08 | 0 | Register product domain + short-link domain | user | Not started | Depends on product name (O4) | 22-Dec-2026 |
| P0-09 | 0 | Draft Privacy Policy + Terms of Service (DPDP-aware) | coordinator | Waiting for approval | Founder reviews `docs/legal/` drafts, fills placeholders, lawyer check, then publish | 22-Dec-2026 |
| P0-10 | 0 | Create `CLAUDE.md` at repo root | coordinator | Waiting for approval | Founder reviews `CLAUDE.md`, then commits | 22-Dec-2026 |
| P0-11 | 0 | Git repo, GitHub remote, protect `main`, `.gitignore` for env files | user | In progress (user) | Repo + remote done; confirm branch protection and `.gitignore` | 22-Dec-2026 |
| P0-12 | 0 | Set monthly AI spend cap + alert | user | Not started | | 22-Dec-2026 |

## Phase 1 – Foundation (P1-01 … P1-06 in parallel with Phase 0, approved 22-Dec-2026)

| Id | Phase | Task | Owner | State | Next step | Updated |
|---|---|---|---|---|---|---|
| P1-01 | 1 | Monorepo: move app to `apps/web`; add `apps/api`, `apps/worker`, `packages/shared-types` | coordinator | Done | Closed 22-Dec-2026; founder commits. Note for P1-06: keep shared-types type-only (review #5) | 22-Dec-2026 |
| P1-02 | 1 | Tailwind + shadcn/ui; rebuild `AppShell` | feature-developer | Not started | Needs Q-12, approved acceptance criteria and a mock-up | 22-Dec-2026 |
| P1-03 | 1 | Redux store + RTK Query base API on the Axios client | coordinator | Done | Closed 22-Dec-2026 (32 tests, re-review clean); founder commits | 22-Dec-2026 |
| P1-04 | 1 | MSW mock API | feature-developer | Not started | After P1-03; needs approved acceptance criteria | 22-Dec-2026 |
| P1-05 | 1 | GitHub Actions CI | feature-developer | Ready for testing | Review fixes done 22-Dec-2026. Next: founder commits and pushes; coordinator checks the GitHub run | 22-Dec-2026 |
| P1-06 | 1 | NestJS API skeleton (`/healthz`, `/readyz`, error filter, request id) | feature-developer | Not started | After P1-01; needs Q-07 and approved acceptance criteria. Also add lint for api, worker and shared-types and run it in CI (moved here from P1-05) | 22-Dec-2026 |

States: Not started · In progress (role) · Ready for testing · Ready for review · Changes requested ·
Waiting for approval · Done · Blocked (who)
