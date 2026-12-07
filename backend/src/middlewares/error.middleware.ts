import type { NextFunction, Request, Response } from 'express';
import type { ErrorResponse } from '../types/api.types';

/**
 * AppError뿐 아니라 body-parser 등 외부 라이브러리 에러도 statusCode/code를 가질 수 있으므로
 * 공통 형태로 받는다. (statusCode가 없는 에러는 500 + 메시지 숨김)
 */
type HttpError = Error & {
  statusCode?: number;
  code?: string;
};

// Express는 인자 4개짜리 함수를 에러 미들웨어로 인식하므로 _next는 사용하지 않아도 유지해야 한다.
const errorHandler = (err: HttpError, _req: Request, res: Response, _next: NextFunction): void => {
  console.error(err.stack);

  const statusCode = err.statusCode || 500;

  const body: ErrorResponse = {
    status: statusCode >= 500 ? 'error' : 'fail',
    message: err.statusCode ? err.message : 'Internal Server Error',
    code: err.code || 'INTERNAL_SERVER_ERROR',
    timestamp: new Date().toISOString(),
  };

  res.status(statusCode).json(body);
};

export default errorHandler;
