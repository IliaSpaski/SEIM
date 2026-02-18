import React, { createContext, useState, useEffect, useContext, FC, useCallback, useRef } from 'react';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';
import { IUser, ICompany, IAuthContext } from '../types';
import { useI18n } from '../i18n/i18nContext';
import { authService } from '../services/authService';
import { AUTH_ROLES } from '../constants';
import { jwtDecode } from "jwt-decode";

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
    useEffect(() => {
        const theme = user?.settings?.theme || company?.settings?.theme || localStorage.getItem('guestTheme') || 'light';
        document.documentElement.setAttribute('data-theme', theme);
    }, [user?.settings?.theme, company?.settings?.theme]);

    const toggleGuestTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('guestTheme', newTheme);
    };

    const logout = useCallback(async (arg?: string | any) => {

        const reason = (typeof arg === 'string') ? arg : 'Manual Logout';

        if (localStorage.getItem('token')) {
            await authService.logoutLog(reason);
        }

        setToken(null);
        setUser(null);
        setCompany(null);
        setAuthEntityType(null);
        localStorage.removeItem('token');
        localStorage.removeItem('authEntityType');

        delete API.defaults.headers.common['Authorization'];
        navigate('/login');
    }, [navigate]);


    useEffect(() => {
        if (token) {
            try {
                const decoded: any = jwtDecode(token);
                const currentTime = Date.now() / 1000;

                if (decoded.exp < currentTime) {
                    logout('Session Expired (On Load)');
                } else {
                    const timeUntilExpiry = (decoded.exp - currentTime) * 1000;

                    const timeoutId = setTimeout(() => {
                        logout('Auto Logout (Session Expired)');
                    }, timeUntilExpiry - 10000);

                    return () => clearTimeout(timeoutId);
                }
            } catch (e) {
                logout('Invalid Token');
            }
        }
    }, [token, logout]);


    const fetchAuthEntity = useCallback(async () => {
        const currentToken = localStorage.getItem('token');
        if (!currentToken) {
            setUser(null);
            setCompany(null);
            setLoading(false);
            return;
        }
        try {
            API.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;

            const currentType = localStorage.getItem('authEntityType') || authEntityType;

            if (currentType) {
                const data = await authService.fetchMe(currentType);

                if (currentType === AUTH_ROLES.USER) {
                    const userData = data as IUser;
                    setUser(userData);
                    setCompany(null);
                    if (initialLoadRef.current && userData.settings?.language && userData.settings.language !== currentAppLang) {
                        setLang(userData.settings.language);
                    }
                } else if (currentType === AUTH_ROLES.COMPANY) {
                    const companyData = data as ICompany;
                    setCompany(companyData);
                    setUser(null);
                    if (initialLoadRef.current && companyData.settings?.language && companyData.settings.language !== currentAppLang) {
                        setLang(companyData.settings.language);
                    }
                }
            } else {
                logout();
            }
            initialLoadRef.current = false;

        } catch (error) {
            console.error("Auth fetch error", error);
            logout();
        } finally {
            setLoading(false);
        }
    }, [authEntityType, navigate, t, setLang, currentAppLang, logout]);

    useEffect(() => {
        fetchAuthEntity();
    }, [fetchAuthEntity]);

    const setAuthSuccess = async (newToken: string, type: 'user' | 'company') => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('authEntityType', type);

        setToken(newToken);
        setAuthEntityType(type);

        API.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

        await fetchAuthEntity();
    };

    const login = async (email: string, password: string) => {
        try {
            const data = await authService.login(email, password);
            if (data.token) {
                await setAuthSuccess(data.token, data.authEntityType);
                if (data.authEntityType === AUTH_ROLES.USER) navigate('/dashboard');
                else navigate('/company-dashboard');
            }
        } catch (err: any) {
            console.error(err);
            throw err;
        }
    };

    const registerCompany = async (email: string, password: string, name: string) => {
        try {
            const data = await authService.registerCompany(email, password, name);
            await setAuthSuccess(data.token, data.authEntityType);
            navigate('/company-dashboard');
        } catch (err: any) {
            console.error(err);
            throw err;
        }
    };

    const authContextValue: IAuthContext = {
        token, user, company, authEntityType, loading,
        login, registerCompany, logout, fetchAuthEntity,
        toggleGuestTheme,
        setAuthSuccess
    };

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