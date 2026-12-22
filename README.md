# SMM_Source
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Project layout

- `apps/web` - the React + Vite app (run `npm run dev` at the repo root)
- `apps/api` - API placeholder (NestJS, coming)
- `apps/worker` - worker placeholder (BullMQ, coming)
- `packages/shared-types` - types shared by all apps (for example `ApiErrorResponse`)

Run `npm install` once at the repo root; it links the workspaces.

## Checks

Run these at the repo root. GitHub Actions runs the same commands on every push to `main` and every pull request.

- `npm run lint` - ESLint (web app)
- `npm run typecheck` - TypeScript check for the web app, API, worker and shared types
- `npm run test` - unit tests (Vitest, web app)
- `npm run build` - builds the web app (extra flags go to Vite)
- `npm run build:all` - builds all four packages (what CI runs)

For a clean install like the one in CI, use `npm ci` (it deletes `node_modules` first).

## Mock API (sample data)

To work on the web app without a backend, run it on a mock API that returns made-up sample data:

1. Set `VITE_USE_MOCKS=true` for the dev server only. For example, in `apps/web/.env.local` (never committed; see `apps/web/.env.example`), or in the shell: `VITE_USE_MOCKS=true npm run dev`.
2. A small "Sample data" label appears in the bottom-right corner while mocks are on.

Mocks work only with `npm run dev`; production builds ignore the setting and never contain the mock code. The handlers live in `apps/web/src/mocks/` and are reused by the unit tests.

To try slow or failing responses, add `?simulate=delay`, `?simulate=timeout` or `?simulate=error` to a mocked request, or use the id `simulate-delay`, `simulate-timeout` or `simulate-error` on a detail request (for example `/content/drafts/simulate-error`).
