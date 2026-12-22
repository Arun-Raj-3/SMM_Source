# Review – Phase 1 – P1-01 Monorepo – 22-Dec-2026

Reviewed: the uncommitted changes on top of `980ea42` (26 staged renames, the modified files and the new untracked
`apps/web/package.json`, `apps/api/*`, `apps/worker/*`, `packages/shared-types/*`) against `plan.md` "P1-01 – Monorepo
(approved 22-Dec-2026)" and Decisions Log D24 and D29.

## Verdict
Superseded by the re-review below. First review: Changes requested – the move is clean and all seven criteria are met, but the shared types package can't be imported
yet by the api and worker it exists for, and the root scripts no longer pass extra flags on to Vite or ESLint.

## Findings
| # | Severity | Where | What's wrong | Why it matters | Suggested fix | Status |
|---|---|---|---|---|---|---|
| 1 | Should fix | `packages/shared-types/src/index.ts:2` (with `apps/api/tsconfig.json:4-5`, `apps/worker/tsconfig.json:4-5`) | `from './api-types'` has no file extension. The web app resolves it (`moduleResolution: bundler`), but api and worker use `NodeNext`. A scratch package using `apps/api/tsconfig.json` and the real package fails with `TS2835: Relative import paths need explicit file extensions ... Did you mean './api-types.js'?` | `@smm/shared-types` exists to be shared by web, api and worker (D24). Right now the first `import type { ApiErrorResponse } from '@smm/shared-types'` in api or worker breaks their build, and P1-06 starts there | Write `from './api-types.js'`. Bundler resolution in `apps/web` accepts this too. Re-run `npm run build` and `npm run build -w packages/shared-types` | Fixed (re-review) |
| 2 | Should fix | `package.json:10-13` | Root scripts don't forward extra arguments. `npm run lint -- --max-warnings 0 --format json` expands to `npm run lint -w apps/web --max-warnings 0 --format json`. npm reads the flags as its own config (`npm warn Unknown cli config "--max-warnings"`) and ESLint runs without them. The same applies to `npm run dev -- --port 5173` / `--host` (the coordinator saw this) and to `build` / `preview`. Before the move, the root scripts passed these flags straight to Vite and ESLint | Something that worked before is now broken, and it fails without an error. A CI step in P1-05 like `npm run lint -- --max-warnings 0` would pass even with warnings. Playwright's `webServer` command (phase 2) usually passes `--port` | End each delegating script with `--`, e.g. `"dev": "npm run dev -w apps/web --"`, so `npm run dev -- --port 5173` becomes `npm run dev -w apps/web -- --port 5173`. Check once with `npm run lint -- --format json` (it should print JSON) | Fixed (re-review) |
| 3 | Should fix | `apps/api/src/index.ts:1`, `apps/worker/src/index.ts:1` | Code comments name plan ids: "arrives in P1-06", "arrives in P2-08" | Guardrails §6 and `humanized-style.md`: no plan ids or phase numbers in code comments. Those belong in `docs/delivery/` | e.g. `// Placeholder so the package builds; the NestJS app replaces it.` (and "the BullMQ worker" for the worker) | Fixed (re-review) |
| 4 | Nice to have | `apps/web/src/shared/types/api-types.ts:1` | "The types now live in @smm/shared-types" tells the move's history ("now") rather than why the file exists | The comment stays true after the commit, but it reads like a change log | `// Kept so imports from this path keep working; the types are defined in @smm/shared-types.` | Fixed (re-review) |
| 5 | Nice to have | `packages/shared-types/package.json:6-9` | `types` and `exports` point at `./src/index.ts`, and there is no build output. That is fine while the package has only types, which are removed at compile time. A runtime value (a TS `enum` or a constant, which `backend-nestjs-prisma.md` expects here) would fail: Node won't load `.ts` from `node_modules`, and `apps/web/tsconfig.app.json` has `erasableSyntaxOnly: true`, which rejects `enum` | P1-06 / P2 may want shared enums (content status, roles) | Nothing to change now. Record in the P1-06 plan: use string-literal unions and `as const` objects, or add a real build (`dist` + `exports` conditions) before the first runtime export | Deferred to P1-06 (founder) |
| 6 | Nice to have | `README.md:80-81,84` | The README names internal task ids ("arrives in P1-06", "P2-08", "The full README rewrite is P1-12") | They go out of date as soon as those tasks are done, and they mean nothing to a reader on GitHub | Say "NestJS API (coming)" / "BullMQ worker (coming)" and drop the P1-12 sentence. The task list can track the rewrite | Fixed (re-review) |

Checked and fine (no finding):
- The 26 staged renames are all `(100%)` with 0 insertions and 0 deletions.
- `git ls-files --eol` shows the moved files `i/lf w/crlf`, as before. `README.md` stays CRLF.
- Only `apps/web/src/shared/types/api-types.ts` changed content. Nothing imports it.
- `package-lock.json`: +48 lines, nothing removed. It only adds the four workspace entries (`apps/api`, `apps/web`,
  `apps/worker`, `packages/shared-types`) and their `node_modules/@smm/*` links. No new third-party packages.
- All five `package.json` files are `private: true`, and the names are `@smm/web|api|worker|shared-types`.
- api and worker tsconfigs are `strict` with `outDir: dist`.
- The web `tsBuildInfoFile` paths resolve inside `apps/web/node_modules/.tmp`.
- `apps/web` uses the package source in both dev and build. The import is type-only, so Vite drops it and `tsc -b`
  checks it.
- The `.gitignore` rule `dist` (line 11) covers `apps/*/dist`, `packages/*/dist` and `apps/web/node_modules`
  (confirmed with `git check-ignore -v`).
