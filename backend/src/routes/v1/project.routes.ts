import express from 'express';
import * as projectController from '../../controllers/project.controller';
import { validate } from '../../middlewares/validate.middleware';
import { projectIdSchema, projectListQuerySchema } from '../../schemas/project.schema';
import type { ProjectParams } from '../../types/project.types';

const router = express.Router();

/**
 * @openapi
 * /api/v1/projects:
 *   get:
 *     tags: [Projects]
 *     summary: 프로젝트 목록 조회
 *     description: |
 *       페이지네이션·정렬을 지원한다. 모든 쿼리 파라미터는 선택이며 생략 시 기본값이 적용된다.
 *       존재하지 않는 페이지(`page` > `totalPages`)는 에러가 아니라 빈 `data`와 `meta`로 응답한다.
 *     parameters:
 *       - in: query
 *         name: page
 *         description: 페이지 번호 (1부터 시작)
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         description: 페이지 크기
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *       - in: query
 *         name: sortBy
 *         description: 정렬 필드
 *         schema: { type: string, enum: [id, name], default: id }
 *       - in: query
 *         name: order
 *         description: 정렬 방향
 *         schema: { type: string, enum: [asc, desc], default: asc }
 *     responses:
 *       200:
 *         description: 프로젝트 목록과 페이지 정보
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProjectListSuccessResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', validate(projectListQuerySchema), projectController.getAllProjects);

/**
 * @openapi
 * /api/v1/projects/{projectId}:
 *   get:
 *     tags: [Projects]
 *     summary: 프로젝트 상세 조회
 *     description: 현재는 임시 데이터라 존재하지 않는 id도 200으로 응답한다. (DB 도입 후 404 처리 예정)
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         description: 프로젝트 id (양의 정수)
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: 프로젝트 상세
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProjectSuccessResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get<ProjectParams>(
  '/:projectId',
  validate<ProjectParams>(projectIdSchema),
  projectController.getProject,
);

export default router;