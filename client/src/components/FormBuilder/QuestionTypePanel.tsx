import React, { FC } from 'react';
import { QuestionType } from '../../types';
import styles from '../../styles/FormBuilder.module.css';
import { useI18n } from '../../i18n/i18nContext';

interface QuestionTypePanelProps {
    addQuestion: (type: QuestionType) => void;
}

const QuestionTypePanel: FC<QuestionTypePanelProps> = ({ addQuestion }) => {
    const { t } = useI18n();

    const questionTypes: { id: QuestionType; label: string }[] = [
        { id: 'short-text', label: t('formBuilder.shortText') },
        { id: 'long-text', label: t('formBuilder.longText') },
        { id: 'single-choice', label: t('formBuilder.singleChoice') },
        { id: 'multiple-choice', label: t('formBuilder.multipleChoice') },
        { id: 'dropdown', label: t('formBuilder.dropdown') },
        { id: 'scale', label: t('formBuilder.scale') },
        { id: 'date', label: t('formBuilder.date') },
        { id: 'time', label: t('formBuilder.time') },
        { id: 'file-upload', label: t('formBuilder.fileUpload') },
        { id: 'section', label: t('formBuilder.section') },
        { id: 'description', label: t('formBuilder.description') },
        { id: 'image-video', label: t('formBuilder.imageVideo') },
    ];

    return (
        <div className={styles.formBuilderPanel}>
            <h3 className={styles.panelTitle}>{t('formBuilder.questionTypes')}</h3>
            {questionTypes.map(type => (
                <button
                    key={type.id}
                    onClick={() => addQuestion(type.id)}
                    className={styles.questionTypePanelButton}
                >
                    {type.label}
                </button>
            ))}
        </div>
    );
};

export default QuestionTypePanel;
