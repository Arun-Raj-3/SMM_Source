import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '../shared/api/baseApi';

// A factory so tests can start from an empty store; the app uses the single `store` below.
export const makeStore = () =>
  configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });

export const store = makeStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
