import type { NextFunction, Request, Response } from 'express';
import AppError from '../errors/AppError';

const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(`요청한 경로를 찾을 수 없습니다. - ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
};

export default notFound;
