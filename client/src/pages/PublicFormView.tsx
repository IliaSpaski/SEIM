import { useEffect, useState, FormEvent, FC, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { formService } from '../services/formService';
import { IForm, IAnswer, IQuestion, QuestionType } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import publicFormStyles from '../styles/PublicFormView.module.css';
import PublicQuestionBlock from '../components/PublicForm/PublicQuestionBlock';
import { QUESTION_TYPES } from '../constants';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Layout/Loader';
import API from '../api/api';
import DOMPurify from 'dompurify';

const PublicFormView: FC = () => {
    const { shareSlug } = useParams<{ shareSlug: string }>();
    const [form, setForm] = useState<IForm | null>(null);
    const [answers, setAnswers] = useState<{ [questionId: string]: string | string[] | number | null | undefined }>({});
    const [loading, setLoading] = useState<boolean>(true);
    const [submitLoading, setSubmitLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [submitMessage, setSubmitMessage] = useState<string>('');
    const [agreedToPii, setAgreedToPii] = useState<boolean>(false);
    const { toggleGuestTheme } = useAuth();
    const { t } = useI18n();
    const [currentTheme, setCurrentTheme] = useState('light');
    const [sysQAnswer, setSysQAnswer] = useState('');

    const isQuestionVisible = useCallback((question: IQuestion) => {
        if (!question.conditionalLogic || !question.conditionalLogic.enabled) return true;
        const { triggerQuestionId, operator, value } = question.conditionalLogic;
        if (!triggerQuestionId) return true;
        const triggerAnswer = answers[triggerQuestionId];
        if (operator === 'eq') return String(triggerAnswer) === value;
        if (operator === 'neq') return String(triggerAnswer) !== value;
        return true;
    }, [answers]);


    useEffect(() => {
        const theme = document.documentElement.getAttribute('data-theme') || 'light';
        setCurrentTheme(theme);

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
                    setCurrentTheme(document.documentElement.getAttribute('data-theme') || 'light');
                }
            });
        });
        observer.observe(document.documentElement, { attributes: true });
        return () => observer.disconnect();
    }, []);

    const fetchForm = useCallback(async () => {
        if (!shareSlug) return;
        try {
            setLoading(true);
            const data = await formService.getPublic(shareSlug);
            setForm(data);
            setLoading(false);

            const initialAnswers = data.questions.reduce((acc: any, q) => {
                let defaultValue: any = '';
                if (q.type === QUESTION_TYPES.MULTIPLE_CHOICE) defaultValue = [];
                else if (q.type === QUESTION_TYPES.SCALE) defaultValue = q.scaleMin ?? 1;
                acc[q.id] = defaultValue;
                return acc;
            }, {});
            setAnswers(initialAnswers);
            setSubmitMessage(''); setError('');
        } catch (err: any) {
            const msg = err.response?.data?.msg || t('common.errorLoadingForm');
            setError(msg); setLoading(false);
        }
    }, [shareSlug, t]);

    useEffect(() => { fetchForm(); }, [fetchForm]);

    const handleAnswerChange = useCallback((questionId: string, value: string | number, type: string) => {
        setAnswers(prevAnswers => {
            if (type === QUESTION_TYPES.MULTIPLE_CHOICE) {
                const currentChoices = (prevAnswers[questionId] as string[]) || [];
                const valStr = String(value);
                if (currentChoices.includes(valStr)) return { ...prevAnswers, [questionId]: currentChoices.filter(item => item !== valStr) };
                else return { ...prevAnswers, [questionId]: [...currentChoices, valStr] };
            }
            return { ...prevAnswers, [questionId]: value };
        });
    }, []);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitMessage('');
        setSubmitLoading(true);
        if (!form) {
            setError(t('publicForm.formNotFound'));
            setSubmitLoading(false); return;
        }

        for (const question of form.questions) {
            const skipTypes = [QUESTION_TYPES.SECTION, QUESTION_TYPES.DESCRIPTION, QUESTION_TYPES.IMAGE_VIDEO] as QuestionType[];
            if (skipTypes.includes(question.type)) continue;
            if (question.required) {
                const answer = answers[question.id];
                if (answer === undefined || answer === '' || (Array.isArray(answer) && (answer as string[]).length === 0)) {
                    setError(t('publicForm.fillRequired', { questionText: question.text })); setSubmitLoading(false); return;
                }
            }
        }
        if (form.displayPiiConsentBlock && !agreedToPii) { setError(t('publicForm.piiConsentRequired')); setSubmitLoading(false); return; }

        const formattedAnswers: IAnswer[] = Object.entries(answers).map(([questionId, answer]) => ({
            questionId, answer: answer as string | string[] | number | Date | null | undefined
        }));
        if (form?.systemQuestionEnabled && sysQAnswer) {
            formattedAnswers.push({
                questionId: 'SYSTEM_QUESTION',
                answer: sysQAnswer
            });
        }

        try {
            const data = await formService.submitPublic(shareSlug!, formattedAnswers);
            setSubmitMessage(data.msg); setForm(null); setAnswers({}); setAgreedToPii(false);
        } catch (err: any) {
            if (err.response?.data?.msg === 'limitPerIpReached') {
                setError(t('publicForm.limitPerIpReached'));
            } else {
                setError(err.response?.data?.msg || t('publicForm.submitError'));
            }
        }
    };

    const handleAdClick = async () => {
        if (!form || !form.sponsor) return;
        try {
            await API.post('/public/forms/ad-click', {
                formId: form._id,
                sponsorId: form.sponsor._id
            });
        } catch (e) {
            console.error("Ad click track fail");
        }
    };

    const renderAd = (isMobile: boolean) => {
        if (!form?.sponsor) return null;

        const isDark = currentTheme === 'dark';
        let imageUrl = isMobile
            ? (isDark ? form.sponsor.smallBannerDarkUrl : form.sponsor.smallBannerUrl)
            : (isDark ? form.sponsor.largeBannerDarkUrl : form.sponsor.largeBannerUrl);
        if (!imageUrl) {
            imageUrl = isMobile ? form.sponsor.smallBannerUrl : form.sponsor.largeBannerUrl;
        }
        if (!imageUrl) return null;

        return (
            <a
                href={form.sponsor.url}
                target="_blank"
                rel="noopener noreferrer"
                className={isMobile ? publicFormStyles.mobilePromoLink : publicFormStyles.sidePromoLink}
                onClick={handleAdClick}
            >
                <img
                    src={imageUrl}
                    alt={`Promo: ${form.sponsor.name}`}
                    className={isMobile ? publicFormStyles.mobilePromoImage : publicFormStyles.sidePromoImage}
                />
            </a>
        );
    };

    if (loading) return <Loader />;
    if (error && !form) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (submitMessage) return <div className={`${utilStyles.alert} ${utilStyles.alertSuccess} ${publicFormStyles.publicFormSuccessMessage}`} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(submitMessage) }}></div>;
    if (!form) return <p className={utilStyles.emptyState}>{t('publicForm.formNotFound')}</p>;

    return (
        <div className={publicFormStyles.pageLayout}>
            <div className={publicFormStyles.sidePromoContainer}>
                {renderAd(false)}
            </div>

            <div className={publicFormStyles.publicFormContainer}>
                <div className={publicFormStyles.themeToggleBar}>
                    <button type="button" onClick={toggleGuestTheme} className={publicFormStyles.themeToggleButton} title={t('common.settings')}>
                        <i className="fas fa-adjust"></i>
                    </button>
                </div>

                <div className={publicFormStyles.mobilePromoContainer}>
                    {renderAd(true)}
                </div>

                <h1 className={publicFormStyles.publicFormTitle}>{form.title}</h1>
                {form.description && <p className={publicFormStyles.publicFormDescription}>{form.description}</p>}
                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}

                <form onSubmit={handleSubmit} className={publicFormStyles.publicForm}>
                    {form.questions.map(question => {
                        if (!isQuestionVisible(question)) return null;
                        return <PublicQuestionBlock key={question.id} question={question} answer={answers[question.id]} onChange={handleAnswerChange} />;
                    })}

                    {form.displayPiiConsentBlock && (
                        <div className={`${publicFormStyles.publicFormQuestionBlock} ${publicFormStyles.publicFormPiiConsentBlock}`}>
                            <h4 className={publicFormStyles.publicFormQuestionText}>{t('formSettings.piiConsentDocumentTitle')}</h4>
                            <div className={publicFormStyles.publicFormPiiConsentText} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(t('formSettings.piiConsentDocumentText', { respondentName: t('common.respondentNamePlaceholder') })) }}></div>
                            <div className="checkbox-group" style={{ marginTop: 'var(--spacing-md)' }}>
                                <input type="checkbox" id="agreedToPii" checked={agreedToPii} onChange={(e) => setAgreedToPii(e.target.checked)} required />
                                <label htmlFor="agreedToPii">{t('publicForm.piiConsentCheckbox')}</label>
                            </div>
                        </div>
                    )}

                    <div className={publicFormStyles.mobilePromoContainer}>
                        {renderAd(true)}
                    </div>

                    {form?.systemQuestionEnabled && (
                        <div className={publicFormStyles.publicFormQuestionBlock} style={{ borderLeft: '4px solid var(--color-primary)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <h4 className={publicFormStyles.publicFormQuestionText} style={{ marginBottom: 0 }}>
                                    {form.systemQuestionText}
                                </h4>
                                <span className={utilStyles.tag} style={{ backgroundColor: '#718096', fontSize: '0.7em' }}>System</span>
                            </div>
                            <input
                                type="text"
                                className="input"
                                value={sysQAnswer}
                                onChange={e => setSysQAnswer(e.target.value)}
                                placeholder="Your answer..."
                            />
                        </div>
                    )}

                    <button type="submit" disabled={submitLoading} className={`${utilStyles.button} ${utilStyles.buttonPrimary} ${publicFormStyles.publicFormSubmitButton}`}>
                        {submitLoading ? t('common.submitting') : t('common.submit')}
                    </button>
                </form>
            </div>

            <div className={publicFormStyles.sidePromoContainer}>
                {renderAd(false)}
            </div>
        </div>
    );
};

export default PublicFormView;