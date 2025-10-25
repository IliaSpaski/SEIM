import React, { createContext, useState, useEffect, useContext, FC, useCallback, useRef } from 'react';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';
import { IUser, IAuthContext } from '../types';
import { useI18n } from '../i18n/i18nContext';

const AuthContext = createContext<IAuthContext | undefined>(undefined);

export const AuthProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [user, setUser] = useState<IUser | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const navigate = useNavigate();
    const { t, setLang, lang: currentAppLang } = useI18n();

    const initialLoadRef = useRef(true);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('userSettings');
        delete API.defaults.headers.common['Authorization'];
        navigate('/login');
    }, [navigate]);

    const fetchUser = useCallback(async () => {
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            const res = await API.get<IUser>('/users/me');
            setUser(res.data);

            if (initialLoadRef.current && res.data.settings?.language && res.data.settings.language !== currentAppLang) {
                setLang(res.data.settings.language);
            }
            initialLoadRef.current = false;

        } catch (error) {
            console.error(t('auth.invalidCredentials'), error);
            logout();
        } finally {
            setLoading(false);
        }
    }, [token, navigate, t, setLang, currentAppLang, logout]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const login = async (email: string, password: string) => {
        try {
            const res = await API.post<{ token: string }>('/auth/login', { email, password });
            setToken(res.data.token);
            localStorage.setItem('token', res.data.token);
            initialLoadRef.current = true;
            await fetchUser();
            navigate('/dashboard');
        } catch (err: any) {
            console.error(err.response ? err.response.data : err.message);
            throw err;
        }
    };

    const register = async (email: string, password: string) => {
        try {
            const res = await API.post<{ token: string }>('/auth/register', { email, password });
            setToken(res.data.token);
            localStorage.setItem('token', res.data.token);
            initialLoadRef.current = true;
            await fetchUser();
            navigate('/dashboard');
        } catch (err: any) {
            console.error(err.response ? err.response.data : err.message);
            throw err;
        }
    };

    const authContextValue: IAuthContext = { token, user, loading, login, register, logout, fetchUser };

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
