import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';

import env from './config/env';
import createSwaggerSpec from './config/swagger';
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

// 개발 전용 라우트 (production에서는 등록하지 않음 → 404 ROUTE_NOT_FOUND)
if (env.NODE_ENV !== 'production') {
  // API 문서 (OpenAPI 3.x, src/config/swagger.ts)
  // OpenAPI 명세는 외부 도구(Swagger UI, 코드 생성기 등)가 그대로 읽어야 하므로
  // 공통 응답 래퍼(sendSuccess) 없이 원본 JSON으로 응답한다.
  const swaggerSpec = createSwaggerSpec();
  app.get('/api-docs.json', (_req: Request, res: Response) => {
    res.json(swaggerSpec);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'DevPulse API Docs',
  }));

  // 테스트용 에러 발생 라우트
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
