import React, { ChangeEvent, FC } from 'react';
import { IQuestion } from '../../types';
import styles from '../../styles/QuestionEditor.module.css';
import utilStyles from '../../styles/Utils.module.css';
import { useI18n } from '../../i18n/i18nContext';

interface QuestionEditorProps {
    question: IQuestion;
    updateQuestion: (updatedQuestion: IQuestion) => void;
    deleteQuestion: (questionId: string) => void;
    isPreview?: boolean;
}

const QuestionEditor: FC<QuestionEditorProps> = ({ question, updateQuestion, deleteQuestion, isPreview = false }) => {
    const { t } = useI18n();

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

        if (type === 'checkbox') {
            updateQuestion({ ...question, [name]: checked });
        } else if (name === 'scaleMin' || name === 'scaleMax') {
            const numValue = Number(value);
            if (name === 'scaleMax' && numValue > 15) {
                updateQuestion({ ...question, [name]: 15 });
            } else {
                updateQuestion({ ...question, [name]: numValue });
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


    const renderQuestionInput = () => {
        switch (question.type) {
            case 'short-text':
            case 'long-text':
                return (
                    <textarea
                        className="input textarea"
                        name="text"
                        value={question.text}
                        onChange={handleChange}
                        placeholder={t(`formBuilder.${question.type}Placeholder`)}
                        rows={question.type === 'long-text' ? 4 : 1}
                        readOnly={isPreview}
                    />
                );
            case 'single-choice':
            case 'multiple-choice':
            case 'dropdown':
                return (
                    <>
                        <input
                            className="input"
                            type="text"
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            placeholder={t(`formBuilder.${question.type}Placeholder`)}
                            readOnly={isPreview}
                        />
                        {!isPreview && <p className={styles.questionEditorLabel}>{t('formBuilder.options')}</p>}
                        {(question.options || []).map((option, index) => (
                            <div key={index} className={styles.questionEditorOptionContainer}>
                                {!isPreview && (question.type === 'single-choice' ? <input type="radio" disabled /> : <input type="checkbox" disabled />)}
                                <input
                                    className={styles.questionEditorOptionInput}
                                    type="text"
                                    value={option}
                                    onChange={(e) => handleOptionChange(index, e.target.value)}
                                    placeholder={t('common.option', { number: index + 1 })}
                                    readOnly={isPreview}
                                />
                                {!isPreview && (
                                    <button onClick={() => removeOption(index)} className={styles.questionEditorRemoveOptionButton}>
                                        &times;
                                    </button>
                                )}
                            </div>
                        ))}
                        {!isPreview && (
                            <button onClick={addOption} className={`${utilStyles.button} ${styles.questionEditorAddOptionButton}`}>
                                {t('formBuilder.addOption')}
                            </button>
                        )}
                        {isPreview && question.options && question.options.length > 0 && (
                            <div style={{ marginTop: '10px' }}>
                                {question.options.map((option, index) => (
                                    <div key={index} className={styles.questionEditorOptionContainer}>
                                        {question.type === 'single-choice' && <input type="radio" name={`${question.id}-preview`} disabled />}
                                        {question.type === 'multiple-choice' && <input type="checkbox" disabled />}
                                        {question.type === 'dropdown' && index === 0 && <select className="input" disabled><option>{option}</option></select>}
                                        {(question.type === 'single-choice' || question.type === 'multiple-choice') && <span>{option}</span>}
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                );
            case 'date':
                return (
                    <>
                        <input
                            className="input"
                            type="text"
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            placeholder={t(`formBuilder.${question.type}Placeholder`)}
                            readOnly={isPreview}
                        />
                        <input type="date" className="input" disabled={isPreview} />
                    </>
                );
            case 'time':
                return (
                    <>
                        <input
                            className="input"
                            type="text"
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            placeholder={t(`formBuilder.${question.type}Placeholder`)}
                            readOnly={isPreview}
                        />
                        <input type="time" className="input" disabled={isPreview} />
                    </>
                );
            case 'file-upload':
                return (
                    <>
                        <input
                            className="input"
                            type="text"
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            placeholder={t(`formBuilder.${question.type}Placeholder`)}
                            readOnly={isPreview}
                        />
                        <input type="file" className="input" disabled={isPreview} />
                    </>
                );
            case 'section':
                return (
                    <div className={styles.questionEditorSectionHeader}>
                        <input
                            className={styles.questionEditorSectionInput}
                            type="text"
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            placeholder={t('formBuilder.sectionPlaceholder')}
                            readOnly={isPreview}
                        />
                        {((!isPreview && question.description !== undefined) || (isPreview && question.description)) && (
                            <textarea
                                className={styles.questionEditorSectionTextarea}
                                name="description"
                                value={question.description || ''}
                                onChange={handleChange}
                                placeholder={t('formBuilder.sectionDescriptionPlaceholder')}
                                rows={2}
                                readOnly={isPreview}
                            />
                        )}
                    </div>
                );
            case 'description':
                return (
                    <div className={styles.questionEditorDescriptionBlock}>
                        <textarea
                            className={`${styles.questionEditorDescriptionTextarea} input textarea`}
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            placeholder={t('formBuilder.descriptionPlaceholder')}
                            rows={3}
                            readOnly={isPreview}
                        />
                    </div>
                );
            case 'image-video':
                return (
                    <>
                        <label className={styles.questionEditorLabel}>{t('formBuilder.mediaUrl')}:</label>
                        <input
                            className="input"
                            type="url"
                            name="mediaUrl"
                            value={question.mediaUrl || ''}
                            onChange={handleChange}
                            placeholder={t('formBuilder.mediaUrlPlaceholder')}
                            readOnly={isPreview}
                        />
                        <label className={styles.questionEditorLabel} style={{marginTop: 'var(--spacing-sm)'}}>{t('formBuilder.mediaDescription')}:</label>
                        <input
                            className="input"
                            type="text"
                            name="text"
                            value={question.text || ''}
                            onChange={handleChange}
                            placeholder={t('formBuilder.mediaDescriptionPlaceholder')}
                            readOnly={isPreview}
                        />

                        {question.mediaUrl && (
                            <div className={styles.questionEditorMediaPreview}>
                                {isImageUrl(question.mediaUrl) ?
                                    <img src={question.mediaUrl} alt={question.text || t('common.image')} /> :
                                    isVideoUrl(question.mediaUrl) ?
                                    <video src={question.mediaUrl} controls /> :
                                    <p className={utilStyles.alertWarning}>{t('formBuilder.unsupportedMediaFormat')}</p>
                                }
                                {question.text && <p className={styles.mediaCaption}>{question.text}</p>}
                            </div>
                        )}
                    </>
                );
            case 'scale':
                return (
                    <>
                        <input
                            className="input"
                            type="text"
                            name="text"
                            value={question.text}
                            onChange={handleChange}
                            placeholder={t('formBuilder.scalePlaceholder')}
                            readOnly={isPreview}
                        />
                        {!isPreview && (
                            <>
                                <label className={styles.questionEditorLabel}>{t('formBuilder.scaleStart')}</label>
                                <input
                                    className="input"
                                    type="number"
                                    name="scaleMin"
                                    value={question.scaleMin || 1}
                                    onChange={handleChange}
                                    min="1"
                                    max="15" 
                                />
                                <label className={styles.questionEditorLabel}>{t('formBuilder.scaleEnd')}</label>
                                <input
                                    className="input"
                                    type="number"
                                    name="scaleMax"
                                    value={question.scaleMax || 5}
                                    onChange={handleChange}
                                    min="1"
                                    max="15" 
                                />
                            </>
                        )}
                        <div className={styles.questionEditorScaleOptions}>
                            {Array.from({ length: Math.min(15, ((question.scaleMax || 5) - (question.scaleMin || 1) + 1)) }, (_, i) => { 
                                const value = (question.scaleMin || 1) + i;
                                return (
                                    <span key={i} className={styles.questionEditorScaleOption}>
                                        {value}
                                    </span>
                                );
                            })}
                        </div>
                    </>
                );
            default:
                return <p>{t('common.unknownQuestionType')}: {question.type}</p>;
        }
    };

    const isPIIField = ['short-text', 'long-text'].includes(question.type) &&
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
            {!isPreview && <p className={styles.questionEditorLabel}>{t('common.type')}: {t(`common.${question.type}Label` || question.type)}</p>}
            {isPIIField && !isPreview && (
                <div className={`${utilStyles.alert} ${utilStyles.alertWarning} ${styles.questionEditorPrivacyWarning}`}>
                    {t('formBuilder.piiWarning')}
                </div>
            )}
            {renderQuestionInput()}
            {!isPreview && (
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
            )}
        </div>
    );
};

export default QuestionEditor;
