# Review – Phase 1 – P1-04 Mock API with MSW – 22-Dec-2026

Reviewed: uncommitted working tree on top of `7519511` – `apps/web/src/main.tsx`, `apps/web/vite.config.ts`,
`apps/web/eslint.config.js`, `apps/web/package.json`, `package-lock.json`, `README.md`, the new `apps/web/src/mocks/**`,
`apps/web/.env.example`, `packages/shared-types/src/{api-types,content-types,index}.ts` (the generated
`apps/web/public/mockServiceWorker.js` was not reviewed) – against `plan.md` "P1-04 – Mock API with MSW (approved
22-Dec-2026)", the Q-17 decision, Decisions Log D25–D30, Backend Architecture §6.2, `plan-verification.md` §2.4 and the
handover `handovers/2026-12-22-P1-04-developer.md`.

## Verdict
Superseded by the re-review below. First review: Changes requested – all six criteria are met and nothing that works today is broken, but when mocks are on and the
mock worker can't start the app stays blank, unmocked API calls slip through to the real backend without warning,
and the approvals endpoint isn't approved yet.

## Findings
| # | Severity | Where | What's wrong | Why it matters | Suggested fix | Status |
|---|---|---|---|---|---|---|
| 1 | Should fix | `apps/web/src/main.tsx:11`, `apps/web/src/mocks/enableMocking.ts:8-10` | The render runs only in `.then()` and nothing catches a failure. If `import('./browser')` or `worker.start()` rejects, `createRoot().render` never runs: the page stays blank and the only sign is an unhandled promise rejection in the console. MSW throws "Failed to locate the Service Worker registration" when the worker script can't be registered (`node_modules/msw/src/browser/sources/service-worker-source.ts:233-253`). This happens, for example, when `apps/web/public/mockServiceWorker.js` is missing. It is untracked today, so a clone made from a commit that leaves it out has no worker script. It also happens when the app runs behind a proxy or on another base path. With mocks off or in production nothing changes (the production bundle compiles `enableMocking` to `return!1`). | Only developers who turn mocks on see this. They get a blank app with no visible hint, and it is the first thing they try in Phase 2 page work | In `enableMocking`, wrap the import and `worker.start` in `try/catch`. Log one clear `console.error` ("The mock API could not start, so the app runs without it: …") and return `false`, so the app renders as it does with mocks off and without the label. Add a unit test that makes the start reject (mock `./browser`) and expects `false`. Make sure `apps/web/public/mockServiceWorker.js` is in the founder's `git add` list | Fixed (re-review) |
| 2 | Should fix | `apps/web/src/mocks/enableMocking.ts:9-10` | `onUnhandledFrame: 'bypass'` sends every request without a handler straight to the network with no message. The comment says this is needed for "Vite's own files, fonts", but MSW v3 already skips those for the built-in strategies (`node_modules/msw/src/core/experimental/on-unhandled-frame.ts:96-101`, `isCommonAssetRequest`: `@vite`, `node_modules`, scripts, styles, fonts, images). So the setting only affects API calls. A page that calls an endpoint the mocks don't cover yet (the write endpoints, `/me`) reaches whatever `VITE_API_BASE_URL` points to, and nothing says so | With mocks on, the screen shows "Sample data", but a call without a handler can read or change data on a real, possibly shared backend. Or it fails, and nobody can see that a handler is missing. The tests already use `'error'` for this reason (`setupTests.ts:4-5`) | Use `'warn'` (MSW's default; assets are still skipped), or a callback that calls `defaults.error()` for `/api/v1/` URLs and lets everything else through. Rewrite the comment to say why | Fixed (re-review) |
| 3 | Should fix | `apps/web/src/mocks/handlers.ts:58-59` | `GET /api/v1/approval/requests?status=Pending` comes from the `plan-verification.md` §2.4 proposal (P2-06 row). That proposal is not approved, and D30 says the MVP endpoints follow §6.2, which has no approvals list. The handover lists this as open, and it is not in `decisions.md` | The mock fixes a contract that the API (P1-06 onwards) and the P2-06 page will both code against. If the founder later picks another path, the handler, its tests and the page change together | No code change needed if the founder approves it. Founder decision: approve the P2-06 row of §2.4 (`GET /api/v1/approval/requests?status=Pending` and `GET /api/v1/approval/requests/:requestId`) and record it in `decisions.md`. Recommendation: approve as proposed. The path keeps §6.2's module prefix and its `requestId` naming. It is GET-only, so it doesn't clash with `POST /approval/:draftId/submit` or `POST /approval/:requestId/approve|reject`. Leave §6.2's action routes as they are | Fixed (re-review) |
| 4 | Nice to have | `apps/web/src/main.tsx:8,16` | The tester's finding (a). `SampleDataBadge` is imported statically, so the production bundle contains the component, about 300 bytes including the tooltip text. I confirmed this in `dist/assets/index-*.js`. It never renders there because `enableMocking` is `return!1`. It isn't MSW code or sample data, so criterion 1 is still met | Only a small trace in production. Someone grepping the bundle for "sample data" will find it | Load it inside the mocks branch so the production build drops it completely. For example, `enableMocking` does `const { default: SampleDataBadge } = await import('./SampleDataBadge')` inside the `DEV && VITE_USE_MOCKS` check and returns the component (or `null`), and `main.tsx` renders it when it is not `null` | Fixed (re-review) |
| 5 | Nice to have | `apps/web/src/mocks/SampleDataBadge.tsx:9,22` | The tester's finding (b). `pointerEvents: 'none'` stops the mouse hover, so the `title` tooltip never appears. Screen readers still get it as the description, which is how the coordinator heard it. Keep `pointer-events: none`, because it stops the label from blocking clicks in the corner | The tooltip is half dead. Mouse users never see the explanation, and the code looks like it does something it doesn't | Drop `title`. If you want screen readers to keep the longer explanation, add it as visually hidden text inside the label (for example "Sample data" plus a hidden ", made-up, not real data"), so the visible text stays part of the accessible name | Fixed (re-review) |
| 6 | Nice to have | `apps/web/src/mocks/handlers.ts:29-31`, `apps/web/src/mocks/simulation.ts:20-22` | `pickRecord` treats every id that starts with `simulate-` as a simulation id. A mistyped id such as `/content/drafts/simulate-eror` matches no simulation, yet it returns the first sample draft with 200 instead of a 404 | A typo in a manual test looks like it works, which hides the mistake | Return the first record only when `readSimulation(url, id)` is not `null`; otherwise look the id up as usual, so an unknown id gets the normal 404. Or make `isSimulationId` accept only the three known ids | Fixed (re-review) |

