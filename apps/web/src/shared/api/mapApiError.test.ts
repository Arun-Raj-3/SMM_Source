import { describe, expect, it } from 'vitest';
import { AxiosError, CanceledError } from 'axios';
import { mapApiError } from './mapApiError';
import { failedRequest } from './testHelpers';

describe('mapApiError', () => {
  it('keeps the code, message, details and request id of a standard error body', () => {
    const error = failedRequest(422, {
      code: 'VALIDATION_FAILED',
      message: 'The title is required.',
      details: [{ field: 'title' }],
      requestId: 'req-123',
    });

    expect(mapApiError(error)).toEqual({
      code: 'VALIDATION_FAILED',
      message: 'The title is required.',
      details: [{ field: 'title' }],
      requestId: 'req-123',
    });
  });

  it('leaves out details and request id when the server did not send them', () => {
    const error = failedRequest(404, { code: 'NOT_FOUND', message: 'Draft not found.' });

    expect(mapApiError(error)).toStrictEqual({ code: 'NOT_FOUND', message: 'Draft not found.' });
  });

  it('reports a network error when the server cannot be reached', () => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK');

    const result = mapApiError(error);

    expect(result.code).toBe('NETWORK_ERROR');
    expect(result.message).toMatch(/cannot reach the server/i);
  });

  it('reports a timeout when the server takes too long to answer', () => {
    const result = mapApiError(new AxiosError('timeout of 30000ms exceeded', 'ECONNABORTED'));

    expect(result.code).toBe('TIMEOUT');
    expect(result.message).toMatch(/too long/i);
  });

  it('reports a timeout for the ETIMEDOUT code', () => {
    expect(mapApiError(new AxiosError('connect ETIMEDOUT', 'ETIMEDOUT')).code).toBe('TIMEOUT');
  });

  it('reports a network error, not a timeout, when the browser aborts the request', () => {
    expect(mapApiError(new AxiosError('Request aborted', 'ECONNABORTED')).code).toBe('NETWORK_ERROR');
  });

  it('reports a cancelled request when the request was cancelled on purpose', () => {
    const result = mapApiError(new CanceledError('canceled'));

    expect(result.code).toBe('REQUEST_CANCELLED');
    expect(result.message).toMatch(/cancelled/i);
  });

  it('reports the HTTP status when the response body is not the standard shape', () => {
    const error = failedRequest(502, '<html>Bad gateway</html>');

    const result = mapApiError(error);

    expect(result.code).toBe('HTTP_502');
    expect(result.message).toContain('502');
  });

  it('treats a body with only a code as non-standard', () => {
    const error = failedRequest(500, { code: 'BOOM' });

    expect(mapApiError(error).code).toBe('HTTP_500');
  });

  it('reports an unknown error for anything that is not an Axios error', () => {
    expect(mapApiError(new Error('boom')).code).toBe('UNKNOWN_ERROR');
  });
});
