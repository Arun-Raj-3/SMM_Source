import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vitest/config'
import react from '@vitejs/plugin-react'

// The mock service worker script lives in public/ for development, and Vite copies
// everything in public/ into the build. Remove it so production never ships mock code.
function leaveOutMockServiceWorker(): Plugin {
  return {
    name: 'leave-out-mock-service-worker',
    apply: 'build',
    writeBundle(options) {
      rmSync(join(options.dir ?? 'dist', 'mockServiceWorker.js'), { force: true })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), leaveOutMockServiceWorker()],
  test: {
    environment: 'node',
    setupFiles: ['./src/mocks/setupTests.ts'],
  },
})
