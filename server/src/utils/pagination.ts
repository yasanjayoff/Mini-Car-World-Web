import type { PaginationMeta } from './ApiResponse.js';

export function parsePagination(
  pageInput: unknown,
  limitInput: unknown,
  defaultLimit = 12,
  maxLimit = 50,
): { page: number; limit: number; skip: number } {
  const rawPage = Number(pageInput);
  const rawLimit = Number(limitInput);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), maxLimit)
      : defaultLimit;
  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  totalItems: number,
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
