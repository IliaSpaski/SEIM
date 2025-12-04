import API from '../api/api';
import { IUser, IUserMin, IUserSettings, ICompanySettings } from '../types';

export const userService = {
    updateProfile: async (data: Partial<IUser>) => {
        const res = await API.put('/users/me', data);
        return res.data;
    },
    updateAvatar: async (file: File) => {
        const formData = new FormData();
        formData.append('avatar', file);
        const res = await API.put<{ avatarUrl: string }>('/users/me/avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data;
    },
    updateSettings: async (settings: IUserSettings) => {
        const res = await API.put('/users/me/settings', { settings });
        return res.data;
    },
    // Методы для компании (управление сотрудниками)
    getCompanyEmployees: async (companyId: string) => {
        const res = await API.get<IUser[]>(`/users/company/${companyId}`);
        return res.data;
    },
    createEmployee: async (companyId: string, data: any) => {
        const res = await API.post(`/users/company/${companyId}`, data);
        return res.data;
    },
    updateEmployee: async (companyId: string, userId: string, data: any) => {
        const res = await API.put(`/users/company/${companyId}/${userId}`, data);
        return res.data;
    },
    toggleEmployeeStatus: async (companyId: string, userId: string, isActive: boolean) => {
        // Используем PUT для обновления статуса
        const res = await API.put(`/users/company/${companyId}/${userId}`, { isActive });
        return res.data;
    },
    // Профиль компании
    updateCompanyProfile: async (data: any) => {
        const res = await API.put('/users/company-profile', data);
        return res.data;
    },
    updateCompanyAvatar: async (file: File) => {
        const formData = new FormData();
        formData.append('avatar', file);
        const res = await API.put<{ avatarUrl: string }>('/users/company-profile/avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data;
    }
};