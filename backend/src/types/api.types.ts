/**
 * 공통 API 응답 타입
 * - 성공: { status: 'success', data, message?, meta?, timestamp }  (utils/response.ts)
 * - 실패: { status: 'fail' | 'error', message, code, timestamp }  (middlewares/error.middleware.ts)
 */

export interface SuccessResponse<T> {
  status: 'success';
  data: T;
  message?: string;
  meta?: PaginationMeta; // 목록(페이지네이션) 응답에만 포함
  timestamp: string;
}

export interface ErrorResponse {
  status: 'fail' | 'error';
  message: string;
  code: string;
  timestamp: string;
}

export interface SuccessOptions {
  statusCode?: number;
  message?: string;
  meta?: PaginationMeta;
}

/** 목록 API 공통 쿼리 파라미터 (검증·기본값 적용 후 값) */
export interface PaginationQuery<S extends string = string> {
  page: number;
  limit: number;
  sortBy: S;
  order: 'asc' | 'desc';
}

/** 목록 응답의 페이지 정보 (SuccessResponse.meta) */
export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/** 목록 조회 서비스 반환값 → 컨트롤러에서 sendSuccess(res, items, { meta }) */
export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}