- No secrets in the new files.
- ESLint runs only in `apps/web`. This is documented, and Node linting comes in P1-06.
- The commands in README, CLAUDE.md and stack.md work as written (the flag case is finding 2).
- Setting the Vercel root to `apps/web` is not made harder.

## Acceptance criteria
| Criterion | Met? | Evidence |
|---|---|---|
| 1. Root is an npm workspace root with the four workspaces | Yes | `package.json:5-8` (`apps/*`, `packages/*`). `npm ls --workspaces --depth=0` lists `@smm/api`, `@smm/shared-types`, `@smm/web`, `@smm/worker`, each linked to its folder |
| 2. App moved unchanged; contents and line endings kept | Yes | `git diff --cached -M --summary`: 26 renames, all 100%, 0 +/-. `git ls-files --eol` unchanged (`i/lf w/crlf`) |
| 3. Root `dev`, `build`, `lint` run the web app | Yes, with finding 2 | Reviewer ran `npm run build` (tsc -b + vite build, 33 modules) and `npm run lint` (exit 0). The tester showed `npm run dev` starting Vite on 5173. Extra flags are not forwarded (finding 2) |
| 4. Six routes render as before | Yes | Coordinator browser check in the handover: all six routes, the unknown route redirects to `/`, keyboard and 400 px pass, no console errors, 24 requests all 200. Evidence: `docs/delivery/evidence/P1-01-home-after-monorepo.jpg`. No GIF: the founder accepted the screenshot plus the results table instead (`decisions.md`, 22-Dec-2026). The 400 px title overlap was already there before this change (it comes from the template CSS) and goes to P1-02 |
| 5. `apps/api` and `apps/worker` build | Yes | Reviewer ran `npm run build -w apps/api` and `-w apps/worker`: clean, and they emit `dist/index.js` |
| 6. `packages/shared-types` exports `ApiErrorResponse`; web imports it; old path re-exports | Yes for web | `packages/shared-types/src/index.ts:2`, `apps/web/src/shared/types/api-types.ts:2`. The web `tsc -b` passes. Same shape as before (`requestId?` optional, as in `980ea42`). Api and worker can't import it yet (finding 1) |
| 7. README "Project layout" note | Yes | `README.md:76-84`, CRLF kept (finding 6 is wording only) |
| Side tasks: CLAUDE.md and stack.md paths updated; Decisions Log mentions listed for the founder | Yes | CLAUDE.md lines 32 and 37-38, stack.md lines 7 and 28-29. D10, D13, D29 and the checklist paths are listed in the handover "Left / known issues" |

End-to-end tests: not required in phase 1 (no test runner yet). The handover records 0 unit, 0 integration and
0 end-to-end tests, and the command checks serve as the evidence.

## Checked
Correctness · BRD fit · security (no secrets, gitignore for new build output) · error handling (n/a, no runtime
code) · accessibility (browser check) · performance (n/a) · tests (none yet; command checks) · humanized style ·
line endings · lockfile

## Re-review – 22-Dec-2026
Checked against the developer's "Fixes after review (22-Dec-2026)" section in the handover. The founder approved
fixing findings 1-4 and 6 and kept finding 5 as a note for P1-06.

### Verdict
Waiting for approval. Every approved finding is fixed, nothing else changed, and the checks pass.

| # | Result | Evidence |
|---|---|---|
| 1 | Fixed | `packages/shared-types/src/index.ts:2` now imports `'./api-types.js'`. Reviewer test: a throwaway consumer in the scratchpad, junction-linked to the real package, was type-checked with `apps/api/tsconfig.json` and again with `apps/worker/tsconfig.json`. Both exit 0 (before the fix: TS2835). The consumer was deleted afterwards |
| 2 | Fixed | `package.json:10-13` scripts end with ` --`. `npm run lint -- --max-warnings 0` now runs `eslint . --max-warnings 0` (exit 0, no npm warning). `npm run build` without extra arguments still passes |
| 3 | Fixed | `apps/api/src/index.ts:1` and `apps/worker/src/index.ts:1` no longer name plan ids. `grep` finds no `P<n>-<nn>` in `apps/*/src`, `packages/shared-types/src` or `README.md` |
| 4 | Fixed | `apps/web/src/shared/types/api-types.ts:1` now explains why the file is kept |
| 5 | Deferred | A note for P1-06, as the founder decided |
| 6 | Fixed | The `README.md` "Project layout" section has no task ids, and the README-rewrite sentence is gone |

Nothing else changed:
- The 26 staged renames are still 100% with 0 +/-.
- The `package-lock.json`, `CLAUDE.md` and `stack.md` diffs are the same as in the first review.
- No new files appeared in `apps/api`, `apps/worker` or `packages/shared-types`.
- Root `npm run build` passes, and so do `npm run build -w apps/api`, `-w apps/worker` and `-w packages/shared-types`.

New observation:

| # | Severity | Where | What's wrong | Why it matters | Suggested fix | Status |
|---|---|---|---|---|---|---|
| 7 | Nice to have | `README.md` (whole file); line 1 of `apps/api/src/index.ts`, `apps/worker/src/index.ts`, `apps/web/src/shared/types/api-types.ts` | In the working tree, `README.md` is now LF throughout (it was CRLF), and the three code files mix line endings: the edited line 1 is CRLF, the rest LF. The handover says "CRLF kept", which is not accurate | No effect on the commit: `core.autocrlf=true` and an LF index normalise on `git add`, and `git diff --stat README.md` shows only +9 lines. It's only a tidiness point for the working copy | Optional: give each file one line-ending style, or leave it to git's normalisation | Open (doesn't block) |
