// src/api/projectService.js
import axios from './axios';

const API_URL = '/projects';

const getProjects = () => {
  return axios.get(API_URL);
};

const getProjectById = (id) => {
  return axios.get(`${API_URL}/${id}`);
};

const getProjectBySlug = (slug) => {
  return axios.get(`${API_URL}/slug/${slug}`);
};

const createProject = (projectData) => {
  // Layihələrdə fayl yükləmə olmadığı üçün birbaşa JSON göndəririk
  return axios.post(API_URL, projectData);
};

const updateProject = (id, projectData) => {
  return axios.patch(`${API_URL}/${id}`, projectData);
};

const deleteProject = (id) => {
  return axios.delete(`${API_URL}/${id}`);
};

const projectService = {
  getProjects,
  getProjectById,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
};

export default projectService;