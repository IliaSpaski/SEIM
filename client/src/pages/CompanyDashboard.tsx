import { useEffect, useState, FC, useCallback } from 'react';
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
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Layout/Loader';

const CompanyDashboard: FC = () => {
    const [projects, setProjects] = useState<IProject[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const { t } = useI18n();
    const { company, authEntityType } = useAuth();

    const fetchCompanyProjects = useCallback(async () => {
        if (authEntityType !== 'company' || !company?._id) return;
        try {
            setLoading(true);
            const res = await API.get<IProject[]>('/projects');
            setProjects(res.data);
            setLoading(false);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingProjects'));
            setLoading(false);
        }
    }, [t, company, authEntityType]);

    useEffect(() => {
        fetchCompanyProjects();
    }, [fetchCompanyProjects]);

    const handleDeleteProject = async (projectId: string) => {
        try {
            setLoading(true);
            await API.delete(`/projects/${projectId}`);
            setSuccess(t('dashboard.projectDeletedSuccess'));
            setError('');
            fetchCompanyProjects();
        } catch (err: any) {
            setError(err.response?.data?.msg || t('dashboard.projectDeleteError'));
            setSuccess('');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Loader />;
    if (error && !projects.length) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (authEntityType !== 'company' || !company) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{t('company.accessDenied')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('company.companyDashboard')}</h1>

                    <section className={dashboardStyles.dashboardSection}>
                        <div className={dashboardStyles.dashboardSectionHeader}>
                            <h2 className={dashboardStyles.sectionTitle}>{t('company.allCompanyProjects')}</h2>
                            {company?.type !== 'individual' && (
                                <Link to={`/company/${company._id}/employees`} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>
                                    {t('company.manageEmployees')}
                                </Link>
                            )}
                        </div>
                        {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                        {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}
                        <div className={`${utilStyles.grid} ${utilStyles.gridCol3}`}>
                            {projects.length === 0 ? (
                                <p className={utilStyles.emptyState}>{t('company.noProjectsYet')}</p>
                            ) : (
                                projects.map(project => (
                                    <ProjectCard key={project._id} project={project} onDelete={handleDeleteProject} isCompanyView={true} />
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
                </div>
            </div>
        </div>
    );
};

export default CompanyDashboard;