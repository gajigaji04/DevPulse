import type { NextFunction, Request, Response } from 'express';

const requestLogger = (req: Request, _res: Response, next: NextFunction): void => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
};

export default requestLogger;
