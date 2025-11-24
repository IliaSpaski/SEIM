import React, { FC } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { I18nProvider, useI18n } from './i18n/i18nContext';
import Login from './components/Auth/Login';
import CompanyRegister from './components/Auth/CompanyRegister';
import EmployeeDashboard from './pages/EmployeeDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import CompanyProfile from './pages/CompanyProfile';
import CompanyEmployees from './pages/CompanyEmployees';
import ProjectFormsDashboard from './pages/ProjectFormsDashboard';
import FormBuilder from './pages/FormBuilder';
import PublicFormView from './pages/PublicFormView';
import EmployeeProfile from './pages/EmployeeProfile';
import PublishForm from './pages/PublishForm';
import EmployeeSettings from './pages/EmployeeSettings';
import FormResponsesList from './pages/FormResponsesList';
import SingleResponseView from './pages/SingleResponseView';
import AIAssistant from './pages/AIAssistant';
import Analytics from './pages/Analytics';
import Footer from './components/Layout/Footer';
import AboutDeveloper from './pages/AboutDeveloper'; 
import PrivacyPolicyPage from './pages/PrivacyPolicy'; 
import TermsOfServicePage from './pages/TermsOfService';

import utilStyles from './styles/Utils.module.css';
import './index.css';

const AIAssistantPlaceholder: FC = () => {
    const { t } = useI18n();
    return <div className={utilStyles.pagePlaceholder}><h2>{t('formBuilder.aiAssistant')}</h2><p>{t('aiAssistant.exploreCapabilities')}</p></div>;
};
const AnalyticsPlaceholder: FC = () => {
    const { t } = useI18n();
    return <div className={utilStyles.pagePlaceholder}><h2>{t('dashboard.analytics')}</h2><p>{t('analytics.dataInsights')}</p></div>;
};


interface PrivateRouteProps {
    children: React.ReactNode;
    allowedRoles?: ('user' | 'company')[];
}

const PrivateRoute: FC<PrivateRouteProps> = ({ children, allowedRoles }) => {
    const { token, authEntityType, loading } = useAuth();
    const { t } = useI18n();

    if (loading) {
        return <p className={utilStyles.loadingMessage}>{t('common.loadingAuth')}</p>;
    }

    if (!token) {
        return <Navigate to="/login" />;
    }

    if (allowedRoles && authEntityType && !allowedRoles.includes(authEntityType)) {
        return <div className={utilStyles.pagePlaceholder}><h2>{t('common.accessDenied')}</h2><p>{t('common.unauthorizedAccess')}</p><Link to="/dashboard">{t('common.goToDashboard')}</Link></div>;
    }

    return <>{children}</>;
};

const AppContent: FC = () => {
    const { authEntityType, loading } = useAuth();
    const { t } = useI18n();

    let initialRedirectPath = "/login";
    if (!loading) {
        if (authEntityType === 'user') {
            initialRedirectPath = "/dashboard";
        } else if (authEntityType === 'company') {
            initialRedirectPath = "/company-dashboard";
        }
    }

    return (
        <>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register-company" element={<CompanyRegister />} />
                <Route path="/public-form/:shareSlug" element={<PublicFormView />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} /> 
                <Route path="/terms-of-service" element={<TermsOfServicePage />} />
                <Route path="/about-developer" element={<AboutDeveloper />} />

                {/* Employee Routes */}
                <Route
                    path="/dashboard"
                    element={
                        <PrivateRoute allowedRoles={['user']}>
                            <EmployeeDashboard />
                        </PrivateRoute>
                    }
                />
                 <Route
                    path="/projects/:projectId/forms"
                    element={
                        <PrivateRoute allowedRoles={['user', 'company']}>
                            <ProjectFormsDashboard />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/projects/:projectId/forms/new"
                    element={
                        <PrivateRoute allowedRoles={['user']}>
                            <FormBuilder />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/forms/edit/:id"
                    element={
                        <PrivateRoute allowedRoles={['user', 'company']}>
                            <FormBuilder />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/forms/:formId/responses"
                    element={
                        <PrivateRoute allowedRoles={['user', 'company']}>
                            <FormResponsesList />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/forms/:formId/responses/:responseId"
                    element={
                        <PrivateRoute allowedRoles={['user', 'company']}>
                            <SingleResponseView />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/forms/:id/publish"
                    element={
                        <PrivateRoute allowedRoles={['user']}>
                            <PublishForm />
                        </PrivateRoute>
                    }
                />
                <Route path="/profile" element={<PrivateRoute allowedRoles={['user']}><EmployeeProfile /></PrivateRoute>} />
                <Route path="/settings" element={<PrivateRoute allowedRoles={['user']}><EmployeeSettings /></PrivateRoute>} />
                <Route
                    path="/ai-assistant/:projectId?/:formId?"
                    element={
                        <PrivateRoute allowedRoles={['user', 'company']}>
                            <AIAssistant />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/analytics/:projectId?/:formId?"
                    element={
                        <PrivateRoute allowedRoles={['user', 'company']}>
                            <Analytics />
                        </PrivateRoute>
                    }
                />

                {/* Company Admin Routes */}
                <Route
                    path="/company-dashboard"
                    element={
                        <PrivateRoute allowedRoles={['company']}>
                            <CompanyDashboard />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/company-profile"
                    element={
                        <PrivateRoute allowedRoles={['company']}>
                            <CompanyProfile />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/company/:companyId/employees"
                    element={
                        <PrivateRoute allowedRoles={['company']}>
                            <CompanyEmployees />
                        </PrivateRoute>
                    }
                />

                <Route path="/" element={<Navigate to={initialRedirectPath} replace />} />
                <Route path="*" element={<div className={utilStyles.pagePlaceholder}><h2>{t('notFound.title')}</h2><p>{t('notFound.message')}</p></div>} />
            </Routes>
            <Footer />
        </>
    );
};

function App() {
    return (
        <Router>
            <I18nProvider>
                <AuthProvider>
                    <AppContent />
                </AuthProvider>
            </I18nProvider>
        </Router>
    );
}

export default App;