import express from 'express';
import * as projectController from '../../controllers/project.controller';
import { validate } from '../../middlewares/validate.middleware';
import { projectIdSchema, projectListQuerySchema } from '../../schemas/project.schema';
import type { ProjectParams } from '../../types/project.types';

const router = express.Router();

// ?page=1&limit=20&sortBy=id&order=asc (모두 선택, 생략 시 기본값)
router.get('/', validate(projectListQuerySchema), projectController.getAllProjects);

router.get<ProjectParams>(
  '/:projectId',
  validate<ProjectParams>(projectIdSchema),
  projectController.getProject,
);

export default router;