# Review – Phase 1 – P1-03 Redux store and RTK Query – 22-Dec-2026

Reviewed: the uncommitted changes on top of `f1c63ff` (`apps/web/src/main.tsx`, `apps/web/vite.config.ts`,
`apps/web/package.json`, `package-lock.json` and the new untracked files under `apps/web/src/app` and
`apps/web/src/shared/api`) against `plan.md` "P1-03 – Redux store and RTK Query (approved 22-Dec-2026)" and
Decisions Log D12, D13 and D29.

## Verdict
Superseded by the re-review below. First review: Changes requested – all five criteria are met and nothing that worked is broken, but the base query doesn't pass
RTK Query's abort signal to Axios, and a slow server is reported as "Cannot reach the server".

## Findings
| # | Severity | Where | What's wrong | Why it matters | Suggested fix | Status |
|---|---|---|---|---|---|---|
| 1 | Should fix | `apps/web/src/shared/api/axiosBaseQuery.ts:18-20` | The base query takes only `args` and calls `apiClient.request(args)`. It ignores the second argument (`BaseQueryApi`), so `api.signal` never reaches Axios. RTK Query aborts a request when `promise.abort()` is called (also on a mutation), when the last subscriber is gone and the cache entry is removed (after `keepUnusedDataFor`), and on `resetApiState` (`rtk-query.modern.mjs:2207-2210, 2266-2268`). In each case the thunk is marked aborted, but the HTTP request keeps running | An aborted save or upload still reaches the server. Abandoned requests keep a connection busy for up to 30 s (`client.ts:7`). This is the "signal/abort forwarding" part of the base query contract | `async (args, { signal }) => { ... await apiClient.request({ ...args, signal }) ... }`. Add a test that the `signal` from the `BaseQueryApi` is passed to `apiClient.request`, and update the exact-argument check in `axiosBaseQuery.test.ts:29` | Fixed (re-review) |
| 2 | Should fix | `apps/web/src/shared/api/mapApiError.ts:25-28` (locked in by `mapApiErrorEdgeCases.test.ts:53-62`) | Every Axios error without a response becomes `NETWORK_ERROR`, "Cannot reach the server. Check your connection and try again." That includes a timeout (`ECONNABORTED` "timeout of 30000ms exceeded", or `ETIMEDOUT`) and a cancelled request (`CanceledError`, code `ERR_CANCELED`). **Timeout:** users see this whenever the API takes more than 30 s. The server was reached, so the advice to check the connection is wrong. **Cancelled:** RTK Query itself doesn't show it. `createAsyncThunk` races the payload against the abort, so after an abort the stored error is RTK's own `AbortError` and the mapped value is dropped. With finding 1 fixed, though, every RTK abort produces a `CanceledError`. Any direct `apiClient` caller with a signal would then show "Cannot reach the server" for something the app did on purpose | The tester's observation is valid for timeouts (users can see it). For cancels it is a latent problem. Screens and the error toast (later phases) will branch on `code`. If cancels share `NETWORK_ERROR`, a screen can't tell "ignore this" from "show an error" | Before the `!response` check: `if (isCancel(error)) return { code: 'REQUEST_CANCELLED', message: 'The request was cancelled.' }` and `if (error.code === 'ETIMEDOUT' \|\| (error.code === 'ECONNABORTED' && /timeout/i.test(error.message))) return { code: 'TIMEOUT', message: 'The server is taking too long to answer. Please try again in a moment.' }`. Axios also uses `ECONNABORTED` for "Request aborted" (browser abort), so match the message rather than the code alone. Update the two edge-case tests to expect the new codes. Two new codes go beyond the criterion text: list them in the handover for the founder to confirm | Fixed (re-review) |
| 3 | Nice to have | `apps/web/src/app/store.test.tsx:8, 11-15, 52` | The tests use the app's singleton `store` and inject a test endpoint into the real `baseApi`. Cache state carries from one test to the next: the third test needs `forceRefetch: true` because the second test already filled `getThing(undefined)` | Tests depend on their order and on shared state. A later test that reads `state.api` will see leftovers | Build a fresh store per test with the same reducer and middleware (`configureStore({ reducer: { [baseApi.reducerPath]: baseApi.reducer }, middleware: … })`), or dispatch `baseApi.util.resetApiState()` in `afterEach`. Then drop `forceRefetch` | Fixed (re-review) |
| 4 | Nice to have | `apps/web/src/shared/api/mapApiErrorEdgeCases.test.ts:5-9` | `failedRequest` is a copy of `mapApiError.test.ts:5-9`. The edge cases sit in a second file that isn't named after its export | The style guide says repeated blocks of three or more lines become one helper, and files are named after their main export | Move the edge cases into `mapApiError.test.ts` as a second `describe('when the error body is unusual')` block (or share the helper from one test-utils file) | Fixed (re-review) |

