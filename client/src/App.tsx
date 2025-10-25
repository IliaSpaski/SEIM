import React, { FC } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { I18nProvider, useI18n } from './i18n/i18nContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './pages/Dashboard';
import ProjectFormsDashboard from './pages/ProjectFormsDashboard';
import FormBuilder from './pages/FormBuilder';
import PublicFormView from './pages/PublicFormView';
import Profile from './pages/Profile';
import PublishForm from './pages/PublishForm';
import Settings from './pages/Settings';
import FormResponsesList from './pages/FormResponsesList';
import SingleResponseView from './pages/SingleResponseView';
import utilStyles from './styles/Utils.module.css';
import './index.css';

const AIAssistant: FC = () => {
    const { t } = useI18n();
    return <div className={utilStyles.pagePlaceholder}><h2>{t('formBuilder.aiAssistant')} ({t('settings.stub')})</h2><p>{t('aiAssistant.exploreCapabilities')}</p></div>;
};
const Analytics: FC = () => {
    const { t } = useI18n();
    return <div className={utilStyles.pagePlaceholder}><h2>{t('dashboard.analytics')} ({t('settings.stub')})</h2><p>{t('analytics.dataInsights')}</p></div>;
};
const PrivacyPolicy: FC = () => {
    const { t } = useI18n();
    return <div className={utilStyles.pagePlaceholder}><h2>{t('auth.privacyPolicy')} ({t('settings.stub')})</h2><p>{t('privacyPolicy.fullText')}</p></div>;
};
const TermsOfService: FC = () => {
    const { t } = useI18n();
    return <div className={utilStyles.pagePlaceholder}><h2>{t('auth.termsOfService')} ({t('settings.stub')})</h2><p>{t('termsOfService.fullText')}</p></div>;
};

const PrivateRoute: FC<{ children: React.ReactNode }> = ({ children }) => {
    const { token, loading } = useAuth();
    const { t } = useI18n();
    if (loading) {
        return <p className={utilStyles.loadingMessage}>{t('common.loadingAuth')}</p>;
    }
    return token ? <>{children}</> : <Navigate to="/login" />;
};


function App() {
    return (
        <Router>
            <I18nProvider>
                <AuthProvider>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/public-form/:shareSlug" element={<PublicFormView />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                        <Route path="/terms-of-service" element={<TermsOfService />} />

                        <Route
                            path="/dashboard"
                            element={
                                <PrivateRoute>
                                    <Dashboard />
                                </PrivateRoute>
                            }
                        />
                         <Route
                            path="/projects/:projectId/forms"
                            element={
                                <PrivateRoute>
                                    <ProjectFormsDashboard />
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/projects/:projectId/forms/new"
                            element={
                                <PrivateRoute>
                                    <FormBuilder />
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/forms/edit/:id"
                            element={
                                <PrivateRoute>
                                    <FormBuilder />
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/forms/:formId/responses"
                            element={
                                <PrivateRoute>
                                    <FormResponsesList />
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/forms/:formId/responses/:responseId"
                            element={
                                <PrivateRoute>
                                    <SingleResponseView />
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/forms/:id/publish"
                            element={
                                <PrivateRoute>
                                    <PublishForm />
                                </PrivateRoute>
                            }
                        />
                        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                        <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
                        <Route path="/ai-assistant" element={<PrivateRoute><AIAssistant /></PrivateRoute>} />
                        <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />

                        <Route path="/" element={<Navigate to="/dashboard" />} />
                        <Route path="*" element={<div className={utilStyles.pagePlaceholder}><h2>Not found</h2><p>Page not found</p></div>} />
                    </Routes>
                </AuthProvider>
            </I18nProvider>
        </Router>
    );
}

export default App;
