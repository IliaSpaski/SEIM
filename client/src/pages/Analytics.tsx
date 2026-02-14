import { FC, useState, useEffect, useCallback, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import API from '../api/api';
import {
    IProjectAnalytics,
    IFormAnalytics,
    IFormResponsesBreakdown
} from '../types';
import { useI18n } from '../i18n/i18nContext';
import { useAuth } from '../context/AuthContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import styles from '../styles/Analytics.module.css';
import Loader from '../components/Layout/Loader';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const generateColors = (num: number) => {
    const colors = [];
    const baseHue = Math.floor(Math.random() * 360);
    for (let i = 0; i < num; i++) {
        colors.push(`hsl(${(baseHue + i * (360 / num)) % 360}, 70%, 50%)`);
    }
    return colors;
};

const Analytics: FC = () => {
    const { projectId: routeProjectId, formId: routeFormId } = useParams<{ projectId?: string; formId?: string }>();
    const navigate = useNavigate();
    const { t } = useI18n();

    const [projects, setProjects] = useState<IProjectAnalytics[]>([]);
    const [selectedProject, setSelectedProject] = useState<IProjectAnalytics | null>(null);
    const [forms, setForms] = useState<IFormAnalytics[]>([]);
    const [selectedForm, setSelectedForm] = useState<IFormAnalytics | null>(null);
    const [formResponsesBreakdown, setFormResponsesBreakdown] = useState<IFormResponsesBreakdown | null>(null);

    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    const fetchProjectsAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            const res = await API.get<IProjectAnalytics[]>('/analytics/projects');
            setProjects(res.data);

            if (routeProjectId) {
                const projectFromRoute = res.data.find(p => p._id === routeProjectId);
                if (projectFromRoute) {
                    setSelectedProject(projectFromRoute);
                } else {
                    setError(t('analytics.projectNotFound'));
                }
            }
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingProjects'));
        } finally {
            setLoading(false);
        }
    }, [routeProjectId, t]);

    const fetchFormsAnalytics = useCallback(async (projId: string) => {
        try {
            setLoading(true);
            setError('');
            const res = await API.get<IFormAnalytics[]>(`/analytics/projects/${projId}/forms`);
            setForms(res.data);

            if (routeFormId) {
                const formFromRoute = res.data.find(f => f._id === routeFormId);
                if (formFromRoute) {
                    setSelectedForm(formFromRoute);
                } else {
                    setError(t('analytics.formNotFound'));
                }
            }
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingForms'));
        } finally {
            setLoading(false);
        }
    }, [routeFormId, t]);

    const fetchFormResponsesBreakdown = useCallback(async (frmId: string) => {
        try {
            setLoading(true);
            setError('');
            const res = await API.get<IFormResponsesBreakdown>(`/analytics/forms/${frmId}/responses-breakdown`);
            setFormResponsesBreakdown(res.data);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('analytics.errorLoadingResponsesBreakdown'));
        } finally {
            setLoading(false);
        }
    }, [t]);


    useEffect(() => {
        fetchProjectsAnalytics();
    }, [fetchProjectsAnalytics]);

    useEffect(() => {
        if (selectedProject?._id) {
            fetchFormsAnalytics(selectedProject._id);
        } else {
            setForms([]);
            setSelectedForm(null);
        }
    }, [selectedProject, fetchFormsAnalytics]);

    useEffect(() => {
        if (selectedForm?._id) {
            fetchFormResponsesBreakdown(selectedForm._id);
        } else {
            setFormResponsesBreakdown(null);
        }
    }, [selectedForm, fetchFormResponsesBreakdown]);

    const handleProjectChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const projId = e.target.value;
        const project = projects.find(p => p._id === projId) || null;
        setSelectedProject(project);
        setSelectedForm(null);
        setFormResponsesBreakdown(null);
        if (project) {
            navigate(`/analytics/${project._id}`);
        } else {
            navigate('/analytics');
        }
    };

    const handleFormChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const frmId = e.target.value;
        const form = forms.find(f => f._id === frmId) || null;
        setSelectedForm(form);
        setFormResponsesBreakdown(null);
        if (selectedProject && form) {
            navigate(`/analytics/${selectedProject._id}/${form._id}`);
        } else if (selectedProject) {
            navigate(`/analytics/${selectedProject._id}`);
        } else {
            navigate('/analytics');
        }
    };

    if (loading && projects.length === 0) return <Loader />;
    if (error && projects.length === 0 && !selectedProject) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;

    const projectsChartData = {
        labels: projects.map(p => p.name),
        datasets: [
            {
                label: t('analytics.formsCount'),
                data: projects.map(p => p.formsCount),
                backgroundColor: 'rgba(90, 103, 216, 0.8)',
                borderColor: 'rgba(90, 103, 216, 1)',
                borderWidth: 1,
            },
            {
                label: t('analytics.totalResponses'),
                data: projects.map(p => p.totalResponses),
                backgroundColor: 'rgba(75, 192, 192, 0.8)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            },
        ],
    };

    const projectsChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: {
                display: true,
                text: t('analytics.projectOverview'),
                font: { size: 18 }
            },
            legend: {
                position: 'bottom' as const,
            },
        },
    };

    const formsChartData = {
        labels: forms.map(f => f.title),
        datasets: [
            {
                label: t('analytics.responsesCount'),
                data: forms.map(f => f.responsesCount),
                backgroundColor: 'rgba(66, 153, 225, 0.8)',
                borderColor: 'rgba(66, 153, 225, 1)',
                borderWidth: 1,
            },
        ],
    };

    const formsChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: {
                display: true,
                text: t('analytics.formsInProject', { projectName: selectedProject?.name }),
                font: { size: 18 }
            },
            legend: {
                position: 'bottom' as const,
            },
        },
    };

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('dashboard.analytics')}</h1>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={utilStyles.sectionHeading}>{t('analytics.selectContext')}</h2>
                        <div className={styles.selectorGroup}>
                            <div className="form-group">
                                <label htmlFor="project-select">{t('analytics.project')}:</label>
                                <select
                                    id="project-select"
                                    className="input"
                                    value={selectedProject?._id || ''}
                                    onChange={handleProjectChange}
                                    disabled={loading}
                                >
                                    <option value="">{t('analytics.allProjects')}</option>
                                    {projects.map(p => (
                                        <option key={p._id} value={p._id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            {selectedProject && (
                                <div className="form-group">
                                    <label htmlFor="form-select">{t('analytics.form')}:</label>
                                    <select
                                        id="form-select"
                                        className="input"
                                        value={selectedForm?._id || ''}
                                        onChange={handleFormChange}
                                        disabled={loading || !selectedProject}
                                    >
                                        <option value="">{t('analytics.allFormsInProject')}</option>
                                        {forms.map(f => (
                                            <option key={f._id} value={f._id}>{f.title}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}

                        {!selectedProject && projects.length > 0 && (
                            <div className={styles.chartBlock}>
                                <h3 className={styles.chartTitle}>{t('analytics.projectOverview')}</h3>
                                <div className={styles.chartCanvasWrapper}>
                                    <Bar data={projectsChartData} options={projectsChartOptions} />
                                </div>
                            </div>
                        )}

                        {selectedProject && !selectedForm && forms.length > 0 && (
                            <div className={styles.chartBlock}>
                                <h3 className={styles.chartTitle}>{t('analytics.formsInProject', { projectName: selectedProject.name })}</h3>
                                <div className={styles.chartCanvasWrapper}>
                                    <Bar data={formsChartData} options={formsChartOptions} />
                                </div>
                            </div>
                        )}

                        {selectedForm && formResponsesBreakdown && (
                            <div className={styles.formBreakdownContainer}>
                                <h3 className={styles.chartTitle}>{t('analytics.responsesForForm', { formTitle: selectedForm.title })}</h3>
                                <p className={styles.totalResponsesCount}>{t('analytics.totalResponses')}: {formResponsesBreakdown.totalResponses}</p>

                                {formResponsesBreakdown.totalResponses === 0 ? (
                                    <p className={utilStyles.emptyState}>{t('analytics.noResponsesYet')}</p>
                                ) : (
                                    <>
                                        <div className={styles.chartBlock}>
                                            <h4 className={styles.subChartTitle}>{t('analytics.responsesOverTime')}</h4>
                                            <div className={styles.chartCanvasWrapper}>
                                                <Line
                                                    data={{
                                                        labels: Object.keys(formResponsesBreakdown.responsesOverTime).sort(),
                                                        datasets: [{
                                                            label: t('analytics.responsesCount'),
                                                            data: Object.keys(formResponsesBreakdown.responsesOverTime).sort().map(date => formResponsesBreakdown.responsesOverTime[date]),
                                                            borderColor: 'rgba(128, 90, 213, 1)',
                                                            backgroundColor: 'rgba(128, 90, 213, 0.2)',
                                                            tension: 0.3,
                                                            fill: true
                                                        }]
                                                    }}
                                                    options={{
                                                        responsive: true,
                                                        maintainAspectRatio: false,
                                                        plugins: {
                                                            title: { display: false },
                                                            legend: { display: false }
                                                        }
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {Object.values(formResponsesBreakdown.questions).map((q, index) => {
                                            const labels = Object.keys(q.distribution);
                                            const data = Object.values(q.distribution);
                                            const colors = generateColors(labels.length);
                                            const totalResp = formResponsesBreakdown.totalResponses;
                                            if (labels.length === 0) return null;

                                            return (
                                                <div key={index} className={styles.chartBlock}>
                                                    <h4 className={styles.subChartTitle}>{q.questionText} ({t(`common.${q.type}Label` || q.type)})</h4>
                                                    <div className={styles.chartCanvasWrapper}>
                                                        {['single-choice', 'dropdown', 'multiple-choice'].includes(q.type) && (
                                                            <Pie
                                                                data={{
                                                                    labels: labels,
                                                                    datasets: [{
                                                                        data: data,
                                                                        backgroundColor: colors,
                                                                        borderColor: colors.map(c => c.replace('0.8', '1')),
                                                                        borderWidth: 1,
                                                                    }]
                                                                }}
                                                                options={{
                                                                    responsive: true,
                                                                    maintainAspectRatio: false,
                                                                    plugins: {
                                                                        legend: { position: 'right' as const },
                                                                        title: { display: false }
                                                                    }
                                                                }}
                                                            />
                                                        )}
                                                        {q.type === 'scale' && (
                                                            <Bar
                                                                data={{
                                                                    labels: Array.from({ length: (q.scaleMax || 5) - (q.scaleMin || 1) + 1 }, (_, i) => String((q.scaleMin || 1) + i)),
                                                                    datasets: [{
                                                                        label: t('analytics.responsesCount'),
                                                                        data: Array.from({ length: (q.scaleMax || 5) - (q.scaleMin || 1) + 1 }, (_, i) => q.distribution[String((q.scaleMin || 1) + i)] || 0),
                                                                        backgroundColor: generateColors((q.scaleMax || 5) - (q.scaleMin || 1) + 1),
                                                                        borderColor: generateColors((q.scaleMax || 5) - (q.scaleMin || 1) + 1).map(c => c.replace('0.8', '1')),
                                                                        borderWidth: 1,
                                                                    }]
                                                                }}
                                                                options={{
                                                                    responsive: true,
                                                                    maintainAspectRatio: false,
                                                                    plugins: {
                                                                        legend: { display: false },
                                                                        title: { display: false }
                                                                    },
                                                                    scales: {
                                                                        y: { beginAtZero: true, title: { display: true, text: t('analytics.responsesCount') } },
                                                                        x: { title: { display: true, text: t('analytics.scaleValue') } }
                                                                    }
                                                                }}
                                                            />
                                                        )}

                                                    </div>
                                                    <div style={{ marginTop: '15px', width: '100%', display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                                                        {Object.entries(q.distribution).map(([label, count]) => (
                                                            <div key={label} style={{ padding: '5px 10px', backgroundColor: 'var(--color-bg-medium)', borderRadius: '5px', fontSize: '0.9em' }}>
                                                                <strong>{label}:</strong> {count} ({((count / totalResp) * 100).toFixed(1)}%)
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </>
                                )}
                            </div>
                        )}
                        {!selectedForm && (selectedProject ? forms.length === 0 : projects.length === 0) && !loading && !error && (
                            <p className={utilStyles.emptyState}>{t('analytics.noDataAvailable')}</p>
                        )}
                        {loading && !error && (
                            <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>
                        )}
                    </section>
                </div>
            </div >
        </div >
    );
};

export default Analytics;
