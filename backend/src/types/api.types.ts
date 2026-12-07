/**
 * 공통 API 응답 타입
 * - 성공: { status: 'success', data, message?, timestamp }  (utils/response.ts)
 * - 실패: { status: 'fail' | 'error', message, code, timestamp }  (middlewares/error.middleware.ts)
 */

export interface SuccessResponse<T> {
  status: 'success';
  data: T;
  message?: string;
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
}
