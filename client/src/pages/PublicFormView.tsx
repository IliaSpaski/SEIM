import React, { useEffect, useState, ChangeEvent, FormEvent, FC, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/api';
import { IForm, IAnswer, QuestionType } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import publicFormStyles from '../styles/PublicFormView.module.css';

const PublicFormView: FC = () => {
    const { shareSlug } = useParams<{ shareSlug: string }>();
    const [form, setForm] = useState<IForm | null>(null);
    const [answers, setAnswers] = useState<{ [questionId: string]: string | string[] | number | null | undefined }>({});
    const [loading, setLoading] = useState<boolean>(true);
    const [submitLoading, setSubmitLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [submitMessage, setSubmitMessage] = useState<string>('');
    const [agreedToPii, setAgreedToPii] = useState<boolean>(false);
    const { t } = useI18n();

    const fetchForm = useCallback(async () => {
        if (!shareSlug) return;
        try {
            setLoading(true);
            const res = await API.get<IForm>(`/public/forms/${shareSlug}`);
            setForm(res.data);
            setLoading(false);
            const initialAnswers = res.data.questions.reduce((acc: { [key: string]: string | string[] | number | null | undefined }, q) => {
                let defaultValue: string | string[] | number | null | undefined = '';
                if (q.type === 'multiple-choice') {
                    defaultValue = [];
                } else if (q.type === 'scale') {
                    defaultValue = undefined;
                }
                acc[q.id] = defaultValue;
                return acc;
            }, {});
            setAnswers(initialAnswers);
            setSubmitMessage('');
            setError('');
        } catch (err: any) {
            const msg = err.response?.data?.msg || t('common.errorLoadingForm');
            setError(msg);
            setLoading(false);
        }
    }, [shareSlug, t]);

    useEffect(() => {
        fetchForm();
    }, [fetchForm]);

    const handleAnswerChange = (questionId: string, value: string | number, type: QuestionType) => {
        setAnswers(prevAnswers => {
            if (type === 'multiple-choice') {
                const currentChoices = (prevAnswers[questionId] as string[]) || [];
                if (currentChoices.includes(String(value))) {
                    return { ...prevAnswers, [questionId]: currentChoices.filter(item => item !== String(value)) };
                } else {
                    return { ...prevAnswers, [questionId]: [...currentChoices, String(value)] };
                }
            }
            return { ...prevAnswers, [questionId]: value };
        });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitMessage('');
        setSubmitLoading(true);

        if (!form) {
            setError(t('publicForm.formNotFound'));
            setSubmitLoading(false);
            return;
        }

        for (const question of form.questions) {
            if (['section', 'description', 'image-video'].includes(question.type)) continue;

            if (question.required) {
                const answer = answers[question.id];
                if (answer === undefined || answer === '' || (Array.isArray(answer) && (answer as string[]).length === 0)) {
                    setError(t('publicForm.fillRequired', { questionText: question.text }));
                    setSubmitLoading(false);
                    return;
                }
            }
        }

        if (form.displayPiiConsentBlock && !agreedToPii) {
            setError(t('publicForm.piiConsentRequired'));
            setSubmitLoading(false);
            return;
        }

        const formattedAnswers: IAnswer[] = Object.entries(answers).map(([questionId, answer]) => ({
            questionId,
            answer: answer as string | string[] | number | Date | null | undefined
        }));

        try {
            const res = await API.post<{ msg: string }>(`/public/forms/${shareSlug}/submit`, { answers: formattedAnswers });
            setSubmitMessage(res.data.msg);
            setForm(null);
            setAnswers({});
            setAgreedToPii(false);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('publicForm.submitError'));
        } finally {
            setSubmitLoading(false);
        }
    };

    const isImageUrl = (url: string) => /\.(jpeg|jpg|gif|png|webp|svg)$/i.test(url);
    const isVideoUrl = (url: string) => /\.(mp4|webm|ogg)$/i.test(url);

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loadingForm')}</p>;
    if (error && !form) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (submitMessage) return <div className={`${utilStyles.alert} ${utilStyles.alertSuccess} ${publicFormStyles.publicFormSuccessMessage}`} dangerouslySetInnerHTML={{ __html: submitMessage }}></div>;
    if (!form) return <p className={utilStyles.emptyState}>{t('publicForm.formNotFound')}</p>;

    return (
        <div className={publicFormStyles.publicFormContainer}>
            <h1 className={publicFormStyles.publicFormTitle}>{form.title}</h1>
            {form.description && <p className={publicFormStyles.publicFormDescription}>{form.description}</p>}
            {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}

            <form onSubmit={handleSubmit} className={publicFormStyles.publicForm}>
                {form.questions.map(question => (
                    <React.Fragment key={question.id}>
                        {question.type === 'section' && (
                            <div className={publicFormStyles.publicFormSectionDivider}>
                                <h3 className={publicFormStyles.publicFormSectionTitle}>{question.text}</h3>
                                {question.description && <p className={publicFormStyles.publicFormSectionDescription}>{question.description}</p>}
                            </div>
                        )}
                        {question.type === 'description' && (
                            <p className={publicFormStyles.publicFormDescriptionText}>{question.text}</p>
                        )}
                        {question.type === 'image-video' && (
                            <div className={publicFormStyles.publicFormMediaContainer}>
                                {question.mediaUrl && (
                                    isImageUrl(question.mediaUrl) ?
                                        <img src={question.mediaUrl} alt={question.mediaAltText || question.text || t('common.image')} /> :
                                        isVideoUrl(question.mediaUrl) ?
                                        <video src={question.mediaUrl} controls /> :
                                        <p className={utilStyles.alertWarning}>{t('formBuilder.unsupportedMediaFormat')}</p>
                                )}
                                {question.text && <p className={publicFormStyles.publicFormMediaCaption}>{question.text}</p>}
                            </div>
                        )}
                        {!['section', 'description', 'image-video'].includes(question.type) && (
                            <div className={publicFormStyles.publicFormQuestionBlock}>
                                <h4 className={publicFormStyles.publicFormQuestionText}>{question.text} {question.required && <span className={utilStyles.textDanger}>*</span>}</h4>
                                {question.type === 'short-text' && (
                                    <input
                                        type="text"
                                        className="input"
                                        value={(answers[question.id] as string) || ''}
                                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleAnswerChange(question.id, e.target.value, question.type)}
                                        required={question.required}
                                    />
                                )}
                                {question.type === 'long-text' && (
                                    <textarea
                                        className="textarea"
                                        value={(answers[question.id] as string) || ''}
                                        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => handleAnswerChange(question.id, e.target.value, question.type)}
                                        rows={4}
                                        required={question.required}
                                    />
                                )}
                                {question.type === 'single-choice' && (
                                    <div>
                                        {question.options?.map((option, index) => (
                                            <div key={index} className={publicFormStyles.publicFormOptionItem}>
                                                <input
                                                    type="radio"
                                                    id={`${question.id}-${index}`}
                                                    name={question.id} 
                                                    value={option}
                                                    checked={answers[question.id] === option}
                                                    onChange={(e: ChangeEvent<HTMLInputElement>) => handleAnswerChange(question.id, e.target.value, question.type)}
                                                    required={question.required}
                                                />
                                                <label htmlFor={`${question.id}-${index}`}>{option}</label>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {question.type === 'multiple-choice' && (
                                    <div>
                                        {question.options?.map((option, index) => (
                                            <div key={index} className={publicFormStyles.publicFormOptionItem}>
                                                <input
                                                    type="checkbox"
                                                    id={`${question.id}-${index}`}
                                                    name={question.id}
                                                    value={option}
                                                    checked={(answers[question.id] as string[] || []).includes(option)}
                                                    onChange={(e: ChangeEvent<HTMLInputElement>) => handleAnswerChange(question.id, e.target.value, question.type)}
                                                />
                                                <label htmlFor={`${question.id}-${index}`}>{option}</label>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {question.type === 'dropdown' && (
                                    <select
                                        className="input"
                                        value={(answers[question.id] as string) || ''}
                                        onChange={(e: ChangeEvent<HTMLSelectElement>) => handleAnswerChange(question.id, e.target.value, question.type)}
                                        required={question.required}
                                    >
                                        <option value="">{t('common.select')}</option>
                                        {question.options?.map((option, index) => (
                                            <option key={index} value={option}>{option}</option>
                                        ))}
                                    </select>
                                )}
                                {question.type === 'date' && (
                                    <input
                                        type="date"
                                        className="input"
                                        value={(answers[question.id] as string) || ''}
                                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleAnswerChange(question.id, e.target.value, question.type)}
                                        required={question.required}
                                    />
                                )}
                                {question.type === 'time' && (
                                    <input
                                        type="time"
                                        className="input"
                                        value={(answers[question.id] as string) || ''}
                                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleAnswerChange(question.id, e.target.value, question.type)}
                                        required={question.required}
                                    />
                                )}
                                {question.type === 'scale' && (
                                    <div className={publicFormStyles.publicFormScaleContainer}>
                                        {Array.from({ length: Math.min(15, ((question.scaleMax || 5) - (question.scaleMin || 1) + 1)) }, (_, i) => {
                                            const value = (question.scaleMin || 1) + i;
                                            return (
                                                <label key={i} className={publicFormStyles.publicFormScaleLabel}>
                                                    <input
                                                        type="radio"
                                                        name={question.id} 
                                                        value={value}
                                                        checked={answers[question.id] === String(value)}
                                                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleAnswerChange(question.id, Number(e.target.value), question.type)}
                                                        required={question.required}
                                                        className={publicFormStyles.publicFormScaleRadio}
                                                    />
                                                    {value}
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                                {question.type === 'file-upload' && (
                                    <p className={utilStyles.emptyState}>{t('formBuilder.fileUpload')}: ({t('common.notImplemented')})</p>
                                )}
                            </div>
                        )}
                    </React.Fragment>
                ))}

                {form.displayPiiConsentBlock && (
                    <div className={`${publicFormStyles.publicFormQuestionBlock} ${publicFormStyles.publicFormPiiConsentBlock}`}>
                        <h4 className={publicFormStyles.publicFormQuestionText}>{t('formSettings.piiConsentDocumentTitle')}</h4>
                        <div className={publicFormStyles.publicFormPiiConsentText} dangerouslySetInnerHTML={{ __html: t('formSettings.piiConsentDocumentText', { respondentName: t('common.respondentNamePlaceholder') }) }}></div>
                        <div className="checkbox-group" style={{ marginTop: 'var(--spacing-md)' }}>
                            <input
                                type="checkbox"
                                id="agreedToPii"
                                checked={agreedToPii}
                                onChange={(e) => setAgreedToPii(e.target.checked)}
                                required
                            />
                            <label htmlFor="agreedToPii">
                                {t('publicForm.piiConsentCheckbox')}
                            </label>
                        </div>
                    </div>
                )}


                <button type="submit" disabled={submitLoading} className={`${utilStyles.button} ${utilStyles.buttonPrimary} ${publicFormStyles.publicFormSubmitButton}`}>
                    {submitLoading ? t('common.submitting') : t('common.submit')}
                </button>
            </form>
        </div>
    );
};

export default PublicFormView;