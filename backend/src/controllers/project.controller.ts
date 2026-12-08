import type { Request, Response } from 'express';
import * as projectService from '../services/project.service';
import { sendSuccess } from '../utils/response';
import type { ProjectParams, ProjectResponse } from '../types/project.types';

// Express 5는 async 핸들러에서 reject된 Promise를 자동으로 next(err)에 전달하므로
// try/catch 없이 에러를 던지면 공통 에러 미들웨어가 처리한다.
export const getAllProjects = async (_req: Request, res: Response): Promise<void> => {
  const projects: ProjectResponse[] = await projectService.getAllProjects();
  sendSuccess(res, projects);
};

export const getProject = async (req: Request<ProjectParams>, res: Response): Promise<void> => {
  const { projectId } = req.params;
  // route param은 문자열이므로 도메인 타입(number)으로 변환
  // (양의 정수가 아닌 값은 라우트의 validate(projectIdSchema)에서 400으로 걸러짐)
  const project: ProjectResponse = await projectService.getProject(Number(projectId));
  sendSuccess(res, project);
};
