import API from '../api/api';
import { AUTH_ROLES } from '../constants';

export const authService = {
    login: async (email: string, password: string) => {
        const res = await API.post('/auth/login', { email, password });
        return res.data;
    },
    registerCompany: async (email: string, password: string, name: string) => {
        const res = await API.post('/auth/register-company', { email, password, name });
        return res.data;
    },
    fetchMe: async (authEntityType: string) => {
        if (authEntityType === AUTH_ROLES.USER) {
            const res = await API.get('/users/me');
            return res.data;
        } else if (authEntityType === AUTH_ROLES.COMPANY) {
            const res = await API.get('/users/company-profile');
            return res.data;
        }
        throw new Error('Invalid auth entity type');
    },
    forgotPassword: async (email: string) => {
        const res = await API.post('/auth/forgot-password', { email });
        return res.data;
    },
    resetPassword: async (token: string, password: string) => {
        const res = await API.post('/auth/reset-password', { token, password });
        return res.data;
    }
};