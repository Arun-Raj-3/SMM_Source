import { afterEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, CanceledError, type AxiosResponse } from 'axios';
import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import { apiClient } from './client';
import { axiosBaseQuery } from './axiosBaseQuery';

const unusedApi = { signal: new AbortController().signal } as BaseQueryApi;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('axiosBaseQuery', () => {
  it('passes the response body through when the request succeeds', async () => {
    vi.spyOn(apiClient, 'request').mockResolvedValue({ data: { id: 7 } } as AxiosResponse);

    const result = await axiosBaseQuery()({ url: '/drafts/7' }, unusedApi, {});

    expect(result).toEqual({ data: { id: 7 } });
  });

  it('sends the request details to the shared Axios client', async () => {
    const request = vi
      .spyOn(apiClient, 'request')
      .mockResolvedValue({ data: null } as AxiosResponse);

    await axiosBaseQuery()({ url: '/drafts', method: 'POST', data: { title: 'Hi' } }, unusedApi, {});

    expect(request).toHaveBeenCalledWith({
      url: '/drafts',
      method: 'POST',
      data: { title: 'Hi' },
      signal: unusedApi.signal,
    });
  });

  it('returns the mapped error when the request fails', async () => {
    vi.spyOn(apiClient, 'request').mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));

    const result = await axiosBaseQuery()({ url: '/drafts' }, unusedApi, {});

    expect(result).toMatchObject({ error: { code: 'NETWORK_ERROR' } });
  });

  it('forwards the abort signal to the Axios request', async () => {
    const request = vi
      .spyOn(apiClient, 'request')
      .mockResolvedValue({ data: null } as AxiosResponse);
    const controller = new AbortController();

    await axiosBaseQuery()({ url: '/drafts' }, { signal: controller.signal } as BaseQueryApi, {});

    expect(request).toHaveBeenCalledWith({ url: '/drafts', signal: controller.signal });
  });

  it('reports a cancelled request, not a success, when the signal is aborted', async () => {
    const controller = new AbortController();
    vi.spyOn(apiClient, 'request').mockImplementation(
      (config) =>
        new Promise((_resolve, reject) => {
          config?.signal?.addEventListener?.('abort', () => reject(new CanceledError('canceled')));
        }),
    );

    const pending = axiosBaseQuery()({ url: '/drafts' }, { signal: controller.signal } as BaseQueryApi, {});
    controller.abort();

    expect(await pending).toEqual({
      error: { code: 'REQUEST_CANCELLED', message: 'The request was cancelled.' },
    });
  });

  it('reports a cancelled request when the signal is aborted but Axios throws another error', async () => {
    const controller = new AbortController();
    controller.abort();
    vi.spyOn(apiClient, 'request').mockRejectedValue(new AxiosError('Request aborted', 'ECONNABORTED'));

    const result = await axiosBaseQuery()({ url: '/drafts' }, { signal: controller.signal } as BaseQueryApi, {});

    expect(result).toMatchObject({ error: { code: 'REQUEST_CANCELLED' } });
  });
});
