import React, { ChangeEvent, FC, useState, useEffect } from 'react'; 
import { IQuestion, QuestionType, IConditionalLogic } from '../../types';
import styles from '../../styles/QuestionEditor.module.css';
import utilStyles from '../../styles/Utils.module.css';
import { useI18n } from '../../i18n/i18nContext';
import { QUESTION_TYPES } from '../../constants';

interface QuestionEditorProps {
    question: IQuestion;
    allQuestions?: IQuestion[]; // Новый проп
    updateQuestion: (updatedQuestion: IQuestion) => void;
    deleteQuestion: (questionId: string) => void;
    isPreview?: boolean;
}

const QuestionEditor: FC<QuestionEditorProps> = ({ question, allQuestions = [], updateQuestion, deleteQuestion, isPreview = false }) => {
    const { t } = useI18n();
    const [logic, setLogic] = useState<IConditionalLogic>(question.conditionalLogic || {
        enabled: false,
        triggerQuestionId: '',
        operator: 'eq',
        value: ''
    });

    useEffect(() => {
        setLogic(question.conditionalLogic || {
            enabled: false,
            triggerQuestionId: '',
            operator: 'eq',
            value: ''
        });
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


    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

        if (type === 'checkbox') {
            updateQuestion({ ...question, [name]: checked });
        } else if (name === 'scaleMin' || name === 'scaleMax') {
            const numValue = parseInt(value, 10);
            if (isNaN(numValue)) {
                updateQuestion({ ...question, [name]: undefined });
            } else {
                let finalValue = numValue;
                if (name === 'scaleMax') {
                    if (finalValue < (question.scaleMin || 1)) finalValue = (question.scaleMin || 1);
                    if (finalValue > 15) finalValue = 15;
                } else if (name === 'scaleMin') {
                    if (finalValue < 1) finalValue = 1;
                    if (finalValue > (question.scaleMax || 15)) finalValue = (question.scaleMax || 15);
                }
                updateQuestion({ ...question, [name]: finalValue });
            }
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

    const renderQuestionInput = () => {
        switch (question.type) {
            case QUESTION_TYPES.SHORT_TEXT:
            case QUESTION_TYPES.LONG_TEXT:
                return <textarea className="input textarea" name="text" value={question.text} onChange={handleChange} placeholder={t(`formBuilder.${question.type}Placeholder`)} rows={question.type === QUESTION_TYPES.LONG_TEXT ? 4 : 1} readOnly={isPreview} />;
            case QUESTION_TYPES.SINGLE_CHOICE:
            case QUESTION_TYPES.MULTIPLE_CHOICE:
            case QUESTION_TYPES.DROPDOWN:
                return (
                    <>
                        <input className="input" type="text" name="text" value={question.text} onChange={handleChange} placeholder={t(`formBuilder.${question.type}Placeholder`)} readOnly={isPreview} />
                        {!isPreview && <p className={styles.questionEditorLabel}>{t('formBuilder.options')}</p>}
                        {(question.options || []).map((option, index) => (
                            <div key={index} className={styles.questionEditorOptionContainer}>
                                {!isPreview && (question.type === QUESTION_TYPES.SINGLE_CHOICE ? <input type="radio" disabled /> : <input type="checkbox" disabled />)}
                                <input className={styles.questionEditorOptionInput} type="text" value={option} onChange={(e) => handleOptionChange(index, e.target.value)} placeholder={t('common.option', { number: index + 1 })} readOnly={isPreview} />
                                {!isPreview && <button onClick={() => removeOption(index)} className={styles.questionEditorRemoveOptionButton}>&times;</button>}
                            </div>
                        ))}
                        {!isPreview && <button onClick={addOption} className={`${utilStyles.button} ${styles.questionEditorAddOptionButton}`}>{t('formBuilder.addOption')}</button>}
                        {isPreview && question.options && question.options.length > 0 && (
                            <div className={styles.questionEditorPreviewOptions}>
                                {question.options.map((option, index) => (
                                    <label key={index} className={styles.questionEditorPreviewOptionItem}>
                                        {question.type === QUESTION_TYPES.SINGLE_CHOICE && <input type="radio" name={`${question.id}-preview`} disabled />}
                                        {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && <input type="checkbox" disabled />}
                                        {question.type === QUESTION_TYPES.DROPDOWN && index === 0 && <select className="input" disabled><option>{option}</option></select>}
                                        {(question.type === QUESTION_TYPES.SINGLE_CHOICE || question.type === QUESTION_TYPES.MULTIPLE_CHOICE) && <span>{option}</span>}
                                    </label>
                                ))}
                            </div>
                        )}
                    </>
                );
            case QUESTION_TYPES.DATE: return <><input className="input" type="text" name="text" value={question.text} onChange={handleChange} placeholder={t(`formBuilder.${question.type}Placeholder`)} readOnly={isPreview} /><input type="date" className="input" disabled={isPreview} /></>;
            case QUESTION_TYPES.TIME: return <><input className="input" type="text" name="text" value={question.text} onChange={handleChange} placeholder={t(`formBuilder.${question.type}Placeholder`)} readOnly={isPreview} /><input type="time" className="input" disabled={isPreview} /></>;
            case QUESTION_TYPES.FILE_UPLOAD: return <><input className="input" type="text" name="text" value={question.text} onChange={handleChange} placeholder={t(`formBuilder.${question.type}Placeholder`)} readOnly={isPreview} /><input type="file" className="input" disabled={isPreview} /></>;
            case QUESTION_TYPES.SECTION: return <div className={styles.questionEditorSectionHeader}><input className={styles.questionEditorSectionInput} type="text" name="text" value={question.text} onChange={handleChange} placeholder={t('formBuilder.sectionPlaceholder')} readOnly={isPreview} />{((!isPreview && question.description !== undefined) || (isPreview && question.description)) && (<textarea className={styles.questionEditorSectionTextarea} name="description" value={question.description || ''} onChange={handleChange} placeholder={t('formBuilder.sectionDescriptionPlaceholder')} rows={2} readOnly={isPreview} />)}</div>;
            case QUESTION_TYPES.DESCRIPTION: return <div className={styles.questionEditorDescriptionBlock}><textarea className={`${styles.questionEditorDescriptionTextarea} input textarea`} name="text" value={question.text} onChange={handleChange} placeholder={t('formBuilder.descriptionPlaceholder')} rows={3} readOnly={isPreview} /></div>;
            case QUESTION_TYPES.IMAGE_VIDEO: return <><label className={styles.questionEditorLabel}>{t('formBuilder.mediaUrl')}:</label><input className="input" type="url" name="mediaUrl" value={question.mediaUrl || ''} onChange={handleChange} placeholder={t('formBuilder.mediaUrlPlaceholder')} readOnly={isPreview} /><label className={styles.questionEditorLabel} style={{ marginTop: 'var(--spacing-sm)' }}>{t('formBuilder.mediaDescription')}:</label><input className="input" type="text" name="text" value={question.text || ''} onChange={handleChange} placeholder={t('formBuilder.mediaDescriptionPlaceholder')} readOnly={isPreview} />{question.mediaUrl && (<div className={styles.questionEditorMediaPreview}>{isImageUrl(question.mediaUrl) ? <img src={question.mediaUrl} alt={question.text || t('common.image')} /> : isVideoUrl(question.mediaUrl) ? <video src={question.mediaUrl} controls /> : <p className={`${utilStyles.alert} ${utilStyles.alertWarning}`}>{t('formBuilder.unsupportedMediaFormat')}</p>}{question.text && <p className={styles.mediaCaption}>{question.text}</p>}</div>)}</>;
            case QUESTION_TYPES.SCALE: return <><input className="input" type="text" name="text" value={question.text} onChange={handleChange} placeholder={t('formBuilder.scalePlaceholder')} readOnly={isPreview} />{!isPreview && <><label className={styles.questionEditorLabel}>{t('formBuilder.scaleStart')}</label><input className="input" type="number" name="scaleMin" value={question.scaleMin === undefined ? '' : question.scaleMin} onChange={handleChange} min="1" max="14" /><label className={styles.questionEditorLabel}>{t('formBuilder.scaleEnd')}</label><input className="input" type="number" name="scaleMax" value={question.scaleMax === undefined ? '' : question.scaleMax} onChange={handleChange} min={(question.scaleMin || 1) + 1} max="15" /></>}<div className={styles.questionEditorScaleRangePreview}><input type="range" min={question.scaleMin ?? 1} max={question.scaleMax ?? 15} value={Math.round(((question.scaleMin ?? 1) + (question.scaleMax ?? 15)) / 2)} className={styles.scaleRangeInput} disabled={isPreview} onChange={() => { }} /><div className={styles.scaleRangeLabels}><span>{question.scaleMin ?? 1}</span><span>{question.scaleMax ?? 15}</span></div></div></>;
            default: return <p>{t('common.unknownQuestionType')}: {getQuestionTypeLabel(question.type)}</p>;
        }
    };

    // Получаем опции выбранного вопроса-триггера для отображения в селекте значений
    const triggerQuestion = allQuestions.find(q => q.id === logic.triggerQuestionId);

    const isPIIField = ([QUESTION_TYPES.SHORT_TEXT, QUESTION_TYPES.LONG_TEXT] as QuestionType[]).includes(question.type) &&
        (question.text.toLowerCase().includes(t('profile.name').toLowerCase()) ||
            question.text.toLowerCase().includes(t('auth.email').toLowerCase()) ||
            question.text.toLowerCase().includes(t('profile.phone').toLowerCase()) ||
            question.text.toLowerCase().includes(t('profile.address').toLowerCase()));

    return (
        <div className={`${styles.questionEditor} ${isPreview ? styles.questionEditorPreview : ''}`}>
            {!isPreview && (
                <button onClick={() => deleteQuestion(question.id)} className={styles.questionEditorDeleteButton}>
                    &times;
                </button>
            )}
            {!isPreview && <p className={styles.questionEditorLabel}>{t('common.type')}: {getQuestionTypeLabel(question.type)}</p>}

            {isPIIField && !isPreview && (
                <div className={`${utilStyles.alert} ${utilStyles.alertWarning} ${styles.questionEditorPrivacyWarning}`}>
                    {t('formBuilder.piiWarning')}
                </div>
            )}

            {renderQuestionInput()}

            {!isPreview && (
                <>
                    <div style={{ marginTop: '15px', borderTop: '1px dashed var(--color-border)', paddingTop: '15px' }}>
                        <label className={styles.questionEditorLabel}>
                            <input
                                type="checkbox"
                                name="required"
                                checked={question.required}
                                onChange={handleChange}
                                style={{ marginRight: '8px' }}
                            />
                            {t('formBuilder.requiredQuestion')}
                        </label>
                    </div>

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
                </>
            )}
        </div>
    );
};

export default QuestionEditor;