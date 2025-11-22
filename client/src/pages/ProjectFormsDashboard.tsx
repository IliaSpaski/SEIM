import React, { useEffect, useState, FC, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import FormCard from '../components/Dashboard/FormCard';
import API from '../api/api';
import { IForm, IProject } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import projectFormsStyles from '../styles/ProjectFormsDashboard.module.css';
import { useAuth } from '../context/AuthContext';

const ProjectFormsDashboard: FC = () => {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<IProject | null>(null);
    const [forms, setForms] = useState<IForm[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const { t } = useI18n();
    const { authEntityType } = useAuth(); 

    const fetchProjectAndForms = useCallback(async () => {
        if (!projectId) {
            const redirectPath = authEntityType === 'user' ? '/dashboard' : '/company-dashboard';
            navigate(redirectPath); 
            return;
        }
        try {
            setLoading(true);
            const projectRes = await API.get<IProject>(`/projects/${projectId}`);
            setProject(projectRes.data);

            const formsRes = await API.get<IForm[]>(`/forms/project/${projectId}`);
            setForms(formsRes.data);
            setLoading(false);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingData'));
            setLoading(false);
            const redirectPath = authEntityType === 'user' ? '/dashboard' : '/company-dashboard';
            navigate(redirectPath);
        }
    }, [projectId, t, navigate, authEntityType]);

    useEffect(() => {
        fetchProjectAndForms();
    }, [fetchProjectAndForms]);

    const handleDeleteForm = async (formId: string) => {
        try {
            setLoading(true);
            await API.delete(`/forms/${formId}`);
            setSuccess(t('formBuilder.formDeletedSuccess'));
            setError('');
            fetchProjectAndForms(); 
        } catch (err: any) {
            setError(err.response?.data?.msg || t('formBuilder.formDeleteError'));
            setSuccess('');
        } finally {
            setLoading(false);
        }
    };

    const handleAiAssistClick = (formId: string, projectId: string) => {
        navigate(`/ai-assistant/${projectId}/${formId}`);
    };

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;
    if (error && (!project || !forms.length)) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (!project) return <p className={utilStyles.emptyState}>{t('dashboard.projectNotFound')}</p>;

    const backToDashboardLink = authEntityType === 'user' ? '/dashboard' : '/company-dashboard';

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('dashboard.projectForms')} <span className={utilStyles.textSecondary}>({project.name})</span></h1>
                    <Link to={backToDashboardLink} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`} style={{ marginBottom: '20px' }}>
                        {t('responses.backToProjectForms')}
                    </Link>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('dashboard.forms')}</h2>
                        <div className={dashboardStyles.dashboardSectionHeader}>
                            {authEntityType === 'user' && ( 
                                <Link to={`/projects/${projectId}/forms/new`} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                                    {t('dashboard.createForm')}
                                </Link>
                            )}
                        </div>
                        {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                        {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}
                        <div className={`${utilStyles.grid} ${utilStyles.gridCol3}`}>
                            {forms.length === 0 ? (
                                <p className={utilStyles.emptyState}>{t('dashboard.noFormsInProject')}</p>
                            ) : (
                                forms.map(form => (
                                    <FormCard
                                        key={form._id}
                                        form={form}
                                        onDelete={handleDeleteForm}
                                        isCompanyView={authEntityType === 'company'}
                                        onAiAssist={handleAiAssistClick} 
                                    />
                                ))
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ProjectFormsDashboard;