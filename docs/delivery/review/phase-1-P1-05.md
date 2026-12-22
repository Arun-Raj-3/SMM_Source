# Review – Phase 1 – P1-05 CI pipeline – 22-Dec-2026

Reviewed: `git diff d12bddf c74218f` (`.github/workflows/ci.yml`, root and workspace `package.json` files, `README.md`,
`CLAUDE.md`, delivery docs) plus the docs-only working-tree changes, against `plan.md` "P1-05 – CI pipeline (approved
22-Dec-2026)", `plan-verification.md` §2.3 (P1-05 proposal) and the checklist line for P1-05.

## Verdict
Superseded by the re-review below. First review: Changes requested – nothing that worked is broken and the first GitHub run is green, but CI lints only the web app,
while criterion 1 asks for lint on all four packages. Either the founder narrows the criterion or lint is added.

## Findings
| # | Severity | Where | What's wrong | Why it matters | Suggested fix | Status |
|---|---|---|---|---|---|---|
| 1 | Should fix | `package.json:13` (used by `.github/workflows/ci.yml:34-35`) | Root `lint` is `npm run lint -w apps/web --`, so CI runs ESLint on `apps/web` only. `apps/api`, `apps/worker` and `packages/shared-types` have no ESLint config and no `lint` script. Criterion 1 says "lint, type check, tests and build for all four packages". The approved proposal (`plan-verification.md:162`, "for every workspace") and the checklist (`SMM_Autonomous_Development_Checklist.md:108`, "web, api, worker") say the same. The handover lists it under "Left / known issues", but the coordinator's test table marks criterion 1 as Pass without mentioning it. Tests in api/worker are already deferred to P1-06 by the Q-08 decision. Lint has no such decision | The criterion isn't met as approved, and nobody has confirmed the narrower scope. Lint problems in the api/worker code (e.g. floating promises once NestJS and BullMQ arrive) won't be caught until someone adds lint there | **Option A (recommended):** the founder confirms that lint for api, worker and shared-types arrives with P1-06 (NestJS brings its own ESLint setup), records it in `decisions.md`, and criterion 1 in `plan.md` is reworded ("lint (web; api/worker from P1-06)"). No code change. **Option B:** one `eslint.config.js` per package (as planned in `plan-verification.md:321`), a `lint` script in each, and a new root `lint:all` (`npm run lint --workspaces --if-present`) used by CI. Keep root `lint` as it is: it forwards flags such as `npm run lint -- --fix` to the web app. The packages must declare `eslint`/`typescript-eslint` themselves rather than rely on hoisting, so the founder runs `npm install` to update the lockfile | Fixed (re-review) |
| 2 | Nice to have | `.github/workflows/ci.yml:12-14` | `cancel-in-progress: true` with group `ci-${{ github.ref }}` also applies to pushes to `main`. When two pushes land on `main` close together, the run for the first commit is cancelled and that commit never gets a green or red result | If the later commit fails, you can't tell from the Actions page whether the earlier one was fine. Bisecting a broken `main` gets harder. For a solo founder who pushes rarely, the risk is low | `cancel-in-progress: ${{ github.event_name == 'pull_request' }}` cancels superseded pull-request runs only, and every commit on `main` gets its own result. Update the comment on line 11 to match | Fixed (re-review) |
| 3 | Nice to have | `package.json:12` and `package.json:14` | `build:all` and `typecheck` use `--if-present`, but all four packages have both scripts. If a package loses its script, or a new workspace is added without one, npm skips it without a message and CI stays green. I checked this in a throwaway workspace: a missing script is skipped silently, and a failing script still fails the whole command (exit 2) | A package could quietly drop out of the type check or build, and that would undo criterion 1 without anyone noticing | Remove `--if-present` from `typecheck` and `build:all`, so a missing script fails with "Missing script". Keep it on `test`, because api, worker and shared-types have no tests until P1-06 | Fixed (re-review) |

