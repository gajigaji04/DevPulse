import express from 'express';
import * as healthController from '../controllers/health.controller';
import v1Routes from './v1';
import { sendSuccess } from '../utils/response';

// /api
const router = express.Router();

router.get('/', (_req, res) => {
  sendSuccess(res, null, { message: 'Welcome to the DevPulse API!' });
});

// 헬스체크는 버전 없는 고정 경로 유지 (모니터링·Docker healthcheck 대상)
router.get('/health', healthController.getHealth);

// 버전별 비즈니스 API
router.use('/v1', v1Routes);

export default router;
