import type { PaginatedResult } from '../types/api.types';
import type { Project, ProjectListQuery } from '../types/project.types';
import { buildPaginationMeta, getOffset } from '../utils/pagination';

// mock 데이터 (2-1 Prisma 도입 시 DB 조회로 교체)
const mockProjects: Project[] = [
  { id: 1, name: 'DevPulse' },
  { id: 2, name: 'ByteSieve' },
];

export const getAllProjects = async ({
  page,
  limit,
  sortBy,
  order,
}: ProjectListQuery): Promise<PaginatedResult<Project>> => {
  const direction = order === 'asc' ? 1 : -1;

  // 원본 배열을 바꾸지 않도록 복사 후 정렬
  const sortedProjects = [...mockProjects].sort((a, b) => {
    const left = a[sortBy];
    const right = b[sortBy];
    if (left < right) return -1 * direction;
    if (left > right) return 1 * direction;
    return 0;
  });

  const offset = getOffset(page, limit);
  const items = sortedProjects.slice(offset, offset + limit);

  return {
    items,
    meta: buildPaginationMeta(page, limit, sortedProjects.length),
  };
};

export const getProject = async (projectId: number): Promise<Project> => {
  return {
    id: projectId,
    name: 'DevPulse',
  };
};