## Acceptance criteria
| Criterion | Met? | Evidence |
|---|---|---|
| 1. MSW only in dev with `VITE_USE_MOCKS=true`; production never includes it | Yes | `enableMocking.ts:7` checks `import.meta.env.DEV` and the flag together and imports `./browser` dynamically. `npm run build -- --mode production`: the bundle has `async function Dd(){return!1}` and no `msw`, `setupWorker`, `mockServiceWorker`, `simulate-` or sample-data strings. There is no `mockServiceWorker.js` in `dist/`, while `public/mockServiceWorker.js` is still there. A `--mode development` build with `VITE_USE_MOCKS=true` also left the mocks out (same bundle hash). Only the label component is in the bundle (finding 4) |
| 2. List and detail handlers (drafts, approvals, publish job), neutral data, Q-17 shapes, standard errors | Yes, with one open decision | `handlers.ts` has `GET /content/drafts`, `GET /content/drafts/:id` and `GET /publishing/jobs/:publishJobId`, which match §6.2. `GET /approval/requests` is from the §2.4 proposal (finding 3). Responses are `{ data }` and `{ data, page: { page, pageSize, total } }`. Errors are `{ code, message, details?, requestId: "req-<uuid>" }` (`responses.ts:4-12`). Sample data is "Sample Workspace", "Sample Editor/Approver" and "Sample post N", covering all 8 D27 statuses and the Workspace naming (D25). `packages/shared-types` exports only `export type` |
| 3. Mocks on, no backend: every page loads without console errors | Yes | Coordinator's browser check in the handover: all six pages and the redirect pass, and the console shows only MSW request logs. Evidence: `docs/delivery/evidence/P1-04-sample-data-badge.jpg`. No page calls the API yet, so this criterion will matter more in Phase 2 |
| 4. Same handlers reused in Vitest | Yes | `setupTests.ts` uses `setupServer(...handlers)` with `onUnhandledFrame: 'error'` and is wired through `vite.config.ts` `test.setupFiles`. `npm run test`: 8 files, 65 tests pass. The 32 tests from earlier tasks pass unchanged |
| 5. Visible "Sample data" label when mocks are on | Yes | `main.tsx:16` renders it only when `enableMocking()` returns true. The screenshot shows it at the bottom right without covering the nav. `role="status"`, and the text contrast on the lilac background is well above 4.5:1 in both themes |
| 6. Delay, timeout and 500 can be simulated | Yes | `simulation.ts` handles `?simulate=delay|timeout|error` and the `simulate-*` ids. `simulation.test.ts` shows the request reaching the P1-03 error mapping as `TIMEOUT` and `INTERNAL_ERROR` with a request id. Only the MSW handlers read `simulate`, so it can't reach real requests. A timeout that never answers is fine: the Axios 30-second timeout ends it in dev, the tests shorten it to 150 ms, and RTK Query's abort signal still cancels it |

