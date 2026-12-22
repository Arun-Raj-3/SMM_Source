// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import type { ApiErrorResponse, ApiListResponse, Draft } from '@smm/shared-types';
import { axiosBaseQuery } from '../shared/api/axiosBaseQuery';
import { sampleDrafts } from './sampleData';

const queryApi = { signal: new AbortController().signal } as BaseQueryApi;
const callApi = (url: string) => axiosBaseQuery()({ url }, queryApi, {});

describe('mocked API unhappy paths', () => {
  it('names what was not found and keeps the message free of internal details', async () => {
    const result = await callApi('/content/drafts/does-not-exist');

    const error = result.error as ApiErrorResponse;
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe('We could not find that draft.');
  });

  it('returns an empty list with the full total when the page is past the end', async () => {
    const result = await callApi('/content/drafts?page=99');

    const body = result.data as ApiListResponse<Draft>;
    expect(body.data).toEqual([]);
    expect(body.page).toEqual({ page: 99, pageSize: 10, total: sampleDrafts.length });
  });

  it.each(['0', '-1', 'abc', '1.5'])('rejects page=%s with a validation error on page', async (page) => {
    const result = await callApi(`/content/drafts?page=${page}`);

    expect(result.error).toMatchObject({ code: 'VALIDATION_ERROR', details: { page: expect.any(String) } });
  });

  it.each(['0', '51', 'many'])('rejects pageSize=%s with a validation error on pageSize', async (pageSize) => {
    const result = await callApi(`/approval/requests?pageSize=${pageSize}`);

    expect(result.error).toMatchObject({ code: 'VALIDATION_ERROR', details: { pageSize: expect.any(String) } });
  });

  it('accepts the largest allowed page size', async () => {
    const result = await callApi('/content/drafts?pageSize=50');

    const body = result.data as ApiListResponse<Draft>;
    expect(body.data).toHaveLength(sampleDrafts.length);
    expect(body.page.pageSize).toBe(50);
  });

  it('fails a request that has no handler instead of hiding the gap', async () => {
    const result = await callApi('/something/nobody/mocked');

    expect(result.data).toBeUndefined();
    expect(result.error).toBeDefined();
  });
});