## Acceptance criteria
| Criterion | Met? | Evidence |
|---|---|---|
| 1. `app/store.ts` with typed hooks; `<Provider>` wraps the app in `main.tsx` | Yes | `store.ts:4-13` (reducer under `baseApi.reducerPath`, middleware concatenated, `RootState`/`AppDispatch`). `hooks.ts:4-5` uses react-redux 9.2 `.withTypes`. `main.tsx` diff adds only the import and the Provider. `store.test.tsx:34-47` renders inside the Provider, dispatches and reads state |
| 2. One `baseApi` uses the existing Axios client as base query | Yes | `baseApi.ts:8-13` uses `axiosBaseQuery()`, which calls `apiClient.request` (`axiosBaseQuery.ts:20`; spy test `axiosBaseQuery.test.ts:22-30`). `client.ts` has no changes (`git status`) |
| 3. Standard body → `{ code, message, details?, requestId }`; network error → `NETWORK_ERROR` with a readable message | Yes (see #2 for timeout/cancel) | `mapApiError.ts:20-45`, types from `@smm/shared-types` (D29). Tests `mapApiError.test.ts:12-41`; extra fields such as `stack` are dropped (`mapApiErrorEdgeCases.test.ts:12-16`) |
| 4. Vitest tests cover both paths; `npm run test -w apps/web` runs them | Yes | Re-run by the reviewer: 4 files, 27 tests passed |
| 5. No page behaviour changes (re-checked in the browser) | Yes | Coordinator's Claude in Chrome table in the handover: 6 routes plus the redirect pass, no console errors, no `/api/` calls. Evidence `evidence/P1-03-approvals-with-store.jpg` (a screenshot, no GIF; enough for a task with no UI change, as for P1-01) |

## Checked
Correctness · BRD fit · security (authz, validation, secrets) · error handling · accessibility · performance ·
tests · humanized style

- **Existing code:** `client.ts` unchanged. `main.tsx` changes only the Provider. In `vite.config.ts`,
  `defineConfig` from `vitest/config` is Vite's own `defineConfig` with the `test` key typed. Vitest is a dev
  dependency, which is enough for builds that install dev dependencies (Vercel does). Root `npm run build`
  (`tsc -b` + `vite build`) and `npm run lint` pass when re-run. The bundle has 99 modules and no test code. Test
  files are type-checked by `tsconfig.app.json` (`include: ["src"]`) and don't need globals, because they import
  from `vitest`. They aren't bundled.
- **Packages:** `apps/web/package.json` adds the `test` script and exactly the five dev dependencies the founder
  installed (vitest, jsdom, @testing-library/react, /dom, /jest-dom). npm re-sorted `@smm/shared-types` above
  `@reduxjs/toolkit` alphabetically during the install, which is harmless. The lockfile only adds their transitive
  packages; the removed lines are diff re-alignment (`csstype`, `debug`, `picomatch` re-appear as added).
  `@testing-library/jest-dom` is installed but not used yet (handover says so).
- **RTK Query:** `reducerPath: 'api'`, `tagTypes: []` and `endpoints: () => ({})` are fine for a base API that
  features extend with `injectEndpoints`. `setupListeners` isn't needed until an endpoint uses `refetchOnFocus`
  or `refetchOnReconnect`.
- **Security:** no secrets. Error messages never show the server's raw body, stack or HTML (tested). `requestId`
  is passed through from the server only.
- **Style:** names and comments are humanized; no task ids, dead code or debug logging; test names are sentences.
  All changed and new files use LF, the same as the committed versions.

## Re-review – 22-Dec-2026
Verdict: **Ready to close.** All four findings are fixed. The founder approved the new codes `TIMEOUT` and
`REQUEST_CANCELLED` (`decisions.md` "P1-03 review fixes"). Apart from these fixes, the code is the same as in the
first review: `client.ts` and the other existing files are unchanged, the `main.tsx` and `vite.config.ts` diffs are
the same, and every file still uses LF.

| # | Fix | Evidence |
|---|---|---|
| 1 | `axiosBaseQuery.ts:18-20` passes RTK Query's `signal` to `apiClient.request`. If the signal was aborted, the error becomes a cancelled request (`:24`) | `axiosBaseQuery.test.ts:22-35` and `:45-54` (signal forwarded), `:56-71` (abort gives `REQUEST_CANCELLED`, not data), `:73-81` (an abort wins over another Axios error) |
| 2 | `mapApiError.ts:33-35` checks `isCancel` first and returns `REQUEST_CANCELLED`. `:13-18, 43-45` return `TIMEOUT` for `ETIMEDOUT`, or for `ECONNABORTED` with "timeout" in the message. A browser abort and other failures with no response stay `NETWORK_ERROR`. The messages are user-friendly and leak nothing | `mapApiError.test.ts:38-58`. The old edge-case tests that kept timeout and cancel as `NETWORK_ERROR` are gone |
| 3 | `store.ts:5-14` adds `makeStore()`, and the app's `store` is `makeStore()`, so the app behaves as before. Each test builds its own store, and `forceRefetch` is no longer needed | `store.test.tsx:30, 38, 52` |
| 4 | `failedRequest` lives in `shared/api/testHelpers.ts`, which both test files import. The two test files were not merged; sharing the helper was one of the fixes the report offered | `mapApiError.test.ts:4`, `mapApiErrorEdgeCases.test.ts:3` |

Re-run by the reviewer: `npm run lint` is clean, and `npm run test -w apps/web` gives 4 files, 32 tests passed.
`tsc -p tsconfig.app.json --noEmit --incremental false` passes; it writes no build output. I didn't run
`npm run build` this time, because it rewrites `dist/`; the coordinator's re-run passed. I created, changed and
deleted no files other than this report and the board row.

Note (no change needed): `testHelpers.ts` sits next to the production code. No app code imports it, so it is not
in the bundle, and `tsc -b` type-checks it.
