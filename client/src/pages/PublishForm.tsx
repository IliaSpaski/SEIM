import React, { FC, useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import API from '../api/api';
import { IForm } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import publishFormStyles from '../styles/PublishForm.module.css';

const PublishForm: FC = () => {
    const { id } = useParams<{ id: string }>();
    const [form, setForm] = useState<IForm | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState(''); 
    const { t } = useI18n();

    useEffect(() => {
        const fetchForm = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const res = await API.get<IForm>(`/forms/${id}`);
                setForm(res.data);
                setLoading(false);
            } catch (err: any) {
                setError(err.response?.data?.msg || t('common.errorLoadingForm'));
                setLoading(false);
            }
        };
        fetchForm();
    }, [id, t]);

    const formLink = form ? `${window.location.origin}/public-form/${form.shareSlug}` : '';
    const embedCode = form ? `<iframe src="${formLink}" width="100%" height="600px" frameborder="0" allowfullscreen></iframe>` : '';

    const handleCopy = async (text: string, messageKey: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setSuccessMessage(t(messageKey));
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
            setError(t('common.copyFailed'));
        }
    };

    if (loading) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;
    if (error && !form) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (!form) return <p className={utilStyles.emptyState}>{t('publicForm.formNotFound')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('publishForm.publishAndDistribute')}</h1>
                    <Link to={`/forms/edit/${form._id}`} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`} style={{ marginBottom: '20px' }}>
                        {t('common.backToBuilder')}
                    </Link>

                    {successMessage && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{successMessage}</p>}
                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('publishForm.formLink')}</h2>
                        <div className={publishFormStyles.shareItem}>
                            <input type="text" value={formLink} readOnly className="input" />
                            <button onClick={() => handleCopy(formLink, 'publishForm.linkCopied')} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>{t('publishForm.copyLink')}</button>
                        </div>
                    </section>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('publishForm.embedCode')}</h2>
                        <div className={publishFormStyles.shareItem}>
                            <textarea value={embedCode} readOnly className="textarea" rows={4}></textarea>
                            <button onClick={() => handleCopy(embedCode, 'publishForm.embedCopied')} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>{t('publishForm.copyEmbedCode')}</button>
                        </div>
                    </section>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('publishForm.shareByEmail')}</h2>
                        <a href={`mailto:?subject=${encodeURIComponent(t('publishForm.checkOutMyForm', { formTitle: form.title }))}&body=${encodeURIComponent(t('publishForm.fillOutForm', { formLink }))}`}
                           className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>
                            {t('publishForm.sendEmail')}
                        </a>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default PublishForm;
