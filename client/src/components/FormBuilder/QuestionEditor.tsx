import React, { ChangeEvent, FC, useState, useEffect, useRef } from 'react';
import { IQuestion, QuestionType, IConditionalLogic } from '../../types';
import styles from '../../styles/QuestionEditor.module.css';
import utilStyles from '../../styles/Utils.module.css';
import { useI18n } from '../../i18n/i18nContext';
import { QUESTION_TYPES } from '../../constants';
import { detectPII } from '../../utils/piiDetector';

interface QuestionEditorProps {
    question: IQuestion;
    allQuestions?: IQuestion[];
    updateQuestion: (updatedQuestion: IQuestion) => void;
    deleteQuestion: (questionId: string) => void;
    isPreview?: boolean;
}

const QuestionEditor: FC<QuestionEditorProps> = ({ question, allQuestions = [], updateQuestion, deleteQuestion, isPreview = false }) => {
    const { t } = useI18n();
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
        }
    }, [question.text]);

    const [logic, setLogic] = useState<IConditionalLogic>(question.conditionalLogic || { enabled: false, triggerQuestionId: '', operator: 'eq', value: '' });

    useEffect(() => {
        setLogic(question.conditionalLogic || { enabled: false, triggerQuestionId: '', operator: 'eq', value: '' });
    }, [question.conditionalLogic]);

    const handleLogicChange = (field: keyof IConditionalLogic, value: any) => {
        const newLogic = { ...logic, [field]: value };
        setLogic(newLogic);
        updateQuestion({ ...question, conditionalLogic: newLogic });
    };

    const availableTriggerQuestions = allQuestions.filter((q, index) => {
        const currentIndex = allQuestions.findIndex(curr => curr.id === question.id);
        return index < currentIndex &&
            [QUESTION_TYPES.SINGLE_CHOICE, QUESTION_TYPES.DROPDOWN].includes(q.type as any);
    }).filter(q => q.type === QUESTION_TYPES.SINGLE_CHOICE || q.type === QUESTION_TYPES.DROPDOWN);

    const [touched, setTouched] = useState(false);
    const isTextValid = question.text && question.text.trim().length > 0;
    const showError = touched && !isTextValid;

    const handleBlur = () => {
        setTouched(true);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        // @ts-ignore
        const checked = type === 'checkbox' ? e.target.checked : undefined;

        if (name === 'text') {
            setTouched(true);
        }

        if (type === 'checkbox') {
            updateQuestion({ ...question, [name]: checked });
        } else if (name === 'scaleMin' || name === 'scaleMax') {
            if (value === '') {
                // @ts-ignore
                updateQuestion({ ...question, [name]: '' });
                return;
            }

            let numValue = parseInt(value, 10);
            if (isNaN(numValue)) return;

            if (numValue < 0) numValue = 0;
            if (numValue > 100) numValue = 100;

            if (name === 'scaleMin') {
            } else if (name === 'scaleMax') {
                const currentMin = question.scaleMin || 0;
                if (numValue < currentMin) {
                }
            }

            updateQuestion({ ...question, [name]: numValue });

        } else {
            updateQuestion({ ...question, [name]: value });
        }
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...(question.options || [])];
        newOptions[index] = value;
        updateQuestion({ ...question, options: newOptions });
    };

    const addOption = () => {
        updateQuestion({ ...question, options: [...(question.options || []), t('common.option', { number: (question.options?.length || 0) + 1 })] });
    };

    const removeOption = (index: number) => {
        const newOptions = (question.options || []).filter((_, i) => i !== index);
        updateQuestion({ ...question, options: newOptions });
    };

    const isImageUrl = (url: string) => /\.(jpeg|jpg|gif|png|webp|svg)$/i.test(url);
    const isVideoUrl = (url: string) => /\.(mp4|webm|ogg)$/i.test(url);

    const getQuestionTypeLabel = (type: QuestionType): string => {
        return t(`common.${type}Label`) || type;
    };

    const renderTitleInput = () => (
        <div style={{ marginBottom: '15px' }}>
            <textarea
                ref={textareaRef}
                className={`${styles.questionInputMain} ${showError ? utilStyles.inputError : ''}`}
                name="text"
                value={question.text}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t(`formBuilder.${question.type}Placeholder`)}
                rows={1}
            />
            {showError && <span className={utilStyles.errorMessage}>{t('formBuilder.questionTextRequired')}</span>}
        </div>
    );

    const renderSpecificInputs = () => {
        switch (question.type) {
            case QUESTION_TYPES.SHORT_TEXT:
                return <div style={{ borderBottom: '1px dotted var(--color-border)', padding: '8px 0', color: 'var(--color-text-secondary)' }}>{t('formBuilder.shortText')}</div>;
            case QUESTION_TYPES.LONG_TEXT:
                return <div style={{ borderBottom: '1px dotted var(--color-border)', padding: '8px 0', color: 'var(--color-text-secondary)' }}>{t('formBuilder.longText')}</div>;

            case QUESTION_TYPES.SINGLE_CHOICE:
            case QUESTION_TYPES.MULTIPLE_CHOICE:
            case QUESTION_TYPES.DROPDOWN:
                return (
                    <div>
                        {(question.options || []).map((option, index) => (
                            <div key={index} className={styles.questionEditorOptionContainer}>
                                {question.type === QUESTION_TYPES.SINGLE_CHOICE && <input type="radio" disabled />}
                                {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && <input type="checkbox" disabled />}
                                {question.type === QUESTION_TYPES.DROPDOWN && <span>{index + 1}.</span>}

                                <input
                                    className={styles.questionEditorOptionInput}
                                    type="text"
                                    value={option}
                                    onChange={(e) => handleOptionChange(index, e.target.value)}
                                    placeholder={t('common.option', { number: index + 1 })}
                                />
                                <button onClick={() => removeOption(index)} className={styles.questionEditorRemoveOptionButton}>
                                    &times;
                                </button>
                            </div>
                        ))}
                        <button onClick={addOption} className={styles.questionEditorAddOptionButton}>
                            + {t('formBuilder.addOption')}
                        </button>
                    </div>
                );

            case QUESTION_TYPES.DATE: return <input type="date" className="input" disabled />;
            case QUESTION_TYPES.TIME: return <input type="time" className="input" disabled />;
            case QUESTION_TYPES.FILE_UPLOAD: return <input type="file" className="input" disabled />;
            case QUESTION_TYPES.SECTION: return null;
            case QUESTION_TYPES.DESCRIPTION: return null;

            case QUESTION_TYPES.IMAGE_VIDEO:
                return (
                    <>
                        <input className="input" type="url" name="mediaUrl" value={question.mediaUrl || ''} onChange={handleChange} placeholder={t('formBuilder.mediaUrlPlaceholder')} style={{ marginBottom: '10px' }} />
                        {question.mediaUrl && (
                            <div className={styles.questionEditorMediaPreview}>
                                {isImageUrl(question.mediaUrl) ? <img src={question.mediaUrl} alt="Media" /> : isVideoUrl(question.mediaUrl) ? <video src={question.mediaUrl} controls /> : null}
                            </div>
                        )}
                    </>
                );

            case QUESTION_TYPES.SCALE:
                return (
                    <div className={styles.questionEditorScaleRangePreview}>
                        <span>{question.scaleMin ?? 1}</span>
                        <div style={{ flexGrow: 1, margin: '0 10px', borderBottom: '2px solid var(--color-border)' }}></div>
                        <span>{question.scaleMax ?? 5}</span>
                    </div>
                );
            default: return null;
        }
    };

    const piiResult = ([QUESTION_TYPES.SHORT_TEXT, QUESTION_TYPES.LONG_TEXT, QUESTION_TYPES.DATE, QUESTION_TYPES.FILE_UPLOAD] as QuestionType[]).includes(question.type)
        ? detectPII(question.text)
        : { detected: false, type: null };

    const getPiiTypeLabel = (type: string | null) => {
        switch (type) {
            case 'contact': return t('formBuilder.piiTypeContact');
            case 'identity': return t('formBuilder.piiTypeIdentity');
            case 'financial': return t('formBuilder.piiTypeFinancial');
            case 'demographic': return t('formBuilder.piiTypeDemographic');
            default: return '';
        }
    };

    const triggerQuestion = allQuestions.find(q => q.id === logic.triggerQuestionId);

    if (isPreview) {
        return (
            <div className={`${styles.questionEditor} ${isPreview ? styles.questionEditorPreview : ''}`}>
                {piiResult.detected && !isPreview && (
                    <div
                        className={`${utilStyles.alert} ${utilStyles.alertWarning} ${styles.questionEditorPrivacyWarning}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                        <i className="fas fa-user-shield" style={{ fontSize: '1.2em' }}></i>
                        <div>
                            <strong>{getPiiTypeLabel(piiResult.type)}:</strong> {t('formBuilder.piiWarning')}
                        </div>
                    </div>
                )}

                {question.type !== QUESTION_TYPES.DESCRIPTION && renderTitleInput()}

                {question.type === QUESTION_TYPES.DESCRIPTION && (
                    <div style={{ marginBottom: '15px' }}>
                        <textarea
                            className={`${styles.questionInputMain} ${showError ? utilStyles.inputError : ''}`}
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder={t('formBuilder.descriptionPlaceholder')}
                            rows={3}
                        />
                    </div>
                )}

                {renderSpecificInputs()}

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--color-border)', paddingTop: '10px', marginTop: '15px' }}>
                    <button onClick={() => deleteQuestion(question.id)} className={styles.questionEditorDeleteButton} style={{ position: 'static', border: 'none', marginLeft: 'auto' }}>
                        <i className="fas fa-trash-alt"></i>
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', marginLeft: '15px', borderLeft: '1px solid var(--color-border)', paddingLeft: '15px' }}>
                        <label style={{ fontSize: '0.9em', display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                            {t('formBuilder.requiredQuestion')}
                            <input
                                type="checkbox"
                                name="required"
                                checked={question.required}
                                onChange={handleChange}
                                style={{ marginLeft: '8px' }}
                            />
                        </label>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.questionEditor}>
            <p className={styles.questionEditorLabel}>{t('common.type')}: {getQuestionTypeLabel(question.type)}</p>

            {question.type === QUESTION_TYPES.SCALE && (
                <>
                    <label className={styles.questionEditorLabel}>{t('formBuilder.scaleStart')}</label>
                    <input
                        className="input"
                        type="number"
                        name="scaleMin"
                        value={question.scaleMin === undefined ? '' : question.scaleMin}
                        onChange={handleChange}
                        style={{ marginBottom: '10px' }}
                    />
                    <label className={styles.questionEditorLabel}>{t('formBuilder.scaleEnd')}</label>
                    <input
                        className="input"
                        type="number"
                        name="scaleMax"
                        value={question.scaleMax === undefined ? '' : question.scaleMax}
                        onChange={handleChange}
                    />
                </>
            )}

            <div style={{ marginTop: '15px', borderTop: '1px dashed var(--color-border)', paddingTop: '15px' }}>
                <label className={styles.questionEditorLabel} style={{ fontWeight: 600 }}>
                    <input
                        type="checkbox"
                        checked={logic.enabled}
                        onChange={(e) => handleLogicChange('enabled', e.target.checked)}
                        style={{ marginRight: '8px' }}
                    />
                    {t('formBuilder.enableLogic')}
                </label>

                {logic.enabled && (
                    <div style={{ marginTop: '10px', padding: '10px', backgroundColor: 'var(--color-bg-light)', borderRadius: '4px' }}>
                        <p style={{ fontSize: '0.9em', marginBottom: '5px' }}>{t('formBuilder.showIf')}:</p>
                        <select
                            className="input"
                            value={logic.triggerQuestionId}
                            onChange={(e) => handleLogicChange('triggerQuestionId', e.target.value)}
                            style={{ marginBottom: '5px' }}
                        >
                            <option value="">{t('formBuilder.selectQuestion')}</option>
                            {availableTriggerQuestions.map(q => (
                                <option key={q.id} value={q.id}>{q.text.substring(0, 40) + (q.text.length > 40 ? '...' : '')}</option>
                            ))}
                        </select>

                        <select
                            className="input"
                            value={logic.operator}
                            onChange={(e) => handleLogicChange('operator', e.target.value)}
                            style={{ marginBottom: '5px' }}
                        >
                            <option value="eq">{t('formBuilder.operatorEquals')}</option>
                            <option value="neq">{t('formBuilder.operatorNotEquals')}</option>
                        </select>

                        {triggerQuestion ? (
                            <select
                                className="input"
                                value={logic.value}
                                onChange={(e) => handleLogicChange('value', e.target.value)}
                            >
                                <option value="">{t('formBuilder.selectValue')}</option>
                                {triggerQuestion.options?.map((opt, idx) => (
                                    <option key={idx} value={opt}>{opt}</option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type="text"
                                className="input"
                                value={logic.value}
                                onChange={(e) => handleLogicChange('value', e.target.value)}
                                placeholder={t('formBuilder.enterValue')}
                            />
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuestionEditor;