import React, { FC, ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { IForm } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/FormBuilder.module.css';
import utilStyles from '../../styles/Utils.module.css';

interface FormBuilderHeaderProps {
    title: string;
    shareSlug?: string;
    formId?: string;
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
    loading,
    isUser,
    onTitleChange,
    onSave,
    onOpenSettings
}) => {
    const { t } = useI18n();

    return (
        <div className={styles.formBuilderTopBar}>
            <input
                type="text"
                value={title}
                onChange={onTitleChange}
                className={styles.formBuilderTitleInput}
                placeholder={t('common.formTitle')}
            />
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