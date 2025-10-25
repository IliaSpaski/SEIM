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

const ProjectFormsDashboard: FC = () => {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<IProject | null>(null);
    const [forms, setForms] = useState<IForm[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const { t } = useI18n();

    const fetchProjectAndForms = useCallback(async () => {
        if (!projectId) {
            navigate('/dashboard');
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
            navigate('/dashboard');
        }
    }, [projectId, t, navigate]);

    useEffect(() => {
        fetchProjectAndForms();
    }, [fetchProjectAndForms]);

    const handleDeleteForm = async (formId: string) => {
        try {
            setLoading(true);
            await API.delete(`/forms/${formId}`);
            setError(t('formBuilder.formDeletedSuccess'));
            fetchProjectAndForms();
        } catch (err: any) {
            setError(err.response?.data?.msg || t('formBuilder.formDeleteError'));
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;
    if (error && (!project || !forms.length)) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (!project) return <p className={utilStyles.emptyState}>{t('dashboard.projectNotFound')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('dashboard.projectForms')} <span className={utilStyles.textSecondary}>({project.name})</span></h1>
                    <Link to="/dashboard" className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`} style={{ marginBottom: '20px' }}>
                        {t('common.backToProjects')}
                    </Link>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('dashboard.forms')}</h2>
                        <div className={dashboardStyles.dashboardSectionHeader}>
                            <Link to={`/projects/${projectId}/forms/new`} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                                {t('dashboard.createForm')}
                            </Link>
                        </div>
                        <div className={`${utilStyles.grid} ${utilStyles.gridCol3}`}>
                            {forms.length === 0 ? (
                                <p className={utilStyles.emptyState}>{t('dashboard.noFormsInProject')}</p>
                            ) : (
                                forms.map(form => (
                                    <FormCard key={form._id} form={form} onDelete={handleDeleteForm} />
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
