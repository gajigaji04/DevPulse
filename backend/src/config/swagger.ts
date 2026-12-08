import path from 'path';
import swaggerJSDoc from 'swagger-jsdoc';
import env from './env';

/**
 * OpenAPI 3.x 명세 설정
 * - 공통 스키마(components): 이 파일에 정의 (src/types/*.types.ts와 일치시킬 것)
 * - 경로(paths): 각 라우트 파일의 `@openapi` JSDoc 주석에 정의 → swagger-jsdoc이 수집
 * - 노출: production이 아닐 때만 /api-docs, /api-docs.json 등록 (app.ts, /test 라우트와 같은 정책)
 */
const definition: swaggerJSDoc.OAS3Definition = {
  openapi: '3.0.3',
  info: {
    title: 'DevPulse API',
    version: '1.0.0',
    description:
      'Git 활동 내역과 API 서버 상태를 통합 관리·모니터링하는 개인 개발자용 대시보드 API.\n\n' +
      '- 성공 응답: `{ status: "success", data, message?, meta?, timestamp }`\n' +
      '- 실패 응답: `{ status: "fail" | "error", message, code, timestamp }`',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: '로컬 개발 서버',
    },
  ],
  tags: [
    { name: 'Health', description: '서버 상태 확인' },
    { name: 'Projects', description: '프로젝트 관리 (현재 임시 데이터)' },
  ],
  components: {
    schemas: {
      // ── 공통 응답 (types/api.types.ts) ─────────────────
      SuccessResponse: {
        type: 'object',
        description: '공통 성공 응답. 각 API는 `data`(필요 시 `meta`)를 구체화해서 사용한다.',
        required: ['status', 'data', 'timestamp'],
        properties: {
          status: { type: 'string', enum: ['success'], example: 'success' },
          data: { description: 'API별 응답 데이터', nullable: true },
          message: { type: 'string', description: '선택 메시지' },
          meta: { $ref: '#/components/schemas/PaginationMeta' },
          timestamp: { type: 'string', format: 'date-time', example: '2026-12-08T09:00:00.000Z' },
        },
      },
      ErrorResponse: {
        type: 'object',
        description:
          '공통 에러 응답. 4xx는 `status: "fail"`, 5xx는 `status: "error"`. ' +
          'AppError가 아닌 예외는 500 + `Internal Server Error`로 메시지를 숨긴다.',
        required: ['status', 'message', 'code', 'timestamp'],
        properties: {
          status: { type: 'string', enum: ['fail', 'error'], example: 'fail' },
          message: { type: 'string', example: '요청 데이터가 올바르지 않습니다. (query.page: Too small: expected number to be >0)' },
          code: { type: 'string', example: 'VALIDATION_ERROR' },
          timestamp: { type: 'string', format: 'date-time', example: '2026-12-08T09:00:00.000Z' },
        },
      },
      PaginationMeta: {
        type: 'object',
        description: '목록(페이지네이션) 응답에만 포함되는 페이지 정보',
        required: ['page', 'limit', 'totalItems', 'totalPages', 'hasNext', 'hasPrevious'],
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 20 },
          totalItems: { type: 'integer', example: 2 },
          totalPages: { type: 'integer', example: 1 },
          hasNext: { type: 'boolean', example: false },
          hasPrevious: { type: 'boolean', example: false },
        },
      },

      // ── 도메인 (types/health.types.ts, types/project.types.ts) ──
      Health: {
        type: 'object',
        required: ['status', 'uptime'],
        properties: {
          status: { type: 'string', enum: ['ok'], example: 'ok' },
          uptime: { type: 'number', description: '프로세스 가동 시간(초)', example: 12.34 },
        },
      },
      Project: {
        type: 'object',
        required: ['id', 'name'],
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'DevPulse' },
        },
      },

      // ── API별 성공 응답 (SuccessResponse 구체화) ──────────
      HealthSuccessResponse: {
        allOf: [
          { $ref: '#/components/schemas/SuccessResponse' },
          {
            type: 'object',
            properties: { data: { $ref: '#/components/schemas/Health' } },
          },
        ],
      },
      ProjectSuccessResponse: {
        allOf: [
          { $ref: '#/components/schemas/SuccessResponse' },
          {
            type: 'object',
            properties: { data: { $ref: '#/components/schemas/Project' } },
          },
        ],
      },
      ProjectListSuccessResponse: {
        allOf: [
          { $ref: '#/components/schemas/SuccessResponse' },
          {
            type: 'object',
            required: ['meta'],
            properties: {
              data: { type: 'array', items: { $ref: '#/components/schemas/Project' } },
              meta: { $ref: '#/components/schemas/PaginationMeta' },
            },
          },
        ],
      },
    },
    responses: {
      ValidationError: {
        description: '요청 데이터 검증 실패 (`VALIDATION_ERROR`)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      InternalServerError: {
        description: '서버 내부 오류 (`INTERNAL_SERVER_ERROR`)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              status: 'error',
              message: 'Internal Server Error',
              code: 'INTERNAL_SERVER_ERROR',
              timestamp: '2026-12-08T09:00:00.000Z',
            },
          },
        },
      },
    },
  },
};

// 라우트 파일의 주석을 읽어 명세를 만든다. 문서를 노출하는 환경(app.ts의 개발 전용 블록)에서만 호출해
// production에서는 파일 탐색·파싱 자체를 하지 않는다.
// 개발(tsx: src/**/*.ts)과 빌드 결과(node: dist/**/*.js) 모두에서 동작한다.
// (tsc는 기본 설정에서 JSDoc 주석을 출력 파일에 유지한다)
const createSwaggerSpec = (): object =>
  swaggerJSDoc({
    definition,
    apis: [path.join(__dirname, '../routes/**/*.{ts,js}').replace(/\\/g, '/')],
  });

export default createSwaggerSpec;
