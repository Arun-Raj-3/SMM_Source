import type { ApprovalRequest, ContentStatus, Draft, PersonSummary, PublishJob } from '@smm/shared-types';

// Everything here is made up. Names, titles and ids are clearly fake on purpose.
export const sampleWorkspace = { id: 'workspace-sample', name: 'Sample Workspace' };

const sampleEditor: PersonSummary = { id: 'person-sample-editor', displayName: 'Sample Editor' };
const sampleApprover: PersonSummary = { id: 'person-sample-approver', displayName: 'Sample Approver' };

const draftStatuses: ContentStatus[] = [
  'Draft',
  'Draft',
  'InApproval',
  'InApproval',
  'InApproval',
  'Approved',
  'Rejected',
  'Scheduled',
  'Publishing',
  'Published',
  'Published',
  'Failed',
];

/** Twelve sample posts, one or more for every status in the lifecycle. */
export const sampleDrafts: Draft[] = draftStatuses.map((status, index) => {
  const number = index + 1;
  const day = String(number).padStart(2, '0');
  return {
    id: `draft-sample-${number}`,
    workspaceId: sampleWorkspace.id,
    title: `Sample post ${number}`,
    body: `This is sample text for post ${number}. It is not a real post.`,
    platform: 'LinkedIn',
    status,
    createdBy: number % 2 === 0 ? sampleApprover : sampleEditor,
    createdAt: `2026-12-${day}T09:00:00.000Z`,
    updatedAt: `2026-12-${day}T10:30:00.000Z`,
  };
});

/** One pending request for every sample draft that is waiting for review. */
export const samplePendingApprovals: ApprovalRequest[] = sampleDrafts
  .filter((draft) => draft.status === 'InApproval')
  .map((draft, index) => ({
    id: `approval-sample-${index + 1}`,
    draftId: draft.id,
    draftTitle: draft.title,
    status: 'Pending',
    requestedBy: draft.createdBy,
    requestedAt: draft.updatedAt,
  }));

/** One job for every sample draft that has been scheduled or has gone further. */
export const samplePublishJobs: PublishJob[] = sampleDrafts
  .filter((draft) => ['Scheduled', 'Publishing', 'Published', 'Failed'].includes(draft.status))
  .map((draft, index) => ({
    id: `job-sample-${index + 1}`,
    draftId: draft.id,
    platform: draft.platform,
    status: draft.status as PublishJob['status'],
    scheduledFor: `2026-12-${String(20 + index).padStart(2, '0')}T14:00:00.000Z`,
    ...(draft.status === 'Published' && { publishedAt: `2026-12-${String(20 + index).padStart(2, '0')}T14:00:05.000Z` }),
    ...(draft.status === 'Failed' && { failureReason: 'Sample failure: the platform did not accept the post.' }),
    attemptCount: draft.status === 'Failed' ? 3 : 1,
  }));
