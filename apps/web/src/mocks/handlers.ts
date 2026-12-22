import { http } from 'msw';
import type { ContentStatus } from '@smm/shared-types';
import { sampleDrafts, samplePendingApprovals, samplePublishJobs } from './sampleData';
import { paginate, readPaging } from './paging';
import {
  invalidQueryResponse,
  itemResponse,
  listResponse,
  notFoundResponse,
  serverErrorResponse,
} from './responses';
import { applySimulation, isSimulationId, readSimulation } from './simulation';

// The leading wildcard lets the same handlers match whatever origin the API base URL uses.
const api = '*/api/v1';

const contentStatuses: ContentStatus[] = [
  'Draft',
  'InApproval',
  'Approved',
  'Rejected',
  'Scheduled',
  'Publishing',
  'Published',
  'Failed',
];

/** A detail request for a simulation id (such as `simulate-delay`) gets the first sample record. */
function pickRecord<T extends { id: string }>(records: T[], id: string): T | undefined {
  return isSimulationId(id) ? records[0] : records.find((record) => record.id === id);
}

export const handlers = [
  http.get(`${api}/content/drafts`, async ({ request }) => {
    const url = new URL(request.url);
    if (await applySimulation(readSimulation(url))) return serverErrorResponse();

    const paging = readPaging(url);
    const status = url.searchParams.get('status');
    const problems: Record<string, string> = paging.ok ? {} : paging.problems;
    if (status !== null && !contentStatuses.includes(status as ContentStatus)) {
      problems.status = `Use one of: ${contentStatuses.join(', ')}.`;
    }
    if (!paging.ok || Object.keys(problems).length > 0) return invalidQueryResponse(problems);

    const matching = status ? sampleDrafts.filter((draft) => draft.status === status) : sampleDrafts;
    return listResponse(paginate(matching, paging.page, paging.pageSize));
  }),

  http.get(`${api}/content/drafts/:id`, async ({ request, params }) => {
    const id = String(params.id);
    if (await applySimulation(readSimulation(new URL(request.url), id))) return serverErrorResponse();

    const draft = pickRecord(sampleDrafts, id);
    return draft ? itemResponse(draft) : notFoundResponse('draft');
  }),

  // Pending reviews for the Approver's inbox.
  http.get(`${api}/approval/requests`, async ({ request }) => {
    const url = new URL(request.url);
    if (await applySimulation(readSimulation(url))) return serverErrorResponse();

    const paging = readPaging(url);
    const status = url.searchParams.get('status');
    const problems: Record<string, string> = paging.ok ? {} : paging.problems;
    if (status !== null && status !== 'Pending') {
      problems.status = 'Only Pending is available for now.';
    }
    if (!paging.ok || Object.keys(problems).length > 0) return invalidQueryResponse(problems);

    return listResponse(paginate(samplePendingApprovals, paging.page, paging.pageSize));
  }),

  http.get(`${api}/approval/requests/:requestId`, async ({ request, params }) => {
    const id = String(params.requestId);
    if (await applySimulation(readSimulation(new URL(request.url), id))) return serverErrorResponse();

    const approval = pickRecord(samplePendingApprovals, id);
    return approval ? itemResponse(approval) : notFoundResponse('approval request');
  }),

  http.get(`${api}/publishing/jobs/:publishJobId`, async ({ request, params }) => {
    const id = String(params.publishJobId);
    if (await applySimulation(readSimulation(new URL(request.url), id))) return serverErrorResponse();

    const job = pickRecord(samplePublishJobs, id);
    return job ? itemResponse(job) : notFoundResponse('publish job');
  }),
];
