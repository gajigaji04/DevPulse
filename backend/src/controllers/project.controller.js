const projectService = require('../services/project.service');
const { sendSuccess } = require('../utils/response');

const getAllProjects = async (req, res, next) => {
  try {
    const projects = await projectService.getAllProjects();
    sendSuccess(res, projects);
  } catch (error) {
    next(error);
  }
};

const getProject = async (req, res, next) => {
  const { projectId } = req.params;

  try {
    const project = await projectService.getProject(projectId);
    sendSuccess(res, project);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProjects,
  getProject,
};
