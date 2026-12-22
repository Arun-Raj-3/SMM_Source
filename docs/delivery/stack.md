# Stack – SMM

Approved: 22-Dec-2026 (recorded in `decisions.md`) · See `references/stack-profiles.md` in the brd-to-app skill

| Area | Reference to use | Notes |
|---|---|---|
| Frontend | `frontend-react-shadcn-redux.md` | Keep the existing `apps/web/src/features/*`, `apps/web/src/shared/*` layout |
| Backend | `backend-nestjs-prisma.md` | API + separate worker app (BullMQ) |

## Project documents that win over the references
- `Plan/02_Execution/SMM_Decisions_Log.md` – stack (§3), naming and conventions (§4), privacy and data rules (§5).
  Where it is more specific than a reference, follow it; where they disagree, ask.

## Project-specific choices
| Concern | Choice |
|---|---|
| Database | PostgreSQL on Supabase, Prisma ORM, pgvector later (NOVA memory) |
| Auth | Supabase Auth; NestJS verifies the Supabase JWT |
| File storage | Supabase Storage |
| Queue | Redis (managed) + BullMQ |
| Billing | Razorpay |
| Monitoring | Sentry (errors) + PostHog (analytics, feature flags from Phase 3) |
| Hosting | Vercel (web), Render or Railway (API, worker) |
| Error body | `{ code, message, details?, requestId }` |
| Tenant / roles | Workspace · Admin, Editor, Approver (+ Viewer in Phase 3) |

## Checks before handover (exact commands for this project)
- Frontend: `npm run build` (runs `tsc -b` in `apps/web`), `npm run lint`; `npx vitest run`
  once Vitest is installed. Per workspace: `npm run build -w apps/web` etc. Also `npm run build -w apps/api`, `-w apps/worker`, `-w packages/shared-types` (type check).
- Backend (from P1-06): `npm run build -w apps/api`, `npm run lint -w apps/api`, `npm run test -w apps/api`.
- End-to-end (from Phase 2): `npx playwright test` against the locally running app.
