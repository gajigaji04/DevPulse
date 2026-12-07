const express = require('express');
const router = express.Router();
const healthController = require('../controllers/health.controller');
const projectController = require('../controllers/project.controller');
const { sendSuccess } = require('../utils/response');

router.get('/', (req, res) => {
  sendSuccess(res, null, { message: 'Welcome to the DevPulse API!' });
});

router.get('/health', healthController.getHealth);
router.get('/projects', projectController.getAllProjects);
router.get('/projects/:projectId', projectController.getProject);

module.exports = router;
