// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import SampleDataBadge from './SampleDataBadge';
import { enableMocking } from './enableMocking';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe('Sample data label', () => {
  it('tells people the data on screen is made up', () => {
    render(<SampleDataBadge />);

    expect(screen.getByRole('status').textContent).toBe('Sample data');
  });
});

describe('enableMocking', () => {
  it('does not start the mock API when the switch is off', async () => {
    vi.stubEnv('VITE_USE_MOCKS', 'false');

    await expect(enableMocking()).resolves.toBeNull();
  });

  it('does not start the mock API when the switch is missing', async () => {
    vi.stubEnv('VITE_USE_MOCKS', '');

    await expect(enableMocking()).resolves.toBeNull();
  });
});
