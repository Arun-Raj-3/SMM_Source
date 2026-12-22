export type ApiErrorResponse = {
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
};

export type ApiSuccessResponse<T> = {
  data: T;
};

/** Paging details sent with every list response. `page` starts at 1. */
export type ApiPage = {
  page: number;
  pageSize: number;
  total: number;
};

export type ApiListResponse<T> = {
  data: T[];
  page: ApiPage;
};
