import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';

// Any request without a handler fails the test, so a missing mock is never hidden.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
