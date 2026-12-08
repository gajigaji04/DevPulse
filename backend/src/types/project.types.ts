/**
 * Project 도메인 및 DTO 타입
 * Prisma Project 모델 도입 시 도메인 타입은 Prisma 생성 타입 기반으로 교체/확장 예정
 */
import type { PaginationQuery } from './api.types';

// ── 도메인 ──────────────────────────────────────────
export interface Project {
  id: number;
  name: string;
}

// ── 요청 DTO ────────────────────────────────────────
/** GET /api/v1/projects 정렬 가능 필드 (schemas/project.schema.ts의 sortBy enum이 이 상수를 사용) */
export const PROJECT_SORT_FIELDS = ['id', 'name'] as const;
export type ProjectSortField = (typeof PROJECT_SORT_FIELDS)[number];

/** GET /api/v1/projects 쿼리 파라미터 (검증·기본값 적용 후) */
export type ProjectListQuery = PaginationQuery<ProjectSortField>;

/** GET /api/v1/projects/:projectId 경로 파라미터 (Express route param은 항상 문자열) */
export interface ProjectParams {
  projectId: string;
}

// ── 응답 DTO ────────────────────────────────────────
/** 현재는 도메인과 동일. 응답에서 숨기거나 가공할 필드가 생기면 여기서 분리 */
export type ProjectResponse = Project;
