import { apiRequest } from "./client";

export const getMyProjects = () => apiRequest("/projects/mine");
export const getProject = (id) => apiRequest(`/projects/${id}`);
export const createProject = (body) => apiRequest("/projects", { method: "POST", body });
export const updateProject = (id, body) => apiRequest(`/projects/${id}`, { method: "PUT", body });
export const submitProject = (id) => apiRequest(`/projects/${id}/submit`, { method: "PATCH" });
export const deleteProject = (id) => apiRequest(`/projects/${id}`, { method: "DELETE" });