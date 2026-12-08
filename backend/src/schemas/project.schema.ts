import { z } from 'zod';
import { PROJECT_SORT_FIELDS } from '../types/project.types';

// validate 미들웨어가 { body, params, query } 형태로 검사하므로 스키마도 같은 구조로 정의한다.
export const projectIdSchema = z.object({
  params: z.object({
    projectId: z.coerce.number().int().positive(),
  }),
});

// GET /api/v1/projects 페이지네이션·정렬 쿼리 (docs/api-conventions.md 6절)
// 쿼리스트링은 항상 문자열이므로 coerce로 숫자 변환, 생략 시 기본값 적용
export const projectListQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.enum(PROJECT_SORT_FIELDS).default('id'),
    order: z.enum(['asc', 'desc']).default('asc'),
  }),
});
