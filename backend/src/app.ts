import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';

import env from './config/env';
import routes from './routes';
import AppError from './errors/AppError';
import { sendSuccess } from './utils/response';
import errorHandler from './middlewares/error.middleware';
import requestLogger from './middlewares/request-logger.middleware';
import notFoundHandler from './middlewares/not-found.middleware';

const app = express();

// 1. 보안 및 공통 요청 처리
app.use(helmet());
app.use(cors({
  origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. 요청 로깅
app.use(requestLogger);

// 3. 정적 파일 제공 (필요한 경우에만 유지)
app.use(express.static('public'));

// 4. Root API
app.get('/', (_req: Request, res: Response) => {
  sendSuccess(res, null, { message: 'Welcome to the DevPulse API!' });
});

// 5. API Routes
app.use('/api', routes);

// 테스트용 에러 발생 라우트 (개발 환경에서만 활성화)
if (env.NODE_ENV !== 'production') {
  app.use('/test', async (req: Request, res: Response): Promise<void> => {
    // query string으로 에러 종류 분기 테스트
    if (req.query.type === 'project-not-found') {
      throw new AppError('프로젝트를 찾을 수 없습니다.', 404, 'PROJECT_NOT_FOUND');
    }
    if (req.query.type === 'server-error') {
      throw new Error('데이터베이스 연결 실패 등 예상치 못한 에러!'); // 500 처리 확인용
    }
    if (req.query.type === 'async-error') {
      // async 핸들러의 reject도 Express 5가 errorHandler로 전달하는지 확인용
      await Promise.reject(new AppError('외부 서비스 응답 없음', 503, 'ASYNC_FAILURE'));
    }
    res.send('Test Router');
  });
}

// 6. 404 처리
app.use(notFoundHandler);

// 7. 공통 에러 처리
app.use(errorHandler);

export default app;
