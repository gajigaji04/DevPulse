import express from 'express';
import * as projectController from '../../controllers/project.controller';

// /api/v1/projects
const router = express.Router();

router.get('/', projectController.getAllProjects);
router.get('/:projectId', projectController.getProject);

export default router;
