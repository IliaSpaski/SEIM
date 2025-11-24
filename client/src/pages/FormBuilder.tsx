import React, { useState, useEffect, ChangeEvent, FormEvent, FC, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import QuestionTypePanel from '../components/FormBuilder/QuestionTypePanel';
import QuestionEditor from '../components/FormBuilder/QuestionEditor';
import FormSettingsModal from '../components/FormBuilder/FormSettingsModal';
import API from '../api/api';
import { IForm, IQuestion, QuestionType } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import formBuilderStyles from '../styles/FormBuilder.module.css';
import modalStyles from '../styles/Modals.module.css';
import questionEditorStyles from '../styles/QuestionEditor.module.css';
import { useAuth } from '../context/AuthContext';

const FormBuilder: FC = () => {
    const { id, projectId } = useParams<{ id: string; projectId?: string }>();
    const navigate = useNavigate();
    const { t } = useI18n();
    const { authEntityType, user } = useAuth();

    const [form, setForm] = useState<IForm>(() => ({
        title: '',
        description: '',
        questions: [],
        status: 'draft',
        shareSlug: '',
        project: projectId || '',
        postSubmitMessage: t('publicForm.thankYouMessage'),
        owner: user?._id || ''
    }));
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
    const [isAIAssistantOpen, setIsAIAssistantOpen] = useState<boolean>(false);
    const [aiDescription, setAiDescription] = useState<string>('');
    const [isFormSettingsModalOpen, setIsFormSettingsModalOpen] = useState<boolean>(false);

    const dragItem = useRef<number | null>(null);
    const dragOverItem = useRef<number | null>(null);

    const fetchForm = useCallback(async (formId: string) => {
        try {
            setLoading(true);
            const res = await API.get<IForm>(`/forms/${formId}`);
            setForm(res.data);
            setLoading(false);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingForm'));
            setLoading(false);
            setForm(prevForm => ({ ...prevForm, _id: undefined, shareSlug: '', project: projectId || '', owner: user?._id || '' }));
            const redirectPath = authEntityType === 'user' ? (projectId ? `/projects/${projectId}/forms` : '/dashboard') : (authEntityType === 'company' ? '/company-dashboard' : '/login');
            navigate(redirectPath);
        }
    }, [t, navigate, id, projectId, authEntityType, user]);

    useEffect(() => {
        if (id && id !== 'new') {
            fetchForm(id);
        } else {
            if (authEntityType !== 'user') {
                setError(t('formBuilder.noPermissionToCreateForm'));
                setLoading(false);
                return;
            }
            if (!projectId) {
                setError(t('formBuilder.noProjectProvided'));
                setLoading(false);
                return;
            }
            setForm(prevForm => ({ ...prevForm, title: t('formBuilder.newFormTitle'), project: projectId, owner: user?._id || '' }));
            setLoading(false);
            setError('');
        }
    }, [id, projectId, fetchForm, t, authEntityType, user]);

    const generateUniqueId = (): string => Math.random().toString(36).substring(7);

    const addQuestion = (type: QuestionType) => {
        const newQuestion: IQuestion = {
            id: generateUniqueId(),
            type,
            text: '',
            required: false,
            options: (type.includes('choice') || type === 'dropdown') ? [t('common.option', { number: 1 })] : undefined,
            scaleMin: type === 'scale' ? 1 : undefined,
            scaleMax: type === 'scale' ? 5 : undefined,
            description: type === 'section' ? '' : undefined,
        };
        setForm(prevForm => ({
            ...prevForm,
            questions: [...prevForm.questions, newQuestion]
        }));
        setSelectedQuestionId(newQuestion.id);
    };

    const updateQuestion = (updatedQuestion: IQuestion) => {
        setForm(prevForm => ({
            ...prevForm,
            questions: prevForm.questions.map(q =>
                q.id === updatedQuestion.id ? updatedQuestion : q
            )
        }));
    };

    const deleteQuestion = (questionId: string) => {
        setForm(prevForm => ({
            ...prevForm,
            questions: prevForm.questions.filter(q => q.id !== questionId)
        }));
        if (selectedQuestionId === questionId) {
            setSelectedQuestionId(null);
        }
    };

    const handleFormSave = async () => {
        try {
            setLoading(true);
            setSuccess('');
            setError('');
            let updatedForm;
            if (form._id) {
                const res = await API.put<IForm>(`/forms/${form._id}`, form);
                updatedForm = res.data;
                setSuccess(t('formBuilder.formUpdatedSuccess'));
            } else {
                if (authEntityType !== 'user') {
                    setError(t('formBuilder.noPermissionToCreateForm'));
                    setLoading(false);
                    return;
                }
                if (!form.project) {
                    setError(t('formBuilder.noProjectToSave'));
                    setLoading(false);
                    return;
                }
                const res = await API.post<IForm>(`/forms/project/${form.project}`, form);
                updatedForm = res.data;
                setSuccess(t('formBuilder.formSavedSuccess'));
                navigate(`/forms/edit/${updatedForm._id}`);
            }
            setForm(updatedForm);
        } catch (err: any) {
            console.error(err.response?.data || err.message);
            setError(err.response?.data?.msg || t('formBuilder.formSaveError'));
            setSuccess('');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateFormWithAI = async () => {
        if (!aiDescription.trim()) {
            setError(t('formBuilder.aiDescriptionPromptRequired'));
            return;
        }
        try {
            setLoading(true);
            setIsAIAssistantOpen(false);
            setSuccess('');
            setError('');
            const res = await API.post<Partial<IForm>>('/ai/generate-form', { goal: aiDescription });
            setForm(prevForm => ({
                ...prevForm,
                title: res.data.title || t('formBuilder.aiGeneratedFormDefaultTitle'),
                description: res.data.description || t('formBuilder.aiGeneratedFormDefaultDescription'),
                questions: (res.data.questions || []).map(q => ({...q, id: generateUniqueId()})) as IQuestion[]
            }));
            setSuccess(t('formBuilder.aiFormGenerated'));
        } catch (err: any) {
            setError(err.response?.data?.msg || t('formBuilder.aiGenerationError'));
            setSuccess('');
        } finally {
            setLoading(false);
        }
    };

    const handleFormSettingsUpdate = (updatedSettings: Partial<IForm>) => {
        setForm(prevForm => ({ ...prevForm, ...updatedSettings }));
        setIsFormSettingsModalOpen(false);
        setSuccess(t('formSettings.settingsUpdatedPrompt'));
        setError('');
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, position: number) => {
        dragItem.current = position;
        e.currentTarget.classList.add(questionEditorStyles.dragging);
    };

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, position: number) => {
        dragOverItem.current = position;
        e.currentTarget.classList.add(questionEditorStyles.dragOver);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.currentTarget.classList.remove(questionEditorStyles.dragOver);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.currentTarget.classList.remove(questionEditorStyles.dragOver); 
        if (dragItem.current === null || dragOverItem.current === null) return;

        const updatedQuestions = [...form.questions];
        const [draggedQuestion] = updatedQuestions.splice(dragItem.current, 1);
        updatedQuestions.splice(dragOverItem.current, 0, draggedQuestion);

        dragItem.current = null;
        dragOverItem.current = null;
        setForm(prevForm => ({ ...prevForm, questions: updatedQuestions }));
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
        const elements = document.querySelectorAll(`.${questionEditorStyles.questionEditorWrapper}`);
        elements.forEach(el => {
            el.classList.remove(questionEditorStyles.dragging);
            el.classList.remove(questionEditorStyles.dragOver);
        });
        handleDrop(e); 
    };


    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loadingFormBuilder')}</p>;
    if (error && (!form._id && id && id !== 'new')) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (id === 'new' && authEntityType !== 'user') return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{t('formBuilder.noPermissionToCreateForm')}</p>;
    if (id === 'new' && !form.project) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{t('formBuilder.noProjectToCreateForm')}</p>;

    const selectedQuestion = form.questions.find(q => q.id === selectedQuestionId);

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={formBuilderStyles.formBuilderArea}>
                    <div className={formBuilderStyles.formBuilderTopBar}>
                        <input
                            type="text"
                            value={form.title}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, title: e.target.value })}
                            className={formBuilderStyles.formBuilderTitleInput}
                            placeholder={t('common.formTitle')}
                        />
                        <div className={formBuilderStyles.formBuilderTopBarActions}>
                            {form.shareSlug && (
                                <>
                                    <button onClick={() => window.open(`/public-form/${form.shareSlug}`, '_blank')} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.preview')}</button>
                                    {(authEntityType === 'user') && (
                                        <Link to={`/forms/${form._id}/publish`} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.share')}</Link>
                                    )}
                                </>
                            )}
                            <button onClick={() => setIsFormSettingsModalOpen(true)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.settings')}</button>
                            <button onClick={handleFormSave} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>
                                {loading ? t('common.saving') : t('common.save')}
                            </button>
                        </div>
                    </div>
                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                    {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}

                    <div className={formBuilderStyles.formBuilderLayout}>
                        {(authEntityType === 'user') && (
                            <div className={`${formBuilderStyles.formBuilderPanel} ${formBuilderStyles.formBuilderPanelLeft}`}>
                                <QuestionTypePanel addQuestion={addQuestion} />
                                <button
                                    onClick={() => setIsAIAssistantOpen(true)}
                                    className={`${utilStyles.button} ${formBuilderStyles.aiAssistantButton} ${utilStyles.buttonFullWidth}`}
                                    style={{ marginTop: '20px' }}
                                >
                                    {t('formBuilder.aiAssistant')}
                                </button>
                            </div>
                        )}

                        <div className={formBuilderStyles.formBuilderWorkspace}>
                            <textarea
                                value={form.description || ''}
                                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setForm({ ...form, description: e.target.value })}
                                placeholder={t('common.formDescription')}
                                className={`${formBuilderStyles.formDescriptionTextarea} input textarea`}
                                rows={3}
                            />
                            {form.questions.map((q, index) => (
                                <div
                                    key={q.id}
                                    draggable={authEntityType === 'user'}
                                    onDragStart={(e) => handleDragStart(e, index)}
                                    onDragEnter={(e) => handleDragEnter(e, index)}
                                    onDragLeave={handleDragLeave}
                                    onDragEnd={handleDragEnd} 
                                    onDragOver={handleDragOver}
                                    onClick={() => setSelectedQuestionId(q.id)}
                                    className={`${questionEditorStyles.questionEditorWrapper} ${selectedQuestionId === q.id ? questionEditorStyles.questionEditorSelected : ''}`}
                                >
                                    {authEntityType === 'user' && ( 
                                        <div className={questionEditorStyles.dragHandle}>
                                            <i className="fas fa-grip-vertical"></i>
                                        </div>
                                    )}
                                    <QuestionEditor
                                        question={q}
                                        updateQuestion={updateQuestion}
                                        deleteQuestion={deleteQuestion}
                                        isPreview={true}
                                    />
                                </div>
                            ))}
                            {form.questions.length === 0 && (
                                <div className={`${utilStyles.emptyState} ${utilStyles.emptyStateLg}`}>
                                    {t('formBuilder.emptyWorkspace')}
                                </div>
                            )}
                        </div>

                        {((authEntityType === 'user') || (authEntityType === 'company')) && (
                            <div className={`${formBuilderStyles.formBuilderPanel} ${formBuilderStyles.formBuilderPanelRight}`}>
                                <h3 className={formBuilderStyles.panelTitle}>{t('formBuilder.questionSettings')}</h3>
                                {selectedQuestion ? (
                                    <QuestionEditor
                                        question={selectedQuestion}
                                        updateQuestion={updateQuestion}
                                        deleteQuestion={deleteQuestion}
                                        isPreview={false}
                                    />
                                ) : (
                                    <p className={utilStyles.emptyState}>{t('formBuilder.selectQuestionToConfigure')}</p>
                                )}
                            </div>
                        )}
                    </div>

                    {isAIAssistantOpen && (
                        <div className={modalStyles.modalOverlay}>
                            <div className={modalStyles.modal}>
                                <h3 className={modalStyles.modalTitle}>{t('formBuilder.aiAssistantGenerate')}</h3>
                                <p className={modalStyles.modalDescription}>{t('formBuilder.aiDescriptionPrompt')}:</p>
                                <textarea
                                    className="input textarea"
                                    value={aiDescription}
                                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setAiDescription(e.target.value)}
                                    placeholder={t('formBuilder.aiDescriptionExample')}
                                    rows={5}
                                />
                                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                                <div className={modalStyles.modalActions}>
                                    <button onClick={() => setIsAIAssistantOpen(false)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.cancel')}</button>
                                    <button onClick={handleGenerateFormWithAI} className={`${utilStyles.button} ${utilStyles.buttonTertiary}`} disabled={loading}>
                                        {loading ? t('common.generating') : t('formBuilder.generateForm')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {isFormSettingsModalOpen && form._id && (
                        <FormSettingsModal
                            form={form}
                            onSave={handleFormSettingsUpdate}
                            onClose={() => setIsFormSettingsModalOpen(false)}
                            loading={loading}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default FormBuilder;