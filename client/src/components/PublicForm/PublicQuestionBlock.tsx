import React, { FC, ChangeEvent, memo, useState } from 'react';
import { IQuestion } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import utilStyles from '../../styles/Utils.module.css';
import publicFormStyles from '../../styles/PublicFormView.module.css';
import { QUESTION_TYPES } from '../../constants';
import { formService } from '../../services/formService';
interface PublicQuestionBlockProps {
    question: IQuestion;
    answer: string | string[] | number | null | undefined;
    onChange: (questionId: string, value: string | number, type: string) => void;
}
const PublicQuestionBlock: FC<PublicQuestionBlockProps> = ({ question, answer, onChange }) => {
    const { t } = useI18n();
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [localError, setLocalError] = useState('');

    const validate = (val: any) => {
        if (question.required) {
            if (val === undefined || val === '' || val === null || (Array.isArray(val) && val.length === 0)) {
                setLocalError(t('publicForm.requiredField'));
                return false;
            }
        }
        setLocalError('');
        return true;
    };

    const handleBlur = () => {
        validate(answer);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const val = e.target.value;
        onChange(question.id, val, question.type);
        if (localError) validate(val);
    };

    const handleMultiChoiceChange = (option: string) => {
        onChange(question.id, option, question.type);
    };

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setUploading(true);
            setUploadError('');
            setLocalError('');
            try {
                const file = e.target.files[0];
                const response = await formService.uploadFile(file);
                onChange(question.id, response.url, question.type);
            } catch (err: any) {
                console.error(err);
                setUploadError(t('common.error') + ': ' + (err.response?.data?.msg || err.message));
            } finally {
                setUploading(false);
            }
        }
    };

    const isImageUrl = (url: string) => /\.(jpeg|jpg|gif|png|webp|svg)$/i.test(url);
    const isVideoUrl = (url: string) => /\.(mp4|webm|ogg)$/i.test(url);

    if (question.type === QUESTION_TYPES.SECTION) {
        return (
            <div className={publicFormStyles.publicFormSectionDivider}>
                <h3 className={publicFormStyles.publicFormSectionTitle}>{question.text}</h3>
                {question.description && <p className={publicFormStyles.publicFormSectionDescription}>{question.description}</p>}
            </div>
        );
    }

    if (question.type === QUESTION_TYPES.DESCRIPTION) {
        return <p className={publicFormStyles.publicFormDescriptionText}>{question.text}</p>;
    }

    if (question.type === QUESTION_TYPES.IMAGE_VIDEO) {
        return (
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
        );
    }

    const inputClassName = `input ${localError ? utilStyles.inputError : ''}`;

    if (question.type === QUESTION_TYPES.SCALE) {
    const min = question.scaleMin ?? 1;
    const max = question.scaleMax ?? 5; 
    const currentValue = Number(answer) || min;

    return (
        <div className={publicFormStyles.publicFormQuestionBlock}>
            <h4 className={publicFormStyles.publicFormQuestionText}>
                {question.text} {question.required && <span className={utilStyles.textDanger}>*</span>}
            </h4>
            <div className={publicFormStyles.publicFormScaleContainer}>
                <label className={publicFormStyles.scaleRangeLabel}>
                    <span>{min}</span>
                    <input
                        type="range"
                        min={min}
                        max={max}
                        value={currentValue}
                        onChange={(e) => onChange(question.id, Number(e.target.value), question.type)}
                        required={question.required}
                        className={publicFormStyles.scaleRangeInput} 
                    />
                    <span>{max}</span> 
                </label>
                <div className={publicFormStyles.scaleCurrentValue}>
                    {t('publicForm.currentScaleValue', { value: currentValue })}
                </div>
            </div>
        </div>
    );
}

    return (
        <div className={publicFormStyles.publicFormQuestionBlock}>
            <h4 className={publicFormStyles.publicFormQuestionText}>
                {question.text} {question.required && <span className={utilStyles.textDanger}>*</span>}
            </h4>

            {question.type === QUESTION_TYPES.SHORT_TEXT && (
                <>
                    <input
                        type="text"
                        className={inputClassName}
                        value={(answer as string) || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required={question.required}
                    />
                    {localError && <span className={utilStyles.errorMessage}>{localError}</span>}
                </>
            )}

            {question.type === QUESTION_TYPES.LONG_TEXT && (
                <>
                    <textarea
                        className={`textarea ${localError ? utilStyles.inputError : ''}`}
                        value={(answer as string) || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        rows={4}
                        required={question.required}
                    />
                    {localError && <span className={utilStyles.errorMessage}>{localError}</span>}
                </>
            )}

            {question.type === QUESTION_TYPES.SINGLE_CHOICE && (
                <div>
                    {question.options?.map((option, index) => (
                        <div key={index} className={publicFormStyles.publicFormOptionItem}>
                            <input
                                type="radio"
                                id={`${question.id}-${index}`}
                                name={question.id}
                                value={option}
                                checked={answer === option}
                                onChange={handleChange}
                                required={question.required}
                            />
                            <label htmlFor={`${question.id}-${index}`}>{option}</label>
                        </div>
                    ))}
                </div>
            )}

            {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
                <div>
                    {question.options?.map((option, index) => (
                        <div key={index} className={publicFormStyles.publicFormOptionItem}>
                            <input
                                type="checkbox"
                                id={`${question.id}-${index}`}
                                name={question.id}
                                value={option}
                                checked={(answer as string[] || []).includes(option)}
                                onChange={() => handleMultiChoiceChange(option)}
                            />
                            <label htmlFor={`${question.id}-${index}`}>{option}</label>
                        </div>
                    ))}
                </div>
            )}

            {question.type === QUESTION_TYPES.DROPDOWN && (
                <>
                    <select
                        className={inputClassName}
                        value={(answer as string) || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required={question.required}
                    >
                        <option value="">{t('common.select')}</option>
                        {question.options?.map((option, index) => (
                            <option key={index} value={option}>{option}</option>
                        ))}
                    </select>
                    {localError && <span className={utilStyles.errorMessage}>{localError}</span>}
                </>
            )}

            {question.type === QUESTION_TYPES.DATE && (
                <>
                    <input
                        type="date"
                        className={inputClassName}
                        value={(answer as string) || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required={question.required}
                    />
                    {localError && <span className={utilStyles.errorMessage}>{localError}</span>}
                </>
            )}

            {question.type === QUESTION_TYPES.TIME && (
                <>
                    <input
                        type="time"
                        className={inputClassName}
                        value={(answer as string) || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        required={question.required}
                    />
                    {localError && <span className={utilStyles.errorMessage}>{localError}</span>}
                </>
            )}

            {/* {question.type === QUESTION_TYPES.SCALE && (
                <div className={publicFormStyles.publicFormScaleContainer}>
                    <label className={publicFormStyles.scaleRangeLabel}>
                        <span>{question.scaleMin ?? 1}</span>
                        <input
                            type="range"
                            min={question.scaleMin ?? 1}
                            max={question.scaleMax ?? 15}
                            value={Number(answer) ?? (question.scaleMin ?? 1)}
                            onChange={(e) => onChange(question.id, Number(e.target.value), question.type)}
                            required={question.required}
                            className={publicFormStyles.scaleRangeInput}
                        />
                        <span>{question.scaleMax ?? 15}</span>
                    </label>
                    <div className={publicFormStyles.scaleCurrentValue}>
                        {t('publicForm.currentScaleValue', { value: Number(answer) ?? (question.scaleMin ?? 1) })}
                    </div>
                </div>
            )} */}

            {question.type === QUESTION_TYPES.FILE_UPLOAD && (
                <div>
                    <input
                        type="file"
                        className={`input ${localError ? utilStyles.inputError : ''}`}
                        onChange={handleFileUpload}
                        disabled={uploading}
                        required={question.required && !answer}
                    />
                    {uploading && <p className={utilStyles.textSecondary}>{t('common.loading')}</p>}
                    {uploadError && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{uploadError}</p>}
                    {localError && <span className={utilStyles.errorMessage}>{localError}</span>}

                    {answer && typeof answer === 'string' && (
                        <div style={{ marginTop: '10px' }}>
                            ✅ <a href={answer} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                                {t('common.viewDetails')} (File)
                            </a>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default memo(PublicQuestionBlock);