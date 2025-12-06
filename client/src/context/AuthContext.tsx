import React, { createContext, useState, useEffect, useContext, FC, useCallback, useRef } from 'react';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';
import { IUser, ICompany, IAuthContext } from '../types';
import { useI18n } from '../i18n/i18nContext';
import { authService } from '../services/authService';
import { AUTH_ROLES } from '../constants';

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
        const theme = user?.settings?.theme || company?.settings?.theme || 'light';
        document.documentElement.setAttribute('data-theme', theme);
    }, [user?.settings?.theme, company?.settings?.theme]);

        useEffect(() => {
        let theme = 'light';

        if (user?.settings?.theme) {
            theme = user.settings.theme;
        } else if (company?.settings?.theme) {
            theme = company.settings.theme;
        } else {
            theme = localStorage.getItem('guestTheme') || 'light';
        }

        document.documentElement.setAttribute('data-theme', theme);
    }, [user?.settings?.theme, company?.settings?.theme]);
    
    const toggleGuestTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('guestTheme', newTheme);
    };

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
        setCompany(null);
        setAuthEntityType(null);
        localStorage.removeItem('token');
        localStorage.removeItem('authEntityType');
        localStorage.removeItem('userSettings');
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
            
            if (authEntityType) {
                const data = await authService.fetchMe(authEntityType);
                
                if (authEntityType === AUTH_ROLES.USER) {
                    const userData = data as IUser;
                    setUser(userData);
                    setCompany(null);
                    if (initialLoadRef.current && userData.settings?.language && userData.settings.language !== currentAppLang) {
                        setLang(userData.settings.language);
                    }
                } else if (authEntityType === AUTH_ROLES.COMPANY) {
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
            const data = await authService.login(email, password);
            setToken(data.token);
            setAuthEntityType(data.authEntityType);
            localStorage.setItem('token', data.token);
            localStorage.setItem('authEntityType', data.authEntityType);
            
            API.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            
            initialLoadRef.current = true;
            await fetchAuthEntity();

            if (data.authEntityType === AUTH_ROLES.USER) {
                navigate('/dashboard');
            } else if (data.authEntityType === AUTH_ROLES.COMPANY) {
                navigate('/company-dashboard');
            }
        } catch (err: any) {
            console.error(err.response ? err.response.data : err.message);
            throw err;
        }
    };

    const registerCompany = async (email: string, password: string, name: string) => {
        try {
            const data = await authService.registerCompany(email, password, name);
            setToken(data.token);
            setAuthEntityType(data.authEntityType);
            localStorage.setItem('token', data.token);
            localStorage.setItem('authEntityType', data.authEntityType);
            
            API.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            
            initialLoadRef.current = true;
            await fetchAuthEntity();
            navigate('/company-dashboard');
        } catch (err: any) {
            console.error(err.response ? err.response.data : err.message);
            throw err;
        }
    };

    const authContextValue: IAuthContext = { 
        token, user, company, authEntityType, loading, 
        login, registerCompany, logout, fetchAuthEntity,
        toggleGuestTheme 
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