## Checked
- **Existing code:** the changes to existing files are additive. `main.tsx` keeps the same tree and only waits one
  microtask when mocks are off. The `vite.config.ts` plugin is `apply: 'build'` and removes only
  `<outDir>/mockServiceWorker.js` with `force: true`; I checked that `public/` is untouched. The ESLint ignore covers
  only the generated worker file. Root `package.json` has no diff. `package-lock.json` only adds packages (msw and its
  dependencies, nothing removed). `features/`, `app/`, the router and the styles are untouched.
- **Commands (run by me):** `npm run lint` clean, `npm run typecheck` clean, `npm run test` 65/65,
  `npm run build:all` ok, `npm run build -- --mode production` ok. I also ran one `--mode development` build with
  `VITE_USE_MOCKS=true` to see whether mock code could leak (it doesn't), and then rebuilt production, so `dist/` is
  back to the production output (`index-BZGf_Hz9.js`). I deleted no files and left no throwaway files.
- **Security:** no secrets. `.env.example` has only `VITE_USE_MOCKS=false`, and `.gitignore` keeps `.env*` out except
  the example. Nothing mock-related is reachable in production (criterion 1), apart from the inert label component.
  Error messages don't expose internals.
- **Accessibility:** the label has a status role, readable text and contrast, and doesn't trap clicks or focus.
  Tooltip: finding 5.
- **Style:** names and comments are humanized. There are no task ids, dates or debug logs in the code. Test names are
  sentences. The inline styles follow the current `AppShell` convention until P1-02.
- **Line endings:** the index stores LF. With `core.autocrlf=true` the commit shows only real changes and the new
  files are LF, so this causes no diff noise.
- **Note for the founder:** add `apps/web/public/mockServiceWorker.js` and `apps/web/.env.example` to the commit.
  Never add `.env.local`.

## Re-review – 22-Dec-2026

Re-checked the developer's "Fixes after review" against the six findings. The founder's decisions "Approval read
endpoints" and "P1-04 review fixes" are in `decisions.md`.

### Verdict
Ready to close. All six findings are fixed, no new problems, and nothing else changed.

| # | Finding | Fix verified |
|---|---|---|
| 1 | Blank app when the worker fails | `enableMocking.ts` wraps the worker import, `worker.start` and the label import in `try/catch`, logs one `console.error` that says how to fix it, and returns `null`. The app then renders as it does with mocks off, without the label. `main.tsx` can no longer get a rejected promise. `enableMocking.test.ts` covers the rejected start (returns `null`, one error with the fix command) |
| 2 | Unmocked API calls bypass silently | `onUnhandledFrame` is now a callback that calls `defaults.warn()` only for `/api/v1/` paths. Other requests pass quietly, which is right because a callback replaces MSW's own asset check. It reads `request` defensively, so WebSocket frames don't throw. The comment is now accurate. The test checks that `/api/v1/me` warns and `/src/main.tsx` doesn't. Tests still use `'error'` |
| 3 | `/approval/requests` not approved | Approved by the founder (§2.4 P2-06 row). The detail handler `GET /approval/requests/:requestId` was added with the same `{ data }`, 404 and simulation behaviour, and has tests in `mockApi.test.ts`. The list path stays as before |
| 4 | Label in the production bundle | The label is now loaded with a dynamic import inside the `DEV && VITE_USE_MOCKS` branch, and `main.tsx` no longer imports it. I ran `npm run build -- --mode production`: the bundle is one JS chunk (`index-DseFnyLd.js`), and a grep of `dist/` for `msw`, `setupWorker`, `mockServiceWorker` and "sample data" finds nothing |
| 5 | Dead tooltip | `title` removed. `role="status"`, the visible text and `pointer-events: none` are kept |
| 6 | Mistyped `simulate-` id | `isSimulationId` now accepts only the three known ids, through `readSimulation`. `simulation.test.ts` checks that `simulate-eror` gives a 404 |

**Return type change:** `enableMocking()` now returns `Promise<ComponentType | null>` instead of `Promise<boolean>`.
Its only callers are `main.tsx` and the tests. The two existing tests in `SampleDataBadge.test.tsx` changed from
`toBe(false)` to `toBeNull()`. They still check the same behaviour (mocks don't start with the switch off or
missing), so this follows from the fix and makes neither test weaker.

**Nothing else changed:** the tracked diff matches the first review, apart from `main.tsx` (the static label import
is removed and the render uses the returned component) and the two `decisions.md` rows. The new file is
`apps/web/src/mocks/enableMocking.test.ts`. All files under `mocks/` and `main.tsx` use LF, like the rest of the index.

**Commands (run by me):** `npm run lint` clean, `npm run typecheck` exit 0, `npm run test` 9 files and 71/71 pass,
`npm run build -- --mode production` ok. The build rewrote `dist/`, which is expected. I deleted no files and left no
throwaway files.

The coordinator's browser re-test is in the handover: the label shows with no tooltip, the approval detail returns 200,
`simulate-eror` gives a 404, an unmocked `/api/v1` call gives a warning, and the service worker was unregistered
afterwards.

**Open findings:** none.