## Acceptance criteria
| Criterion | Met? | Evidence |
|---|---|---|
| 1. `ci.yml` on every push to `main` and every pull request: `npm ci`, then lint, type check, tests, build for all four packages | Partly (see #1) | Triggers `ci.yml:3-6`; `npm ci` `:31-32`; type check runs api, web, worker, shared-types (reviewer re-ran `npm run typecheck`, all four ran, exit 0); build covers all four (`npm run build:all`, all four ran, exit 0); tests run where they exist (web, 32/32 – api/worker tests deferred to P1-06 by Q-08); **lint covers web only** |
| 2. Any failing step fails the run | Yes | Separate steps with no `continue-on-error`. `npm run <x> --workspaces` exits non-zero when any workspace fails (verified in a throwaway workspace: exit 2) |
| 3. Node 24 in CI; root `test` and `typecheck` scripts | Yes | `ci.yml:25-29` `node-version: 24` (latest 24.x; laptop 24.13.1). `package.json:14-15`; both re-run by the reviewer |
| 4. No Docker images | Yes | No `container:`, `services:` or Docker steps in `ci.yml` |
| 5. README "Checks" section | Yes | `README.md:85-95`. The commands are accurate; I ran each one |
| 6. Green run on GitHub | Yes | Run #1 (id 51039685922) for `c74218f`: Success, 1m 33s, job "Lint, type check, test and build" – `docs/delivery/evidence/P1-05-first-ci-run-green.jpg` |

## Nothing that worked is broken
- Root `dev`, `build`, `lint` and `preview` are unchanged (byte-identical lines in the diff). `npm run build -- --mode production` still
  reaches Vite (re-run: exit 0, built in ~160 ms). `npm run lint`: exit 0, no findings.
- Each workspace has only a new `typecheck` line. `build` scripts are unchanged. Web `typecheck` is `tsc -b`, and both
  tsconfigs have `noEmit`, so it writes only the existing `.tsbuildinfo` cache under `node_modules/.tmp`. api/worker/shared-types use
  `--noEmit`.
- `CLAUDE.md:38` and `README.md:85-95` match the real scripts.
- Line endings: every touched file is LF in the index and in the working tree, the same as before. No lines were reformatted.

## Checked
Correctness · BRD fit · security · error handling · tests · humanized style.
- Triggers: pushes to branches other than `main` only run once a pull request is opened. That is what the approved criterion says, and
  it's fine for a solo founder. Pull requests from forks get a read-only token and no secrets, and `pull_request_target`
  isn't used.
- Security: `permissions: contents: read` at the top level (least privilege). There are no secrets, and only official `actions/*` actions are used.
  `actions/checkout@v6` and `actions/setup-node@v6` are real, current majors. Run #1 resolved them without errors.
- `npm ci` against the committed `package-lock.json` (the Linux rolldown/lightningcss bindings are present, and the green run confirms it).
  `cache: npm` caches the npm download cache, keyed on the lockfile. 15-minute timeout.
- Style: humanized step names and one "why" comment (`ci.yml:11`). No task ids in the workflow or the scripts.
- Not applicable to this task: browser check, end-to-end tests, authorisation, accessibility (no UI or endpoint changes).
- Reviewer's throwaway files: one temporary npm workspace in the session scratchpad, used to check failure and
  `--if-present` behaviour. I removed it. Build output from `npm run build`/`build:all` is in the git-ignored `dist/` folders.

## Re-review – 22-Dec-2026
Reviewed: `git show 6fbe586` (follow-up on top of `c74218f`). Outside `docs/` it changes only `.github/workflows/ci.yml` (4 lines) and `package.json` (2 lines).

**Verdict: Ready to close** – all three findings are addressed, nothing else in the code changed, and nothing that worked is broken.

| # | Finding | Result | Evidence |
|---|---|---|---|
| 1 | Lint covers web only | Fixed (founder decision, option A) | `decisions.md` "P1-05 review fixes" ("as you recommend"). `plan.md` criterion 1 is reworded to "lint (web app)" with a note. The P1-06 board row now includes lint for api/worker/shared-types plus running it in CI. The coordinator's test table row 1 is corrected to "Partial". No code change, as option A intended |
| 2 | Cancel-in-progress on `main` | Fixed | `ci.yml:15` `cancel-in-progress: ${{ github.event_name == 'pull_request' }}` is false for pushes, so runs on `main` always finish. The comment on `ci.yml:11-12` matches |
| 3 | `--if-present` hides a missing script | Fixed | `package.json:12` `build:all` and `:14` `typecheck` no longer use it, and `test` keeps it (only web has tests). All four packages have both scripts, so nothing fails today |

Re-run by the reviewer: `npm run typecheck` (4 packages), `npm run build:all` (4 packages), `npm run lint` all exit 0, and `npm run test` passes 32/32.
Root `dev`, `build`, `lint` and `preview` are unchanged. Both changed files are still LF.
Open item for closing, not a finding: the coordinator is still checking the GitHub run for `6fbe586`.
No new findings.
