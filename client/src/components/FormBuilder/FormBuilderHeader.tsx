import React, { FC, ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { IForm } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/FormBuilder.module.css';
import utilStyles from '../../styles/Utils.module.css';
import { FORM_STATUS } from '../../constants';
interface FormBuilderHeaderProps {
    title: string;
    shareSlug?: string;
    formId?: string;
    status: string;
    loading: boolean;
    isUser: boolean;
    onTitleChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onSave: () => void;
    onOpenSettings: () => void;
}
const FormBuilderHeader: FC<FormBuilderHeaderProps> = ({
    title,
    shareSlug,
    formId,
    status,
    loading,
    isUser,
    onTitleChange,
    onSave,
    onOpenSettings
}) => {
    const { t } = useI18n();
    const getStatusClass = (s: string) => {
        if (s === FORM_STATUS.ACTIVE) return styles.statusActive;
        return styles.statusDraft; 
    };

    const getStatusLabel = (s: string) => {
        switch (s) {
            case FORM_STATUS.ACTIVE: return t('dashboard.formStatusActive');
            case FORM_STATUS.COMPLETED: return t('dashboard.formStatusCompleted');
            default: return t('dashboard.formStatusDraft');
        }
    };

    return (
        <div className={styles.formBuilderTopBar}>
            <div className={styles.titleContainer}>
                <input
                    type="text"
                    value={title}
                    onChange={onTitleChange}
                    className={styles.formBuilderTitleInput}
                    placeholder={t('common.formTitle')}
                />
                <span className={`${styles.statusBadge} ${getStatusClass(status)}`}>
                    {getStatusLabel(status)}
                </span>
            </div>

            <div className={styles.formBuilderTopBarActions}>
                {shareSlug && (
                    <>
                        <button
                            onClick={() => window.open(`/public-form/${shareSlug}`, '_blank')}
                            className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}
                        >
                            {t('common.preview')}
                        </button>
                        {isUser && formId && (
                            <Link
                                to={`/forms/${formId}/publish`}
                                className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}
                            >
                                {t('common.share')}
                            </Link>
                        )}
                    </>
                )}
                <button
                    onClick={onOpenSettings}
                    className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}
                >
                    {t('common.settings')}
                </button>
                <button
                    onClick={onSave}
                    className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}
                    disabled={loading}
                >
                    {loading ? t('common.saving') : t('common.save')}
                </button>
            </div>
        </div>
    );
};
export default FormBuilderHeader;
