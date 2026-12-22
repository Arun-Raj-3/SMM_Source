import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

/** Builds the error Axios throws when the server answers with a failing status. */
export function failedRequest(status: number, body: unknown): AxiosError {
  const config = { headers: {} } as InternalAxiosRequestConfig;
  const response = { status, statusText: '', data: body, headers: {}, config } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, undefined, response);
}
