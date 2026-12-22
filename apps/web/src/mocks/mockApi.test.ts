// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import type { ApiErrorResponse, ApiListResponse, Draft, PublishJob } from '@smm/shared-types';
import { axiosBaseQuery, type AxiosBaseQueryArgs } from '../shared/api/axiosBaseQuery';
import { sampleDrafts, samplePendingApprovals, samplePublishJobs } from './sampleData';

const queryApi = { signal: new AbortController().signal } as BaseQueryApi;

/** Sends a request the way the app does: through the real base query and Axios client. */
function callApi(args: AxiosBaseQueryArgs | string) {
  return axiosBaseQuery()(typeof args === 'string' ? { url: args } : args, queryApi, {});
}

describe('mocked drafts list', () => {
  it('returns the first page of sample drafts with the page details', async () => {
    const result = await callApi('/content/drafts');

    const body = result.data as ApiListResponse<Draft>;
    expect(body.data).toHaveLength(10);
    expect(body.data[0]).toMatchObject({ id: 'draft-sample-1', status: 'Draft', platform: 'LinkedIn' });
    expect(body.page).toEqual({ page: 1, pageSize: 10, total: sampleDrafts.length });
  });

  it('returns the rest of the drafts on the second page', async () => {
    const result = await callApi({ url: '/content/drafts', params: { page: 2, pageSize: 10 } });

    const body = result.data as ApiListResponse<Draft>;
    expect(body.data).toHaveLength(sampleDrafts.length - 10);
    expect(body.page).toEqual({ page: 2, pageSize: 10, total: sampleDrafts.length });
  });

  it('keeps only drafts with the requested status', async () => {
    const result = await callApi({ url: '/content/drafts', params: { status: 'InApproval' } });

    const body = result.data as ApiListResponse<Draft>;
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((draft) => draft.status === 'InApproval')).toBe(true);
    expect(body.page.total).toBe(body.data.length);
  });

  it('uses the Workspace naming and the agreed statuses in the sample data', () => {
    const allowed = ['Draft', 'InApproval', 'Approved', 'Rejected', 'Scheduled', 'Publishing', 'Published', 'Failed'];

    expect(sampleDrafts.every((draft) => allowed.includes(draft.status))).toBe(true);
    expect(sampleDrafts.every((draft) => draft.workspaceId === 'workspace-sample')).toBe(true);
  });

  it('answers a bad status or page size with the standard error shape and a request id', async () => {
    const result = await callApi({ url: '/content/drafts', params: { status: 'Nope', pageSize: 500 } });

    const error = result.error as ApiErrorResponse;
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.requestId).toMatch(/^req-/);
    expect(error.details).toMatchObject({ status: expect.any(String), pageSize: expect.any(String) });
  });
});

describe('mocked draft detail', () => {
  it('returns one draft wrapped in data', async () => {
    const result = await callApi('/content/drafts/draft-sample-3');

    expect(result.data).toEqual({ data: sampleDrafts[2] });
  });

  it('answers an unknown draft with a not found error that has a request id', async () => {
    const result = await callApi('/content/drafts/does-not-exist');

    expect(result.error).toMatchObject({ code: 'NOT_FOUND', requestId: expect.stringMatching(/^req-/) });
  });
});

describe('mocked pending approvals', () => {
  it('lists the pending requests with the page details', async () => {
    const result = await callApi({ url: '/approval/requests', params: { status: 'Pending' } });

    const body = result.data as ApiListResponse<{ status: string }>;
    expect(body.data).toHaveLength(samplePendingApprovals.length);
    expect(body.data.every((request) => request.status === 'Pending')).toBe(true);
    expect(body.page.total).toBe(samplePendingApprovals.length);
  });

  it('rejects a status other than Pending', async () => {
    const result = await callApi({ url: '/approval/requests', params: { status: 'Approved' } });

    expect(result.error).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('returns one approval request wrapped in data', async () => {
    const result = await callApi(`/approval/requests/${samplePendingApprovals[0].id}`);

    expect(result.data).toEqual({ data: samplePendingApprovals[0] });
  });

  it('answers an unknown approval request with a not found error', async () => {
    const result = await callApi('/approval/requests/does-not-exist');

    expect(result.error).toMatchObject({ code: 'NOT_FOUND', requestId: expect.stringMatching(/^req-/) });
  });
});

describe('mocked publish job', () => {
  it('returns one publish job wrapped in data', async () => {
    const result = await callApi('/publishing/jobs/job-sample-1');

    const body = result.data as { data: PublishJob };
    expect(body.data).toEqual(samplePublishJobs[0]);
  });

  it('shows why a failed job failed', async () => {
    const failed = samplePublishJobs.find((job) => job.status === 'Failed')!;

    const result = await callApi(`/publishing/jobs/${failed.id}`);

    const body = result.data as { data: PublishJob };
    expect(body.data.failureReason).toBeTruthy();
  });

  it('answers an unknown job with a not found error', async () => {
    const result = await callApi('/publishing/jobs/does-not-exist');

    expect(result.error).toMatchObject({ code: 'NOT_FOUND' });
  });
});
