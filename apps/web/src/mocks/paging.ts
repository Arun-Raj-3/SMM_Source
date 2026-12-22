import type { ApiListResponse } from '@smm/shared-types';

export const defaultPageSize = 10;
export const maxPageSize = 50;

export type PagingResult =
  | { ok: true; page: number; pageSize: number }
  | { ok: false; problems: Record<string, string> };

function readPositiveInteger(raw: string | null, fallback: number, max: number): number | null {
  if (raw === null) return fallback;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= max ? value : null;
}

/** Reads `page` (from 1) and `pageSize` (1 to 50) from the query string. */
export function readPaging(url: URL): PagingResult {
  const page = readPositiveInteger(url.searchParams.get('page'), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = readPositiveInteger(url.searchParams.get('pageSize'), defaultPageSize, maxPageSize);
  const problems: Record<string, string> = {};
  if (page === null) problems.page = 'Use a whole number from 1.';
  if (pageSize === null) problems.pageSize = `Use a whole number from 1 to ${maxPageSize}.`;
  return page !== null && pageSize !== null ? { ok: true, page, pageSize } : { ok: false, problems };
}

/** Cuts one page out of the full list and describes it in the standard page object. */
export function paginate<T>(items: T[], page: number, pageSize: number): ApiListResponse<T> {
  const start = (page - 1) * pageSize;
  return { data: items.slice(start, start + pageSize), page: { page, pageSize, total: items.length } };
}
