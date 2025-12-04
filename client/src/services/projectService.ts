import API from '../api/api';
import { IProject, IUserMin } from '../types';

export const projectService = {
    getAll: async () => {
        const res = await API.get<IProject[]>('/projects');
        return res.data;
    },
    getById: async (id: string) => {
        const res = await API.get<IProject>(`/projects/${id}`);
        return res.data;
    },
    create: async (data: { name: string; description: string }) => {
        const res = await API.post<IProject>('/projects', data);
        return res.data;
    },
    update: async (id: string, data: Partial<IProject>) => {
        const res = await API.put<IProject>(`/projects/${id}`, data);
        return res.data;
    },
    delete: async (id: string) => {
        const res = await API.delete(`/projects/${id}`);
        return res.data;
    },
    getEmployeesForAssignment: async (projectId: string) => {
        const res = await API.get<IUserMin[]>(`/projects/${projectId}/employees`);
        return res.data;
    }
};