import type { Project } from '../types/project.types';

export const getAllProjects = async (): Promise<Project[]> => {
  return [
    { id: 1, name: 'DevPulse' },
    { id: 2, name: 'ByteSieve' },
  ];
};

export const getProject = async (projectId: number): Promise<Project> => {
  return {
    id: projectId,
    name: 'DevPulse',
  };
};
