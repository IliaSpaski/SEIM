import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { IForm, IUserMin } from '../../types';
import { useI18n } from '../../i18n/i18nContext';
import utilStyles from '../../styles/Utils.module.css';
import styles from '../../styles/Dashboard.module.css';
import { useAuth } from '../../context/AuthContext';

interface FormCardProps {
    form: IForm;
    onDelete: (formId: string) => void;
    isCompanyView?: boolean;
    onAiAssist: (formId: string, projectId: string) => void;
}

const FormCard: FC<FormCardProps> = ({ form, onDelete, isCompanyView = false, onAiAssist }) => {
    const { t } = useI18n();
    const { authEntityType } = useAuth();

    const statusClass = form.status === 'draft' ? utilStyles.tagDraft : form.status === 'active' ? utilStyles.tagActive : utilStyles.tagCompleted;
    const statusText = form.status === 'draft' ? t('dashboard.formStatusDraft') : form.status === 'active' ? t('dashboard.formStatusActive') : t('dashboard.formStatusCompleted');

    const handleDeleteClick = () => {
        if (form._id && window.confirm(t('common.confirmDeleteForm', { formTitle: form.title }))) {
            onDelete(form._id);
        }
    };

    const lastActivityDate = form.lastResponseAt
        ? new Date(form.lastResponseAt).toLocaleDateString() + ' ' + new Date(form.lastResponseAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : t('common.na');

    const ownerName = typeof form.owner === 'object' ? (form.owner as IUserMin).name || (form.owner as IUserMin).email : t('common.na');

    return (
        <div className={`${utilStyles.card} ${styles.formCard}`}>
            <h3 className={utilStyles.cardTitle}>{form.title}</h3>
            <span className={`${utilStyles.tag} ${statusClass}`}>{statusText}</span>
            <p className={utilStyles.cardMeta}>
                {t('dashboard.responses')}: {form.responsesCount !== undefined ? form.responsesCount : 0} <br />
                {t('form.createdBy')}: {ownerName} <br />
                {t('dashboard.lastResponse')}: {lastActivityDate}
            </p>
            <div className={utilStyles.cardActions}>
                {form._id && (
                    <>
                        <Link to={`/forms/${form._id}/responses`} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`}>{t('dashboard.viewResponses')}</Link>
                        {((authEntityType === 'user' && !isCompanyView) || (authEntityType === 'company' && isCompanyView)) && (
                            <Link to={`/forms/edit/${form._id}`} className={`${utilStyles.button} ${utilStyles.buttonPrimary} ${utilStyles.buttonSm}`}>{t('dashboard.editForm')}</Link>
                        )}
                        {(authEntityType === 'user' && !isCompanyView) && (
                            <Link to={`/forms/${form._id}/publish`} className={`${utilStyles.button} ${utilStyles.buttonInfo} ${utilStyles.buttonSm}`}>{t('common.share')}</Link>
                        )}

                        {form.project && form._id && (authEntityType === 'user' || authEntityType === 'company') && (
                            <button
                                onClick={() => onAiAssist(form._id!, form.project)}
                                className={`${utilStyles.button} ${utilStyles.buttonTertiary} ${utilStyles.buttonSm}`}
                            >
                                {t('form.aiAssistButton')}
                            </button>
                        )}

                        {((authEntityType === 'user' && !isCompanyView) || (authEntityType === 'company' && isCompanyView)) && (
                            <button onClick={handleDeleteClick} className={`${utilStyles.button} ${utilStyles.buttonDanger} ${utilStyles.buttonSm}`}>{t('common.delete')}</button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default FormCard;