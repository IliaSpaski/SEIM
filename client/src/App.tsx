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
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AboutDeveloper from './pages/AboutDeveloper';
import PrivacyPolicyPage from './pages/PrivacyPolicy';
import TermsOfServicePage from './pages/TermsOfService';
import HomePage from './pages/HomePage';
import ContactPage from './pages/ContactPage';
import utilStyles from './styles/Utils.module.css';
import layoutStyles from './styles/Layout.module.css';
import AdminPage from './pages/AdminPage';
import CookieBanner from './components/Layout/CookieBanner';
import Loader from './components/Layout/Loader';
import UserRegister from './components/Auth/UserRegister';
import RegisterSelection from './pages/RegisterSelection';
import CspiInterviewerPage from './pages/CspiInterviewerPage';
import CspiAdminPage from './pages/CspiAdminPage';
import CspiSelection from './pages/CspiSelection';
import './index.css';
import API from './api/api';

interface PrivateRouteProps {
    children: React.ReactNode;
    allowedRoles?: ('user' | 'company')[];
}
const PrivateRoute: FC<PrivateRouteProps> = ({ children, allowedRoles }) => {
    const { token, authEntityType, loading } = useAuth();
    const { t } = useI18n();
    if (loading) {
        return <Loader />;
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
    React.useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        const lastVisit = sessionStorage.getItem('visited_today');
        
        if (lastVisit !== today) {
            API.post('/tracking/visit').catch(() => {});
            sessionStorage.setItem('visited_today', today);
        }
    }, []);

    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/contacts" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/cspi/interviewer" element={<CspiInterviewerPage />} />
            <Route path="/cspi/admin" element={<CspiAdminPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register-select" element={<RegisterSelection />} />
            <Route path="/register" element={<UserRegister />} />
            <Route path="/register-company" element={<CompanyRegister />} />
            <Route path="/about-developer" element={<AboutDeveloper />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/public-form/:shareSlug" element={<PublicFormView />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/cspi" element={<CspiSelection />} />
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

            <Route path="*" element={<div className={utilStyles.pagePlaceholder}><h2>{t('notFound.title')}</h2><p>{t('notFound.message')}</p></div>} />
        </Routes>
    );
};

function App() {
    return (
        <Router>
            <I18nProvider>
                <AuthProvider>
                    <div className={layoutStyles.appContainer}>
                        <AppContent />
                        <Footer />
                        <CookieBanner />
                    </div>
                </AuthProvider>
            </I18nProvider>
        </Router>
    );
}

export default App;