import type { NextFunction, Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ZodType } from 'zod';
import AppError from '../errors/AppError';

/**
 * 요청의 body / params / query를 Zod 스키마로 검증한다.
 * 스키마는 { body?, params?, query? } 형태로 작성할 것.
 * 실패 시 400 VALIDATION_ERROR를 AppError로 넘겨 공통 에러 미들웨어가 응답하게 한다.
 */
export const validate = <P = ParamsDictionary>(schema: ZodType) => {
  return (req: Request<P>, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body as unknown,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const details = result.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join(', ');
      next(new AppError(`요청 데이터가 올바르지 않습니다. (${details})`, 400, 'VALIDATION_ERROR'));
      return;
    }

    next();
  };
};
