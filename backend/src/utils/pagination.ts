import type { PaginationMeta } from '../types/api.types';

/**
 * 페이지 정보(meta) 계산
 * 범위를 벗어난 page(예: 전체 3페이지인데 page=5)는 에러 대신 빈 목록 + meta로 응답한다.
 */
export const buildPaginationMeta = (
  page: number,
  limit: number,
  totalItems: number,
): PaginationMeta => {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1 && totalPages > 0,
  };
};

/** (page, limit) → 건너뛸 개수. Prisma 도입 시 findMany({ skip, take: limit })에 그대로 사용 */
export const getOffset = (page: number, limit: number): number => (page - 1) * limit;
