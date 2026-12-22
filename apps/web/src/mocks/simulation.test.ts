// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import { apiClient } from '../shared/api/client';
import { axiosBaseQuery } from '../shared/api/axiosBaseQuery';
import { mockSettings } from './simulation';

const queryApi = { signal: new AbortController().signal } as BaseQueryApi;
const callApi = (url: string) => axiosBaseQuery()({ url }, queryApi, {});

const originalTimeout = apiClient.defaults.timeout;
const originalSlowResponseMs = mockSettings.slowResponseMs;

beforeEach(() => {
  // Short values keep the tests quick; the real app waits 30 seconds before it gives up.
  apiClient.defaults.timeout = 150;
  mockSettings.slowResponseMs = 40;
});

afterEach(() => {
  apiClient.defaults.timeout = originalTimeout;
  mockSettings.slowResponseMs = originalSlowResponseMs;
});

describe('simulated slow responses', () => {
  it('holds a response back for the delay and then returns the data', async () => {
    const startedAt = Date.now();

    const result = await callApi('/content/drafts?simulate=delay');

    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(35);
    expect(result.data).toMatchObject({ page: { page: 1 } });
  });

  it('delays a detail request that uses the simulate-delay id', async () => {
    const startedAt = Date.now();

    const result = await callApi('/publishing/jobs/simulate-delay');

    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(35);
    expect(result.data).toMatchObject({ data: { id: 'job-sample-1' } });
  });
});

describe('simulated timeouts', () => {
  it('reaches the error mapping as TIMEOUT when a list never answers', async () => {
    const result = await callApi('/approval/requests?simulate=timeout');

    expect(result.error).toMatchObject({ code: 'TIMEOUT' });
  });

  it('reaches the error mapping as TIMEOUT for the simulate-timeout draft id', async () => {
    const result = await callApi('/content/drafts/simulate-timeout');

    expect(result.error).toMatchObject({ code: 'TIMEOUT' });
  });
});

describe('simulated server errors', () => {
  it('answers a list with a 500 in the standard error shape', async () => {
    const result = await callApi('/content/drafts?simulate=error');

    expect(result.error).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: expect.any(String),
      requestId: expect.stringMatching(/^req-/),
    });
  });

  it('answers the simulate-error publish job id with the same error', async () => {
    const result = await callApi('/publishing/jobs/simulate-error');

    expect(result.error).toMatchObject({ code: 'INTERNAL_ERROR', requestId: expect.any(String) });
  });

  it('answers a mistyped simulation id with a not found error instead of a sample record', async () => {
    const result = await callApi('/content/drafts/simulate-eror');

    expect(result.error).toMatchObject({ code: 'NOT_FOUND', requestId: expect.stringMatching(/^req-/) });
  });

  it('gives each failing request its own request id', async () => {
    const first = await callApi('/content/drafts/simulate-error');
    const second = await callApi('/content/drafts/simulate-error');

    expect((first.error as { requestId: string }).requestId).not.toBe(
      (second.error as { requestId: string }).requestId,
    );
  });
});
