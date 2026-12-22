// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { AxiosError, type AxiosResponse } from 'axios';
import { apiClient } from '../shared/api/client';
import { baseApi } from '../shared/api/baseApi';
import { makeStore } from './store';
import { useAppDispatch, useAppSelector } from './hooks';

const testApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getThing: build.query<{ id: number }, void>({ query: () => ({ url: '/things/1' }) }),
  }),
});

function ThingView() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.api.queries['getThing(undefined)']?.status ?? 'none');
  return <button onClick={() => void dispatch(testApi.endpoints.getThing.initiate())}>{status}</button>;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('store and typed hooks', () => {
  it('has the api reducer registered under the api key', () => {
    expect(Object.keys(makeStore().getState())).toEqual(['api']);
    expect(baseApi.reducerPath).toBe('api');
  });

  it('lets components read state and dispatch inside the provider', async () => {
    vi.spyOn(apiClient, 'request').mockResolvedValue({ data: { id: 1 } } as AxiosResponse);

    render(
      <Provider store={makeStore()}>
        <ThingView />
      </Provider>,
    );
    expect(screen.getByRole('button').textContent).toBe('none');

    screen.getByRole('button').click();

    await waitFor(() => expect(screen.getByRole('button').textContent).toBe('fulfilled'));
  });

  it('stores the mapped error when an endpoint request fails', async () => {
    vi.spyOn(apiClient, 'request').mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));

    const result = await makeStore().dispatch(testApi.endpoints.getThing.initiate());

    expect(result.error).toMatchObject({ code: 'NETWORK_ERROR' });
  });
});
