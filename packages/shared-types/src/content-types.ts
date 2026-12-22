/** Where a post is published. Phase 2 supports LinkedIn only. */
export type SocialPlatform = 'LinkedIn';

/** The lifecycle of a post, from first draft to published (or failed). */
export type ContentStatus =
  | 'Draft'
  | 'InApproval'
  | 'Approved'
  | 'Rejected'
  | 'Scheduled'
  | 'Publishing'
  | 'Published'
  | 'Failed';

export type PersonSummary = {
  id: string;
  displayName: string;
};

/** A post as it is written and reviewed inside a Workspace. */
export type Draft = {
  id: string;
  workspaceId: string;
  title: string;
  body: string;
  platform: SocialPlatform;
  status: ContentStatus;
  createdBy: PersonSummary;
  createdAt: string;
  updatedAt: string;
};

export type ApprovalRequestStatus = 'Pending' | 'Approved' | 'Rejected';

/** A request asking an Approver to review one draft. */
export type ApprovalRequest = {
  id: string;
  draftId: string;
  draftTitle: string;
  status: ApprovalRequestStatus;
  requestedBy: PersonSummary;
  requestedAt: string;
};

export type PublishJobStatus = 'Scheduled' | 'Publishing' | 'Published' | 'Failed';

/** One scheduled attempt to publish a draft to a social platform. */
export type PublishJob = {
  id: string;
  draftId: string;
  platform: SocialPlatform;
  status: PublishJobStatus;
  scheduledFor: string;
  publishedAt?: string;
  failureReason?: string;
  attemptCount: number;
};
