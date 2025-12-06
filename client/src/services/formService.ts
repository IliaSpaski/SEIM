import API from '../api/api';
import { IForm, IResponse, IPaginatedResponse } from '../types'; 

export const formService = {
    getById: async (id: string) => {
        const res = await API.get<IForm>(`/forms/${id}`);
        return res.data;
    },
    getByProject: async (projectId: string) => {
        const res = await API.get<IForm[]>(`/forms/project/${projectId}`);
        return res.data;
    },
    create: async (projectId: string, data: Partial<IForm>) => {
        const res = await API.post<IForm>(`/forms/project/${projectId}`, data);
        return res.data;
    },
    update: async (id: string, data: Partial<IForm>) => {
        const res = await API.put<IForm>(`/forms/${id}`, data);
        return res.data;
    },
    delete: async (id: string) => {
        const res = await API.delete(`/forms/${id}`);
        return res.data;
    },
    getPublic: async (slug: string) => {
        const res = await API.get<IForm>(`/public/forms/${slug}`);
        return res.data;
    },
    submitPublic: async (slug: string, answers: any[]) => {
        const res = await API.post<{ msg: string }>(`/public/forms/${slug}/submit`, { answers });
        return res.data;
    },
    exportCsv: async (formId: string) => {
        return await API.get(`/forms/${formId}/responses/export/csv`, {
            responseType: 'blob'
        });
    },
    getResponses: async (formId: string, page: number = 1, limit: number = 10) => {
        const res = await API.get<IPaginatedResponse<IResponse>>(`/forms/${formId}/responses`, {
            params: { page, limit }
        });
        return res.data;
    },

    uploadFile: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const res = await API.post<{ url: string, filePath: string }>('/upload/response', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data;
    }
};