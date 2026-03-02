import React, { FC, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { I18nProvider, useI18n } from './i18n/i18nContext';
import Footer from './components/Layout/Footer';
import utilStyles from './styles/Utils.module.css';
import layoutStyles from './styles/Layout.module.css';
import CookieBanner from './components/Layout/CookieBanner';
import Loader from './components/Layout/Loader';
import './index.css';
import API from './api/api';

const HomePage = React.lazy(() => import('./pages/HomePage'));
const Login = React.lazy(() => import('./components/Auth/Login'));
const UserRegister = React.lazy(() => import('./components/Auth/UserRegister'));
const CompanyRegister = React.lazy(() => import('./components/Auth/CompanyRegister'));
const RegisterSelection = React.lazy(() => import('./pages/RegisterSelection'));
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('./pages/ResetPassword'));
const PublicFormView = React.lazy(() => import('./pages/PublicFormView'));

const EmployeeDashboard = React.lazy(() => import('./pages/EmployeeDashboard'));
const ProjectFormsDashboard = React.lazy(() => import('./pages/ProjectFormsDashboard'));
const FormBuilder = React.lazy(() => import('./pages/FormBuilder'));
const FormResponsesList = React.lazy(() => import('./pages/FormResponsesList'));
const SingleResponseView = React.lazy(() => import('./pages/SingleResponseView'));
const PublishForm = React.lazy(() => import('./pages/PublishForm'));
const EmployeeProfile = React.lazy(() => import('./pages/EmployeeProfile'));
const EmployeeSettings = React.lazy(() => import('./pages/EmployeeSettings'));

const CompanyDashboard = React.lazy(() => import('./pages/CompanyDashboard'));
const CompanyProfile = React.lazy(() => import('./pages/CompanyProfile'));
const CompanyEmployees = React.lazy(() => import('./pages/CompanyEmployees'));

const AIAssistant = React.lazy(() => import('./pages/AIAssistant'));
const Analytics = React.lazy(() => import('./pages/Analytics'));
const AdminPage = React.lazy(() => import('./pages/AdminPage'));

const ContactPage = React.lazy(() => import('./pages/ContactPage'));
const AboutDeveloper = React.lazy(() => import('./pages/AboutDeveloper'));
const PrivacyPolicyPage = React.lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfServicePage = React.lazy(() => import('./pages/TermsOfService'));

const CspiSelection = React.lazy(() => import('./pages/CspiSelection'));
const CspiInterviewerPage = React.lazy(() => import('./pages/CspiInterviewerPage'));
const CspiAdminPage = React.lazy(() => import('./pages/CspiAdminPage'));
const TechDocsPage = React.lazy(() => import('./pages/TechDocsPage'));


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
            API.post('/tracking/visit').catch(() => { });
            sessionStorage.setItem('visited_today', today);
        }
    }, []);

    return (
        <Suspense fallback={<Loader />}>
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
                <Route path="/tech-docs" element={<TechDocsPage />} />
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
        </Suspense>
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