import type { Response } from 'express';
import type { SuccessOptions, SuccessResponse } from '../types/api.types';

/**
 * 공통 성공 응답 유틸리티
 * 형식: { status: 'success', data, message?, meta?, timestamp }
 * (실패 응답은 AppError + error.middleware에서 처리)
 */
export const sendSuccess = <T>(
  res: Response,
  data: T | null = null,
  { statusCode = 200, message, meta }: SuccessOptions = {},
): Response => {
  const body: SuccessResponse<T | null> = {
    status: 'success',
    data,
    ...(message ? { message } : {}),
    ...(meta ? { meta } : {}),
    timestamp: new Date().toISOString(),
  };

  return res.status(statusCode).json(body);
};

export const sendCreated = <T>(
  res: Response,
  data: T,
  options: Omit<SuccessOptions, 'statusCode'> = {},
): Response => sendSuccess(res, data, { ...options, statusCode: 201 });

export const sendNoContent = (res: Response): Response => res.status(204).end();
