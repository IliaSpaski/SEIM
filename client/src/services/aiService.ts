import API from '../api/api';
import { AIChatMessage, IForm } from '../types';

export const aiService = {
    generateForm: async (goal: string) => {
        const res = await API.post<Partial<IForm>>('/ai/generate-form', { goal });
        return res.data;
    },
    getChatHistory: async (formId: string) => {
        const res = await API.get<AIChatMessage[]>(`/ai/chat-history/${formId}`);
        return res.data;
    },
    sendMessage: async (formId: string, userMessage: string) => {
        const res = await API.post<{ response: string }>('/ai/chat', {
            formId,
            userMessage,
        });
        return res.data;
    }
};