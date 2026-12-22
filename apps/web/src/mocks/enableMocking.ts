import type { ComponentType } from 'react';

/**
 * Starts the mock API in the browser. Returns the "Sample data" label to show when the
 * mocks are running, or null when they are off or could not start. The checks sit inline,
 * with nothing shared, so a production build drops the whole branch and never contains
 * the mock code or the label.
 */
export async function enableMocking(): Promise<ComponentType | null> {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true') {
    try {
      const { worker } = await import('./browser');
      // MSW already lets common asset requests (Vite files, scripts, styles, fonts, images)
      // through quietly. A custom handler replaces that check, so only API calls are
      // reported here: they have no mock yet and still go on to the real network.
      await worker.start({
        onUnhandledFrame: ({ frame, defaults }) => {
          // Only HTTP frames carry a request; WebSocket frames do not.
          const { request } = frame.data as { request?: Request };
          if (request && new URL(request.url).pathname.startsWith('/api/v1/')) defaults.warn();
        },
      });
      const { default: SampleDataBadge } = await import('./SampleDataBadge');
      return SampleDataBadge;
    } catch (error) {
      console.error(
        'The mock API could not start, so the app runs without it. ' +
          'Check that apps/web/public/mockServiceWorker.js exists (run `npx msw init public --save` in apps/web if it is missing).',
        error,
      );
      return null;
    }
  }
  return null;
}
