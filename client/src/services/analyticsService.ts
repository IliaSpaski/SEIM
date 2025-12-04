import API from '../api/api';
import { IProjectAnalytics, IFormAnalytics, IFormResponsesBreakdown } from '../types';

export const analyticsService = {
    getProjectsOverview: async () => {
        const res = await API.get<IProjectAnalytics[]>('/analytics/projects');
        return res.data;
    },
    getFormsAnalytics: async (projectId: string) => {
        const res = await API.get<IFormAnalytics[]>(`/analytics/projects/${projectId}/forms`);
        return res.data;
    },
    getFormBreakdown: async (formId: string) => {
        const res = await API.get<IFormResponsesBreakdown>(`/analytics/forms/${formId}/responses-breakdown`);
        return res.data;
    }
};