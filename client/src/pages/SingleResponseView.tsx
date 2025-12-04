import React, { FC, useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import { formService } from '../services/formService'; 
import { IForm, IResponse, IQuestion, QuestionType } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import singleResponseViewStyles from '../styles/SingleResponseView.module.css';
import { QUESTION_TYPES } from '../constants'; 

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
            const formData = await formService.getById(formId);
            setForm(formData);
            const API = require('../api/api').default; 
            const responseRes = await API.get(`/forms/${formId}/responses/${responseId}`);
            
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

    const getQuestion = (questionId: string): IQuestion | undefined => {
        return form?.questions.find(q => q.id === questionId);
    };

    const formatAnswer = (questionType: QuestionType, answer: string | string[] | number | Date | null | undefined): React.ReactNode => {
        if (answer === undefined || answer === null || (Array.isArray(answer) && answer.length === 0)) return t('responses.noAnswer');
        
        if (questionType === QUESTION_TYPES.FILE_UPLOAD && typeof answer === 'string') {
            return (
                <a href={answer} target="_blank" rel="noopener noreferrer" className={utilStyles.textSecondary} style={{ textDecoration: 'underline' }}>
                    <i className="fas fa-paperclip"></i> {t('common.viewDetails')}
                </a>
            );
        }

        if (answer instanceof Date) return new Date(answer).toLocaleString();
        if (Array.isArray(answer)) return answer.join(', ');
        return String(answer);
    };

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;
    if (error && (!form || !response)) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (!form || !response) return <p className={utilStyles.emptyState}>{t('responses.responseNotFound')}</p>;

    const answerableQuestions = response.answers.filter(ans => {
        const question = getQuestion(ans.questionId);
        return question && !([QUESTION_TYPES.SECTION, QUESTION_TYPES.DESCRIPTION, QUESTION_TYPES.IMAGE_VIDEO] as QuestionType[]).includes(question.type);
    });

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
                            {answerableQuestions.length === 0 ? (
                                <p className={utilStyles.emptyState}>{t('responses.noAnswerableQuestions')}</p>
                            ) : (
                                answerableQuestions.map((ans, index) => {
                                    const question = getQuestion(ans.questionId);
                                    return (
                                        <div key={index} className={singleResponseViewStyles.answerItem}>
                                            <p>
                                                <strong>{question?.text || t('responses.unknownQuestion')}:</strong> <br/>
                                                {formatAnswer(question?.type || QUESTION_TYPES.SHORT_TEXT, ans.answer)}
                                            </p>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default SingleResponseView;