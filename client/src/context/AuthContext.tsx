import React, { createContext, useState, useEffect, useContext, FC, useCallback, useRef } from 'react';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';
import { IUser, ICompany, IAuthContext } from '../types';
import { useI18n } from '../i18n/i18nContext';

const AuthContext = createContext<IAuthContext | undefined>(undefined);

export const AuthProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [user, setUser] = useState<IUser | null>(null);
    const [company, setCompany] = useState<ICompany | null>(null);
    const [authEntityType, setAuthEntityType] = useState<'user' | 'company' | null>(localStorage.getItem('authEntityType') as 'user' | 'company' || null);
    const [loading, setLoading] = useState<boolean>(true);
    const navigate = useNavigate();
    const { t, setLang, lang: currentAppLang } = useI18n();

    const initialLoadRef = useRef(true);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        setCompany(null);
        setAuthEntityType(null);
        localStorage.removeItem('token');
        localStorage.removeItem('authEntityType');
        localStorage.removeItem('userSettings'); // Keep for backward compatibility or remove if not needed
        delete API.defaults.headers.common['Authorization'];
        navigate('/login');
    }, [navigate]);

    const fetchAuthEntity = useCallback(async () => {
        if (!token) {
            setUser(null);
            setCompany(null);
            setLoading(false);
            return;
        }
        try {
            API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            if (authEntityType === 'user') {
                const res = await API.get<IUser>('/users/me');
                setUser(res.data);
                setCompany(null);
                if (initialLoadRef.current && res.data.settings?.language && res.data.settings.language !== currentAppLang) {
                    setLang(res.data.settings.language);
                }
            } else if (authEntityType === 'company') {
                const res = await API.get<ICompany>('/users/company-profile');
                setCompany(res.data);
                setUser(null);
                if (initialLoadRef.current && res.data.settings?.language && res.data.settings.language !== currentAppLang) {
                    setLang(res.data.settings.language);
                }
            } else {
                logout(); // Invalid authEntityType
            }
            initialLoadRef.current = false;

        } catch (error) {
            console.error(t('auth.invalidCredentials'), error);
            logout();
        } finally {
            setLoading(false);
        }
    }, [token, authEntityType, navigate, t, setLang, currentAppLang, logout]);

    useEffect(() => {
        fetchAuthEntity();
    }, [fetchAuthEntity]);

    const login = async (email: string, password: string) => {
        try {
            const res = await API.post<{ token: string, authEntityType: 'user' | 'company', companyId?: string }>('/auth/login', { email, password });
            setToken(res.data.token);
            setAuthEntityType(res.data.authEntityType);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('authEntityType', res.data.authEntityType);
            initialLoadRef.current = true;
            await fetchAuthEntity();
            navigate('/dashboard');
        } catch (err: any) {
            console.error(err.response ? err.response.data : err.message);
            throw err;
        }
    };

    const registerCompany = async (email: string, password: string, name: string) => {
        try {
            const res = await API.post<{ token: string, authEntityType: 'company' }>('/auth/register-company', { email, password, name });
            setToken(res.data.token);
            setAuthEntityType(res.data.authEntityType);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('authEntityType', res.data.authEntityType);
            initialLoadRef.current = true;
            await fetchAuthEntity();
            navigate('/company-dashboard'); // Redirect to company dashboard
        } catch (err: any) {
            console.error(err.response ? err.response.data : err.message);
            throw err;
        }
    };

    const authContextValue: IAuthContext = { token, user, company, authEntityType, loading, login, registerCompany, logout, fetchAuthEntity };

    return (
        <AuthContext.Provider value={authContextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
