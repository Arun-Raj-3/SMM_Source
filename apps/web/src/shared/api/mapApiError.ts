import { isAxiosError, isCancel } from 'axios';
import type { ApiErrorResponse } from '@smm/shared-types';

const NETWORK_ERROR_MESSAGE =
  'Cannot reach the server. Check your connection and try again.';
const TIMEOUT_MESSAGE =
  'The server is taking too long to answer. Please try again.';
const CANCELLED_MESSAGE = 'The request was cancelled.';
const UNKNOWN_ERROR_MESSAGE = 'Something went wrong. Please try again.';

// Axios reports a timeout as ETIMEDOUT or ECONNABORTED, but it also uses
// ECONNABORTED when the browser aborts a request, so check the message too.
function isTimeout(error: { code?: string; message: string }): boolean {
  return (
    error.code === 'ETIMEDOUT' ||
    (error.code === 'ECONNABORTED' && /timeout/i.test(error.message))
  );
}

function hasStandardErrorShape(body: unknown): body is ApiErrorResponse {
  if (typeof body !== 'object' || body === null) {
    return false;
  }
  const candidate = body as Record<string, unknown>;
  return typeof candidate.code === 'string' && typeof candidate.message === 'string';
}

/**
 * Turns anything thrown by an Axios call into the API's standard error shape,
 * so screens only ever deal with one kind of error.
 */
export function mapApiError(error: unknown): ApiErrorResponse {
  if (isCancel(error)) {
    return { code: 'REQUEST_CANCELLED', message: CANCELLED_MESSAGE };
  }

  if (!isAxiosError(error)) {
    return { code: 'UNKNOWN_ERROR', message: UNKNOWN_ERROR_MESSAGE };
  }

  const response = error.response;
  if (!response) {
    if (isTimeout(error)) {
      return { code: 'TIMEOUT', message: TIMEOUT_MESSAGE };
    }
    return { code: 'NETWORK_ERROR', message: NETWORK_ERROR_MESSAGE };
  }

  if (hasStandardErrorShape(response.data)) {
    const { code, message, details, requestId } = response.data;
    return {
      code,
      message,
      ...(details !== undefined && { details }),
      ...(requestId !== undefined && { requestId }),
    };
  }

  // Proxies and gateways answer with HTML or plain text, so keep only the status.
  return {
    code: `HTTP_${response.status}`,
    message: `The server answered with an unexpected error (status ${response.status}). Please try again.`,
  };
}
