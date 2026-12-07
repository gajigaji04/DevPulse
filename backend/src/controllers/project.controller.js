const projectService = require('../services/project.service');
const { sendSuccess } = require('../utils/response');

// Express 5는 async 핸들러에서 reject된 Promise를 자동으로 next(err)에 전달하므로
// try/catch 없이 에러를 던지면 공통 에러 미들웨어가 처리한다.
const getAllProjects = async (req, res) => {
  const projects = await projectService.getAllProjects();
  sendSuccess(res, projects);
};

const getProject = async (req, res) => {
  const { projectId } = req.params;
  const project = await projectService.getProject(projectId);
  sendSuccess(res, project);
};

module.exports = {
  getAllProjects,
  getProject,
};
