# SMM – Social Media Marketing Platform

Revenue-first social media marketing SaaS: teams create, approve, schedule and publish posts, then see which posts
led to leads and revenue. Built by a solo founder with AI assistants.

## Where the plan lives (read before any work)
1. `Plan/02_Execution/SMM_Decisions_Log.md` – locked decisions (stack, naming, scope). **Wins over every other file.**
2. `Plan/02_Execution/SMM_Implementation_Phases.md` – phases 0–6, deliverables and exit gates.
3. `Plan/02_Execution/SMM_Autonomous_Development_Checklist.md` – task-by-task to-do list (P0-01 … P5-10) and progress log.
4. `Plan/03_Backlogs/` and `Plan/04_Architecture/` – detailed acceptance criteria and architecture (reference only).
5. `docs/delivery/` – the brd-to-app delivery board, stack, decisions, handovers and session notes.

## Working with the brd-to-app skill and agents
- Start with: *"Use the brd-to-app skill, Mode A, using the existing plan. Continue from the board."*
- This project **starts from an existing plan** – don't analyse a BRD or write a new plan.
- Stack references: see `docs/delivery/stack.md` (frontend `frontend-react-shadcn-redux.md`, backend
  `backend-nestjs-prisma.md`). The Decisions Log wins where it is more specific.
- Each checklist task (or an approved small group) goes through Build → Test → Review → Close. When closed, tick it
  in both `docs/delivery/board.md` and the checklist, and add a progress-log line.

## Stack (Decisions Log §3)
- Web: React 19 + TypeScript + Vite, Tailwind CSS + shadcn/ui, Redux Toolkit + RTK Query (Axios base query), React Router
- API: Node.js + NestJS · Worker: separate app with Redis + BullMQ
- Data: PostgreSQL on Supabase + Prisma (+ pgvector later) · Auth: Supabase Auth (no custom password code)
- Storage: Supabase Storage · Billing: Razorpay · Monitoring: Sentry + PostHog
- Not used: MUI, Zustand, React Query (TanStack), MongoDB, Elasticsearch, .NET

## Conventions (Decisions Log §4)
- Tenant = **Workspace**. Roles: `Admin`, `Editor`, `Approver` (`Viewer` from Phase 3).
- Content status: `Draft → InApproval → Approved/Rejected → Scheduled → Publishing → Published/Failed`.
- API prefix `/api/v1`; health `/healthz`, readiness `/readyz`.
- Error body: `{ code, message, details?, requestId }` (`packages/shared-types/src/api-types.ts`; `apps/web/src/shared/types/api-types.ts` re-exports it).
- Task ids `P<phase>-<nn>`; old `SMM-xxx` / `Fxx` ids are references only.
- No device fingerprinting, no scraping; social/CRM tokens encrypted at rest and never sent to the client.

## Current code
- npm workspaces monorepo (P1-01): `apps/web` (Vite app: `src/app`, `src/features/*`, `src/shared/*`) – placeholder pages only; `apps/api` and `apps/worker` are build-only placeholders (NestJS in P1-06, BullMQ in P2-08); `packages/shared-types` holds the shared API types.
- Commands (run at the repo root, they delegate to `apps/web`): `npm run dev`, `npm run build`, `npm run lint`. Also `npm run typecheck`, `npm run test`, and `npm run build:all` (builds all four packages, used by CI). Per workspace: `npm run build -w apps/api`, `-w apps/worker`, `-w packages/shared-types`.

## Rules (the founder's guardrails)
- Stop for approval before each step; record approvals in `docs/delivery/decisions.md`.
- **The founder commits.** Give `git add …` / `git commit -m "<TaskID>: …"` commands; never commit or push.
- **No installs** (`npm install`, `npx shadcn add`, …) and **no database changes** (`prisma migrate`, `db push`) –
  list the commands for the founder to run.
- Ask before deleting files. Never commit `.env*` or `.claude/settings*.json`.
- Don't change existing code unless the task needs it; never break what works.
