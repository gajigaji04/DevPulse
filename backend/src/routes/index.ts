import express from 'express';
import * as healthController from '../controllers/health.controller';
import * as projectController from '../controllers/project.controller';
import { sendSuccess } from '../utils/response';

const router = express.Router();

router.get('/', (_req, res) => {
  sendSuccess(res, null, { message: 'Welcome to the DevPulse API!' });
});

router.get('/health', healthController.getHealth);
router.get('/projects', projectController.getAllProjects);
router.get('/projects/:projectId', projectController.getProject);

export default router;
