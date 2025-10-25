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
import singleResponseViewStyles from '../styles/SingleResponseView.module.css';

const SingleResponseView: FC = () => {
    const { formId, responseId } = useParams<{ formId: string; responseId: string }>();
    const navigate = useNavigate();
    const { t } = useI18n();

    const [form, setForm] = useState<IForm | null>(null);
    const [response, setResponse] = useState<IResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    const fetchResponse = useCallback(async () => {
        if (!formId || !responseId) {
            navigate('/dashboard');
            return;
        }
        try {
            setLoading(true);
            const formRes = await API.get<IForm>(`/forms/${formId}`);
            setForm(formRes.data);

            const responseRes = await API.get<IResponse>(`/forms/${formId}/responses/${responseId}`);
            setResponse(responseRes.data);
            setLoading(false);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingData'));
            setLoading(false);
        }
    }, [formId, responseId, navigate, t]);

    useEffect(() => {
        fetchResponse();
    }, [fetchResponse]);

    const getQuestionText = (questionId: string): string => {
        return form?.questions.find(q => q.id === questionId)?.text || t('responses.unknownQuestion');
    };

    const formatAnswer = (answer: string | string[] | number | Date | null | undefined): string => {
        if (answer === undefined || answer === null) return t('responses.noAnswer');
        if (Array.isArray(answer)) return answer.join(', ');
        if (answer instanceof Date) return answer.toLocaleString();
        return String(answer);
    };

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;
    if (error && (!form || !response)) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (!form || !response) return <p className={utilStyles.emptyState}>{t('responses.responseNotFound')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('responses.singleResponse')} <span className={utilStyles.textSecondary}>({form.title})</span></h1>
                    <Link to={`/forms/${formId}/responses`} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`} style={{ marginBottom: '20px' }}>
                        {t('common.backToAllResponses')}
                    </Link>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('responses.responseDetails')}</h2>
                        <div className={singleResponseViewStyles.responseDetails}>
                            <p><strong>{t('responses.submittedAt')}:</strong> {new Date(response.submittedAt || '').toLocaleString()}</p>
                            <p><strong>IP:</strong> {response.ipAddress || t('responses.ipNotCollected')}</p>
                            <h3 className={utilStyles.sectionHeading}>{t('responses.answers')}</h3>
                            {response.answers.map((ans, index) => (
                                <div key={index} className={singleResponseViewStyles.answerItem}>
                                    <p><strong>{getQuestionText(ans.questionId)}:</strong> {formatAnswer(ans.answer)}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default SingleResponseView;
