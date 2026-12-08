/**
 * Project 도메인 및 DTO 타입
 * Prisma Project 모델 도입 시 도메인 타입은 Prisma 생성 타입 기반으로 교체/확장 예정
 */

// ── 도메인 ──────────────────────────────────────────
export interface Project {
  id: number;
  name: string;
}

// ── 요청 DTO ────────────────────────────────────────
/** GET /api/v1/projects/:projectId 경로 파라미터 (Express route param은 항상 문자열) */
export interface ProjectParams {
  projectId: string;
}

// ── 응답 DTO ────────────────────────────────────────
/** 현재는 도메인과 동일. 응답에서 숨기거나 가공할 필드가 생기면 여기서 분리 */
export type ProjectResponse = Project;
