import type { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';
import type { HealthResponse } from '../types/health.types';

export const getHealth = (_req: Request, res: Response): void => {
  const health: HealthResponse = {
    status: 'ok',
    uptime: process.uptime(),
  };
  sendSuccess(res, health);
};
