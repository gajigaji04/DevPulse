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
/**
 * @openapi
 * /api/health:
 *   get:
 *     tags: [Health]
 *     summary: 서버 상태 확인
 *     description: 버전 없는 고정 경로. 모니터링·Docker healthcheck 대상이라 응답 구조를 바꾸지 않는다.
 *     responses:
 *       200:
 *         description: 서버 정상
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthSuccessResponse'
 */
router.get('/health', healthController.getHealth);

// 버전별 비즈니스 API
router.use('/v1', v1Routes);

export default router;
