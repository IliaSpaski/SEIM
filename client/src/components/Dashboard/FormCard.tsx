import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { IForm } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import utilStyles from '../../styles/Utils.module.css';
import styles from '../../styles/Dashboard.module.css';

interface FormCardProps {
    form: IForm;
    onDelete: (formId: string) => void;
}

const FormCard: FC<FormCardProps> = ({ form, onDelete }) => {
    const { t } = useI18n();

    const statusClass = form.status === 'draft' ? utilStyles.tagDraft : form.status === 'active' ? utilStyles.tagActive : utilStyles.tagCompleted;
    const statusText = form.status === 'draft' ? t('dashboard.formStatusDraft') : form.status === 'active' ? t('dashboard.formStatusActive') : t('dashboard.formStatusCompleted');

    const handleDeleteClick = () => {
        if (form._id && window.confirm(t('common.confirmDeleteForm', { formTitle: form.title }))) {
            onDelete(form._id);
        }
    };

    return (
        <div className={`${utilStyles.card} ${styles.formCard}`}>
            <h3 className={utilStyles.cardTitle}>{form.title}</h3>
            <span className={`${utilStyles.tag} ${statusClass}`}>{statusText}</span>
            <p className={utilStyles.cardMeta}>
                {t('dashboard.responses')}: {form.responsesCount !== undefined ? form.responsesCount : 0} <br />
                {t('dashboard.lastResponse')}: {form.updatedAt ? new Date(form.updatedAt).toLocaleDateString() : t('common.na')}
            </p>
            <div className={utilStyles.cardActions}>
                {form._id && (
                    <>
                        <Link to={`/forms/${form._id}/responses`} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`}>{t('dashboard.viewResponses')}</Link>
                        <Link to={`/forms/edit/${form._id}`} className={`${utilStyles.button} ${utilStyles.buttonPrimary} ${utilStyles.buttonSm}`}>{t('dashboard.editForm')}</Link>
                        <Link to={`/forms/${form._id}/publish`} className={`${utilStyles.button} ${utilStyles.buttonInfo} ${utilStyles.buttonSm}`}>{t('common.share')}</Link>
                        <button onClick={handleDeleteClick} className={`${utilStyles.button} ${utilStyles.buttonDanger} ${utilStyles.buttonSm}`}>{t('common.delete')}</button>
                    </>
                )}
            </div>
        </div>
    );
};

export default FormCard;
