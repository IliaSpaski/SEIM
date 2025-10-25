import React, { FC, useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import API from '../api/api';
import { IForm, IResponse, IQuestion } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import formResponsesListStyles from '../styles/FormResponsesList.module.css';

const FormResponsesList: FC = () => {
    const { formId } = useParams<{ formId: string }>();
    const navigate = useNavigate();
    const { t } = useI18n();

    const [form, setForm] = useState<IForm | null>(null);
    const [responses, setResponses] = useState<IResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    const fetchFormAndResponses = useCallback(async () => {
        if (!formId) {
            navigate('/dashboard');
            return;
        }
        try {
            setLoading(true);
            const formRes = await API.get<IForm>(`/forms/${formId}`);
            setForm(formRes.data);

            const responsesRes = await API.get<IResponse[]>(`/forms/${formId}/responses`);
            setResponses(responsesRes.data);
            setLoading(false);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingData'));
            setLoading(false);
        }
    }, [formId, navigate, t]);

    useEffect(() => {
        fetchFormAndResponses();
    }, [fetchFormAndResponses]);

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;
    if (error && (!form || !responses.length)) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (!form) return <p className={utilStyles.emptyState}>{t('publicForm.formNotFound')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('responses.responsesForForm')} <span className={utilStyles.textSecondary}>({form.title})</span></h1>
                    <Link to={`/projects/${form.project}/forms`} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`} style={{ marginBottom: '20px' }}>
                        {t('responses.backToProjectForms')}
                    </Link>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('responses.allResponses')}</h2>
                        {responses.length === 0 ? (
                            <p className={utilStyles.emptyState}>{t('responses.noResponsesYet')}</p>
                        ) : (
                            <div className={utilStyles.grid}>
                                {responses.map(response => (
                                    <div key={response._id} className={formResponsesListStyles.responseCard}>
                                        <p className={formResponsesListStyles.responseMeta}>
                                            {t('responses.submittedAt')}: {new Date(response.submittedAt || '').toLocaleString()}
                                        </p>
                                        <p className={formResponsesListStyles.responseMeta}>
                                            IP: {response.ipAddress || t('responses.ipNotCollected')}
                                        </p>
                                        <Link to={`/forms/${formId}/responses/${response._id}`} className={`${utilStyles.button} ${utilStyles.buttonPrimary} ${utilStyles.buttonSm}`}>
                                            {t('responses.viewDetails')}
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default FormResponsesList;
