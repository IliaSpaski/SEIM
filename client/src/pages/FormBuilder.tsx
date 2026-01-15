import React, { useState, useEffect, ChangeEvent, FC, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import QuestionTypePanel from '../components/FormBuilder/QuestionTypePanel';
import QuestionEditor from '../components/FormBuilder/QuestionEditor';
import FormSettingsModal from '../components/FormBuilder/FormSettingsModal';
import FormBuilderHeader from '../components/FormBuilder/FormBuilderHeader';
import { formService } from '../services/formService';
import { aiService } from '../services/aiService';
import { detectPII } from '../utils/piiDetector';
import { IForm, IQuestion, QuestionType } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import formBuilderStyles from '../styles/FormBuilder.module.css';
import modalStyles from '../styles/Modals.module.css';
import questionEditorStyles from '../styles/QuestionEditor.module.css';
import { useAuth } from '../context/AuthContext';
import { AUTH_ROLES, QUESTION_TYPES, FORM_STATUS } from '../constants';
const FormBuilder: FC = () => {
    const { id, projectId } = useParams<{ id: string; projectId?: string }>();
    const navigate = useNavigate();
    const { t } = useI18n();
    const { authEntityType, user } = useAuth();
    const [form, setForm] = useState<IForm>(() => ({
        title: '',
        description: '',
        questions: [],
        status: FORM_STATUS.DRAFT,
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

    const hasPiiQuestions = form.questions.some(q => {
        const isTextField = [QUESTION_TYPES.SHORT_TEXT, QUESTION_TYPES.LONG_TEXT, QUESTION_TYPES.DATE, QUESTION_TYPES.FILE_UPLOAD].includes(q.type as any);
        return isTextField && detectPII(q.text).detected;
    });

    const showGlobalPiiWarning = hasPiiQuestions && !form.displayPiiConsentBlock;

    const enableConsentBlock = () => {
        setForm(prev => ({ ...prev, displayPiiConsentBlock: true }));
        setSuccess(t('formSettings.settingsUpdatedPrompt'));
    };

    const fetchForm = useCallback(async (formId: string) => {
        try {
            setLoading(true);
            const data = await formService.getById(formId);
            setForm(data);
            setLoading(false);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingForm'));
            setLoading(false);
            setForm(prevForm => ({ ...prevForm, _id: undefined, shareSlug: '', project: projectId || '', owner: user?._id || '' }));

            const redirectPath = authEntityType === AUTH_ROLES.USER
                ? (projectId ? `/projects/${projectId}/forms` : '/dashboard')
                : (authEntityType === AUTH_ROLES.COMPANY ? '/company-dashboard' : '/login');
            navigate(redirectPath);
        }
    }, [t, navigate, projectId, authEntityType, user]);

    useEffect(() => {
        if (id && id !== 'new') {
            fetchForm(id);
        } else {
            if (authEntityType !== AUTH_ROLES.USER) {
                setError(t('formBuilder.noPermissionToCreateForm'));
                setLoading(false);
                return;
            }
            if (!projectId) {
                setError(t('formBuilder.noProjectProvided'));
                setLoading(false);
                return;
            }
            setForm(prevForm => ({
                ...prevForm,
                title: t('formBuilder.newFormTitle'),
                project: projectId,
                owner: user?._id || ''
            }));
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
            options: (type.includes('choice') || type === QUESTION_TYPES.DROPDOWN) ? [t('common.option', { number: 1 })] : undefined,
            scaleMin: type === QUESTION_TYPES.SCALE ? 1 : undefined,
            scaleMax: type === QUESTION_TYPES.SCALE ? 5 : undefined,
            description: type === QUESTION_TYPES.SECTION ? '' : undefined,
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
                updatedForm = await formService.update(form._id, form);
                setSuccess(t('formBuilder.formUpdatedSuccess'));
            } else {
                if (authEntityType !== AUTH_ROLES.USER) {
                    setError(t('formBuilder.noPermissionToCreateForm'));
                    setLoading(false);
                    return;
                }
                if (!form.project) {
                    setError(t('formBuilder.noProjectToSave'));
                    setLoading(false);
                    return;
                }
                updatedForm = await formService.create(form.project, form);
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

            const generatedData = await aiService.generateForm(aiDescription);

            setForm(prevForm => ({
                ...prevForm,
                title: generatedData.title || t('formBuilder.aiGeneratedFormDefaultTitle'),
                description: generatedData.description || t('formBuilder.aiGeneratedFormDefaultDescription'),
                questions: (generatedData.questions || []).map(q => ({ ...q, id: generateUniqueId() })) as IQuestion[]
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
    if (id === 'new' && authEntityType !== AUTH_ROLES.USER) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{t('formBuilder.noPermissionToCreateForm')}</p>;
    if (id === 'new' && !form.project) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{t('formBuilder.noProjectToCreateForm')}</p>;

    const selectedQuestion = form.questions.find(q => q.id === selectedQuestionId);

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={formBuilderStyles.formBuilderArea}>

                    {showGlobalPiiWarning && (
                        <div
                            className={`${utilStyles.alert} ${utilStyles.alertWarning}`}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '20px',
                                borderLeft: '5px solid var(--color-warning)'
                            }}
                        >
                            <div>
                                <h4 style={{ margin: '0 0 5px 0', color: '#744210' }}>
                                    <i className="fas fa-shield-alt"></i> {t('formBuilder.globalPiiWarningTitle')}
                                </h4>
                                <span style={{ fontSize: '0.9em' }}>{t('formBuilder.globalPiiWarningText')}</span>
                            </div>
                            <button
                                onClick={enableConsentBlock}
                                className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}
                                style={{ whiteSpace: 'nowrap', marginLeft: '15px' }}
                            >
                                {t('formBuilder.enableConsentBlock')}
                            </button>
                        </div>
                    )}

                    <FormBuilderHeader
                        title={form.title}
                        shareSlug={form.shareSlug}
                        formId={form._id}
                        status={form.status} // Передаем статус
                        loading={loading}
                        isUser={authEntityType === AUTH_ROLES.USER}
                        onTitleChange={(e) => setForm({ ...form, title: e.target.value })}
                        onSave={handleFormSave}
                        onOpenSettings={() => setIsFormSettingsModalOpen(true)}
                    />

                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                    {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}

                    <div className={formBuilderStyles.formBuilderLayout}>
                        {authEntityType === AUTH_ROLES.USER && (
                            <div className={`${formBuilderStyles.formBuilderPanel} ${formBuilderStyles.formBuilderPanelLeft}`}>
                                <QuestionTypePanel addQuestion={addQuestion} />
                                <button
                                    onClick={() => setIsAIAssistantOpen(true)}
                                    className={`${formBuilderStyles.aiAssistantButton}`}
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
                                    draggable={authEntityType === AUTH_ROLES.USER}
                                    onDragStart={(e) => handleDragStart(e, index)}
                                    onDragEnter={(e) => handleDragEnter(e, index)}
                                    onDragLeave={handleDragLeave}
                                    onDragEnd={handleDragEnd}
                                    onDragOver={handleDragOver}
                                    onClick={() => setSelectedQuestionId(q.id)}
                                    className={`${questionEditorStyles.questionEditorWrapper} ${selectedQuestionId === q.id ? questionEditorStyles.questionEditorSelected : ''}`}
                                >
                                    {authEntityType === AUTH_ROLES.USER && (
                                        <div className={questionEditorStyles.dragHandle}>
                                            <i className="fas fa-grip-vertical"></i>
                                        </div>
                                    )}
                                    <QuestionEditor
                                        question={q}
                                        allQuestions={form.questions}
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

                        {(authEntityType === AUTH_ROLES.USER || authEntityType === AUTH_ROLES.COMPANY) && (
                            <div className={`${formBuilderStyles.formBuilderPanel} ${formBuilderStyles.formBuilderPanelRight}`}>
                                <h3 className={formBuilderStyles.panelTitle}>{t('formBuilder.questionSettings')}</h3>
                                {selectedQuestion ? (
                                    <QuestionEditor
                                        question={selectedQuestion}
                                        allQuestions={form.questions}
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
