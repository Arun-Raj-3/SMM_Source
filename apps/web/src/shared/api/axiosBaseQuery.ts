import { CanceledError, type AxiosRequestConfig } from 'axios';
import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { ApiErrorResponse } from '@smm/shared-types';
import { apiClient } from './client';
import { mapApiError } from './mapApiError';

export type AxiosBaseQueryArgs = Pick<
  AxiosRequestConfig,
  'url' | 'method' | 'data' | 'params' | 'headers'
>;

/**
 * RTK Query base query that sends every request through the shared Axios client
 * and reports failures as an ApiErrorResponse.
 */
export const axiosBaseQuery =
  (): BaseQueryFn<AxiosBaseQueryArgs, unknown, ApiErrorResponse> =>
  async (args, { signal }) => {
    try {
      const response = await apiClient.request({ ...args, signal });
      return { data: response.data };
    } catch (error) {
      // Some browsers report an aborted request as a different error, so trust the signal.
      return { error: mapApiError(signal.aborted ? new CanceledError() : error) };
    }
  };
