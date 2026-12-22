import { HttpResponse } from 'msw';
import type { ApiErrorResponse, ApiListResponse, ApiSuccessResponse } from '@smm/shared-types';

function errorResponse(status: number, code: string, message: string, details?: unknown) {
  const body: ApiErrorResponse = {
    code,
    message,
    ...(details !== undefined && { details }),
    requestId: `req-${crypto.randomUUID()}`,
  };
  return HttpResponse.json(body, { status });
}

export const notFoundResponse = (what: string) =>
  errorResponse(404, 'NOT_FOUND', `We could not find that ${what}.`);

export const serverErrorResponse = () =>
  errorResponse(500, 'INTERNAL_ERROR', 'Something went wrong on our side. Please try again.');

export const invalidQueryResponse = (problems: Record<string, string>) =>
  errorResponse(400, 'VALIDATION_ERROR', 'Some of the request details are not valid.', problems);

export const itemResponse = <T>(item: T) => HttpResponse.json<ApiSuccessResponse<T>>({ data: item });

export const listResponse = <T>(body: ApiListResponse<T>) => HttpResponse.json<ApiListResponse<T>>(body);
