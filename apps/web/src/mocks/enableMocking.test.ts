// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableMocking } from './enableMocking';
import SampleDataBadge from './SampleDataBadge';

const start = vi.fn();

vi.mock('./browser', () => ({ worker: { start: (...args: unknown[]) => start(...args) } }));

beforeEach(() => {
  vi.stubEnv('VITE_USE_MOCKS', 'true');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  start.mockReset();
});

describe('enableMocking when the switch is on', () => {
  it('returns the Sample data label once the mock worker has started', async () => {
    start.mockResolvedValue(undefined);

    await expect(enableMocking()).resolves.toBe(SampleDataBadge);
  });

  it('runs the app without mocks and explains how to fix it when the worker cannot start', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    start.mockRejectedValue(new Error('Failed to locate the Service Worker registration'));

    await expect(enableMocking()).resolves.toBeNull();

    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(String(consoleError.mock.calls[0][0])).toContain('npx msw init public --save');
  });

  it('warns only about API calls that have no mock', async () => {
    start.mockResolvedValue(undefined);
    await enableMocking();
    const { onUnhandledFrame } = start.mock.calls[0][0];
    const warn = vi.fn();
    const frameFor = (url: string) => ({ data: { request: new Request(url) } });

    onUnhandledFrame({ frame: frameFor('http://localhost:5173/api/v1/me'), defaults: { warn } });
    onUnhandledFrame({ frame: frameFor('http://localhost:5173/src/main.tsx'), defaults: { warn } });

    expect(warn).toHaveBeenCalledTimes(1);
  });
});
