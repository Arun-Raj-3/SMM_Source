import { delay } from 'msw';

export type Simulation = 'delay' | 'timeout' | 'error';

/** How long `simulate=delay` holds a response back. Tests shorten it. */
export const mockSettings = { slowResponseMs: 2000 };

const specialIdPrefix = 'simulate-';

/**
 * Reads which failure a request asks for: `?simulate=delay|timeout|error` on any
 * mocked endpoint, or an id such as `simulate-error` on a detail endpoint.
 */
export function readSimulation(url: URL, id?: string): Simulation | null {
  const requested = url.searchParams.get('simulate') ?? (id?.startsWith(specialIdPrefix) ? id.slice(specialIdPrefix.length) : null);
  return requested === 'delay' || requested === 'timeout' || requested === 'error' ? requested : null;
}

/** True for a known simulation id such as `simulate-error`. A mistyped one is not, so it gets the normal 404. */
export function isSimulationId(id: string): boolean {
  return readSimulation(new URL('http://localhost'), id) !== null;
}

/**
 * Waits as long as the simulation needs. A timeout never answers, so the client's own
 * timeout (30 seconds in the app) is what ends the request. Returns true when the
 * handler should answer with a server error instead of data.
 */
export async function applySimulation(simulation: Simulation | null): Promise<boolean> {
  if (simulation === 'delay') {
    await delay(mockSettings.slowResponseMs);
  }
  if (simulation === 'timeout') {
    await delay('infinite');
  }
  return simulation === 'error';
}
