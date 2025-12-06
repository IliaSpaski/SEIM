import React, { FC, useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import { formService } from '../services/formService';
import { IForm, IResponse } from '../types';
import { useI18n } from '../i18n/i18nContext';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import formResponsesListStyles from '../styles/FormResponsesList.module.css';
import { useAuth } from '../context/AuthContext';

const FormResponsesList: FC = () => {
    const { formId } = useParams<{ formId: string }>();
    const navigate = useNavigate();
    const { t } = useI18n();
    const { authEntityType } = useAuth();

    const [form, setForm] = useState<IForm | null>(null);
    const [responses, setResponses] = useState<IResponse[]>([]);
    
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const LIMIT = 10;

    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [successMessage, setSuccessMessage] = useState<string>(''); 

    const fetchData = useCallback(async () => {
        if (!formId) {
            const redirectPath = authEntityType === 'user' ? '/dashboard' : '/company-dashboard';
            navigate(redirectPath);
            return;
        }
        try {
            setLoading(true);
            if (!form) {
                const formData = await formService.getById(formId);
                setForm(formData);
            }
            const responseData = await formService.getResponses(formId, page, LIMIT);
            setResponses(responseData.data);
            setTotalPages(responseData.pagination.pages);
            setTotalItems(responseData.pagination.total);

            setLoading(false);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.errorLoadingData'));
            setLoading(false);
        }
    }, [formId, page, navigate, t, authEntityType, form]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleExportCsv = async () => {
        if (!formId) return;
        try {
            const res = await formService.exportCsv(formId);
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${form?.title.replace(/[^a-z0-9]/gi, '_')}_responses.csv`); 
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            setSuccessMessage(t('responses.csvExportSuccess'));
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err: any) {
            console.error('CSV export error:', err);
            setError(err.response?.data?.msg || t('responses.csvExportError'));
        }
    };

    if (loading && !form) return <p className={utilStyles.loadingMessage}>{t('common.loading')}</p>;
    if (error && !form) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>;
    if (!form) return <p className={utilStyles.emptyState}>{t('publicForm.formNotFound')}</p>;

    const backToProjectFormsLink = `/projects/${form.project}/forms`;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('responses.responsesForForm')} <span className={utilStyles.textSecondary}>({form.title})</span></h1>
                    <div className={formResponsesListStyles.actionsBar}> 
                        <Link to={backToProjectFormsLink} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`}>
                            {t('responses.backToProjectForms')}
                        </Link>
                        {totalItems > 0 && (
                            <button onClick={handleExportCsv} className={`${utilStyles.button} ${utilStyles.buttonInfo} ${utilStyles.buttonSm}`}>
                                <i className="fas fa-file-csv"></i> {t('responses.exportCsv')} 
                            </button>
                        )}
                    </div>

                    {successMessage && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{successMessage}</p>}
                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={dashboardStyles.sectionTitle}>{t('responses.allResponses')} ({totalItems})</h2>
                        
                        {responses.length === 0 ? (
                            <p className={utilStyles.emptyState}>{t('responses.noResponsesYet')}</p>
                        ) : (
                            <>
                                <div className={utilStyles.grid}>
                                    {responses.map(response => (
                                        <div key={response._id} className={formResponsesListStyles.responseCard}>
                                            <p className={formResponsesListStyles.responseMeta}>
                                                {t('responses.submittedAt')}: {new Date(response.submittedAt || '').toLocaleString()}
                                            </p>
                                            <p className={formResponsesListStyles.responseMeta}>
                                                IP: {response.ipAddress || t('responses.ipNotCollected')}
                                            </p>
                                            <Link to={`/forms/${formId}/responses/${response._id}`} className={`${utilStyles.button} ${utilStyles.buttonPrimary} ${utilStyles.buttonSm}`}>
                                                {t('responses.viewDetails')}
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                                {totalPages > 1 && (
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px', alignItems: 'center' }}>
                                        <button 
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                            className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`}
                                        >
                                            &lt; {t('common.back')}
                                        </button>
                                        <span style={{color: 'var(--color-text-main)'}}>
                                            {page} / {totalPages}
                                        </span>
                                        <button 
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            disabled={page === totalPages}
                                            className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`}
                                        >
                                            {t('common.next')} &gt;
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default FormResponsesList;