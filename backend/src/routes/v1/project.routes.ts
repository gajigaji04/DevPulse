import express from 'express';
import * as projectController from '../../controllers/project.controller';
import { validate } from '../../middlewares/validate.middleware';
import { projectIdSchema } from '../../schemas/project.schema';
import type { ProjectParams } from '../../types/project.types';

const router = express.Router();

router.get('/', projectController.getAllProjects);

router.get<ProjectParams>(
  '/:projectId',
  validate<ProjectParams>(projectIdSchema),
  projectController.getProject,
);

export default router;