import { describe, expect, it } from 'vitest';
import { mapApiError } from './mapApiError';
import { failedRequest } from './testHelpers';

describe('mapApiError edge cases', () => {
  it('drops extra fields the server adds to a standard error body', () => {
    const error = failedRequest(400, { code: 'BAD', message: 'Nope.', stack: 'secret trace', extra: 1 });

    expect(mapApiError(error)).toStrictEqual({ code: 'BAD', message: 'Nope.' });
  });

  it('treats a body with only a message as non-standard', () => {
    expect(mapApiError(failedRequest(400, { message: 'Nope.' })).code).toBe('HTTP_400');
  });

  it('treats a body whose code is not a string as non-standard', () => {
    expect(mapApiError(failedRequest(400, { code: 42, message: 'Nope.' })).code).toBe('HTTP_400');
  });

  it('treats a body whose message is not a string as non-standard', () => {
    expect(mapApiError(failedRequest(400, { code: 'BAD', message: { text: 'x' } })).code).toBe('HTTP_400');
  });

  it('reports the HTTP status when a 500 answers with an HTML page', () => {
    const result = mapApiError(failedRequest(500, '<!doctype html><html><body>Oops</body></html>'));

    expect(result.code).toBe('HTTP_500');
    expect(result.message).not.toContain('<html');
  });

  it('reports the HTTP status when the response body is empty', () => {
    expect(mapApiError(failedRequest(503, '')).code).toBe('HTTP_503');
    expect(mapApiError(failedRequest(503, undefined)).code).toBe('HTTP_503');
    expect(mapApiError(failedRequest(503, null)).code).toBe('HTTP_503');
  });

  it('treats an array body as non-standard', () => {
    expect(mapApiError(failedRequest(500, [{ code: 'A', message: 'B' }])).code).toBe('HTTP_500');
  });

  it('keeps a details value of null instead of dropping it', () => {
    const result = mapApiError(failedRequest(400, { code: 'BAD', message: 'Nope.', details: null }));

    expect(result).toStrictEqual({ code: 'BAD', message: 'Nope.', details: null });
  });

  it.each([undefined, null, 'text', 42, {}])('reports an unknown error when %j is thrown', (thrown) => {
    expect(mapApiError(thrown).code).toBe('UNKNOWN_ERROR');
  });
});
