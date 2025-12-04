import React, { FC } from 'react';
import { QuestionType } from '../../types';
import styles from '../../styles/FormBuilder.module.css';
import { useI18n } from '../../i18n/i18nContext';
import { QUESTION_TYPES } from '../../constants';

interface QuestionTypePanelProps {
    addQuestion: (type: QuestionType) => void;
}

const QuestionTypePanel: FC<QuestionTypePanelProps> = ({ addQuestion }) => {
    const { t } = useI18n();

    const questionTypes: { id: QuestionType; label: string }[] = [
        { id: QUESTION_TYPES.SHORT_TEXT, label: t('formBuilder.shortText') },
        { id: QUESTION_TYPES.LONG_TEXT, label: t('formBuilder.longText') },
        { id: QUESTION_TYPES.SINGLE_CHOICE, label: t('formBuilder.singleChoice') },
        { id: QUESTION_TYPES.MULTIPLE_CHOICE, label: t('formBuilder.multipleChoice') },
        { id: QUESTION_TYPES.DROPDOWN, label: t('formBuilder.dropdown') },
        { id: QUESTION_TYPES.SCALE, label: t('formBuilder.scale') },
        { id: QUESTION_TYPES.DATE, label: t('formBuilder.date') },
        { id: QUESTION_TYPES.TIME, label: t('formBuilder.time') },
        { id: QUESTION_TYPES.FILE_UPLOAD, label: t('formBuilder.fileUpload') },
        { id: QUESTION_TYPES.SECTION, label: t('formBuilder.section') },
        { id: QUESTION_TYPES.DESCRIPTION, label: t('formBuilder.description') },
        { id: QUESTION_TYPES.IMAGE_VIDEO, label: t('formBuilder.imageVideo') },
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