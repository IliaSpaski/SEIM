import React, { useEffect, useState, FC, useCallback } from 'react';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import ProjectCard from '../components/Dashboard/ProjectCard';
import { Link } from 'react-router-dom';
import API from '../api/api';
import { IProject } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import modalStyles from '../styles/Modals.module.css';
import { useAuth } from '../context/AuthContext';

const EmployeeDashboard: FC = () => {
    const [projects, setProjects] = useState<IProject[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState<boolean>(false);
    const [newProjectName, setNewProjectName] = useState<string>('');
    const [newProjectDescription, setNewProjectDescription] = useState<string>('');
    const { t } = useI18n();
    const { authEntityType } = useAuth();

    const fetchProjects = useCallback(async () => {
        if (authEntityType !== 'user') return;
        try {
            setLoading(true);
            const res = await API.get<IProject[]>('/projects');
            setProjects(res.data);
            setLoading(false);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingProjects'));
            setLoading(false);
        }
    }, [t, authEntityType]);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const handleCreateProject = async () => {
        if (!newProjectName.trim()) {
            setError(t('dashboard.projectNameRequired'));
            return;
        }
        try {
            setLoading(true);
            await API.post<IProject>('/projects', { name: newProjectName, description: newProjectDescription });
            setSuccess(t('dashboard.projectCreatedSuccess'));
            setError('');
            setNewProjectName('');
            setNewProjectDescription('');
            setIsCreateProjectModalOpen(false);
            fetchProjects();
        } catch (err: any) {
            setError(err.response?.data?.msg || t('dashboard.projectCreateError'));
            setSuccess('');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProject = async (projectId: string) => {
        try {
            setLoading(true);
            await API.delete(`/projects/${projectId}`);
            setSuccess(t('dashboard.projectDeletedSuccess'));
            setError('');
            fetchProjects();
        } catch (err: any) {
            setError(err.response?.data?.msg || t('dashboard.projectDeleteError'));
            setSuccess('');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loadingProjects')}</p>;
    if (error && !projects.length) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('dashboard.dashboard')}</h1>

                    <section className={dashboardStyles.dashboardSection}>
                        <div className={dashboardStyles.dashboardSectionHeader}>
                            <h2 className={dashboardStyles.sectionTitle}>{t('dashboard.myProjects')}</h2>
                            <button onClick={() => setIsCreateProjectModalOpen(true)} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                                {t('dashboard.createProject')}
                            </button>
                        </div>
                        {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                        {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}
                        <div className={`${utilStyles.grid} ${utilStyles.gridCol3}`}>
                            {projects.length === 0 ? (
                                <p className={utilStyles.emptyState}>{t('dashboard.noProjects')}</p>
                            ) : (
                                projects.map(project => (
                                    <ProjectCard key={project._id} project={project} onDelete={handleDeleteProject} />
                                ))
                            )}
                        </div>
                    </section>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('formBuilder.aiAssistant')}</h2>
                        <p>{t('aiAssistant.exploreCapabilities')}</p>
                        <Link to="/ai-assistant" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                            {t('common.openAiAssistant')}
                        </Link>
                    </section>
                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('dashboard.analytics')}</h2>
                        <p>{t('analytics.dataInsights')}</p>
                        <Link to="/analytics" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                            {t('common.openAnalytics')} 
                        </Link>
                    </section>

                    {isCreateProjectModalOpen && (
                        <div className={modalStyles.modalOverlay}>
                            <div className={modalStyles.modal}>
                                <h3 className={modalStyles.modalTitle}>{t('dashboard.createProject')}</h3>
                                <div className="form-group">
                                    <label htmlFor="projectName">{t('dashboard.projectName')}</label>
                                    <input
                                        type="text"
                                        id="projectName"
                                        className="input"
                                        value={newProjectName}
                                        onChange={(e) => setNewProjectName(e.target.value)}
                                        placeholder={t('dashboard.projectNamePlaceholder')}
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="projectDescription">{t('dashboard.projectDescription')}</label>
                                    <textarea
                                        id="projectDescription"
                                        className="textarea"
                                        value={newProjectDescription}
                                        onChange={(e) => setNewProjectDescription(e.target.value)}
                                        placeholder={t('dashboard.projectDescriptionPlaceholder')}
                                        rows={3}
                                    />
                                </div>
                                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                                <div className={modalStyles.modalActions}>
                                    <button onClick={() => setIsCreateProjectModalOpen(false)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.cancel')}</button>
                                    <button onClick={handleCreateProject} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>{t('common.create')}</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;