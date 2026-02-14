import React, { useEffect, useState, useMemo } from 'react';
import API from '../api/api';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import utilStyles from '../styles/Utils.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import layoutStyles from '../styles/Layout.module.css';
import modalStyles from '../styles/Modals.module.css';
import { useI18n } from '../i18n/i18nContext';
import { useAuth } from '../context/AuthContext';

interface ISponsor {
    _id: string;
    name: string;
    url: string;
    adIndicator: string;
    isAdActive: boolean;
    showInFooter: boolean;
    smallBannerUrl?: string;
    largeBannerUrl?: string;
}

interface IAdminForm {
    _id: string;
    title: string;
    adIndicator: string;
    shareSlug: string;
    status: string;
    createdAt: string;
    owner: { email: string; name: string };
    project: { name: string };
    responsesCount: number;
}

interface IAdminCompany {
    _id: string;
    name: string;
    email: string;
    createdAt: string;
    employeesCount: number;
    projectsCount: number;
}

interface IAuthLog {
    _id: string;
    email: string;
    role: string;
    ip: string;
    status: 'success' | 'failed';
    details: string;
    timestamp: string;
}

interface IAdStat {
    sponsorName: string;
    formTitle: string;
    count: number;
}

const AdminPage = () => {
    const { t } = useI18n();
    const { fetchAuthEntity } = useAuth();
    const [adminKey, setAdminKey] = useState(localStorage.getItem('adminKey') || '');
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const [activeTab, setActiveTab] = useState<'forms' | 'sponsors' | 'companies' | 'authLogs' | 'adStats'>('forms');

    const [forms, setForms] = useState<IAdminForm[]>([]);
    const [sponsors, setSponsors] = useState<ISponsor[]>([]);
    const [companies, setCompanies] = useState<IAdminCompany[]>([]);
    const [authLogs, setAuthLogs] = useState<IAuthLog[]>([]);
    const [adStats, setAdStats] = useState<IAdStat[]>([]);

    const [searchQuery, setSearchQuery] = useState('');
    const [logFilterRole, setLogFilterRole] = useState<'all' | 'user' | 'company'>('all');
    const [logFilterStatus, setLogFilterStatus] = useState<'all' | 'success' | 'failed'>('all');
    const [logSortOrder, setLogSortOrder] = useState<'desc' | 'asc'>('desc');

    const [companiesPage, setCompaniesPage] = useState(1);
    const ITEMS_PER_PAGE = 20;

    const [impersonateModalOpen, setImpersonateModalOpen] = useState(false);
    const [impersonateCompanyId, setImpersonateCompanyId] = useState<string | null>(null);
    const [impersonationSecret, setImpersonationSecret] = useState('');

    const [newSponsor, setNewSponsor] = useState({ name: '', url: '', adIndicator: '', isAdActive: true, showInFooter: false });
    const [smallFile, setSmallFile] = useState<File | null>(null);
    const [largeFile, setLargeFile] = useState<File | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const checkAuth = async () => {
        try {
            await API.get('/admin/sponsors', { headers: { 'x-admin-key': adminKey } });
            setIsAuthenticated(true);
            localStorage.setItem('adminKey', adminKey);
            fetchData();
        } catch (e) {
            setError(t('auth.invalidCredentials'));
            setIsAuthenticated(false);
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const headers = { 'x-admin-key': adminKey };
            const [formsRes, sponsorsRes, companiesRes, logsRes, adStatsRes] = await Promise.all([
                API.get('/admin/all-forms', { headers }),
                API.get('/admin/sponsors', { headers }),
                API.get('/admin/companies', { headers }),
                API.get('/admin/auth-logs', { headers }),
                API.get('/admin/ad-stats', { headers })
            ]);
            setForms(formsRes.data);
            setSponsors(sponsorsRes.data);
            setCompanies(companiesRes.data);
            setAuthLogs(logsRes.data);
            setAdStats(adStatsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const filteredForms = useMemo(() => {
        return forms.filter(f =>
            f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.owner?.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.project?.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [forms, searchQuery]);

    const handleAdChange = async (formId: string, newIndicator: string) => {
        try {
            await API.put(`/admin/forms/${formId}/ad-indicator`, { adIndicator: newIndicator }, { headers: { 'x-admin-key': adminKey } });
            setSuccessMsg(t('admin.formUpdated'));
            setTimeout(() => setSuccessMsg(''), 3000);
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.msg || t('admin.error'));
        }
    };
    const filteredCompanies = useMemo(() => {
        return companies.filter(c =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.email.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [companies, searchQuery]);

    const paginatedCompanies = useMemo(() => {
        const startIndex = (companiesPage - 1) * ITEMS_PER_PAGE;
        return filteredCompanies.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredCompanies, companiesPage]);

    const totalCompanyPages = Math.ceil(filteredCompanies.length / ITEMS_PER_PAGE);

    const handleDeleteCompany = async (id: string) => {
        if (!window.confirm(t('admin.confirmDeleteCompany'))) return;
        try {
            await API.delete(`/admin/companies/${id}`, { headers: { 'x-admin-key': adminKey } });
            setSuccessMsg('Company Deleted');
            fetchData();
        } catch (err) {
            alert('Error deleting company');
        }
    };

    const handleImpersonateClick = (id: string) => {
        setImpersonateCompanyId(id);
        setImpersonateModalOpen(true);
        setImpersonationSecret('');
    };

    const submitImpersonation = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await API.post('/admin/companies/impersonate',
                { companyId: impersonateCompanyId, secret: impersonationSecret },
                { headers: { 'x-admin-key': adminKey } }
            );

            localStorage.setItem('token', res.data.token);
            localStorage.setItem('authEntityType', 'company');

            await fetchAuthEntity();
            setSuccessMsg(t('admin.impersonationSuccess'));
            setTimeout(() => {
                window.location.href = '/company-dashboard';
            }, 1000);

        } catch (err: any) {
            alert(err.response?.data?.msg || t('admin.error'));
        }
    };

    const filteredLogs = useMemo(() => {
        let logs = authLogs.filter(l =>
            l.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            l.ip.includes(searchQuery)
        );

        if (logFilterRole !== 'all') {
            logs = logs.filter(l => l.role === logFilterRole);
        }
        if (logFilterStatus !== 'all') {
            logs = logs.filter(l => l.status === logFilterStatus);
        }

        return logs.sort((a, b) => {
            const dateA = new Date(a.timestamp).getTime();
            const dateB = new Date(b.timestamp).getTime();
            return logSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });
    }, [authLogs, searchQuery, logFilterRole, logFilterStatus, logSortOrder]);


    const handleCreateSponsor = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', newSponsor.name);
        formData.append('url', newSponsor.url);
        formData.append('adIndicator', newSponsor.adIndicator);
        formData.append('isAdActive', String(newSponsor.isAdActive));
        formData.append('showInFooter', String(newSponsor.showInFooter));
        if (smallFile) formData.append('smallBanner', smallFile);
        if (largeFile) formData.append('largeBanner', largeFile);

        try {
            await API.post('/admin/sponsors', formData, { headers: { 'x-admin-key': adminKey, 'Content-Type': 'multipart/form-data' } });
            setSuccessMsg(t('admin.sponsorCreated'));
            setNewSponsor({ name: '', url: '', adIndicator: '', isAdActive: true, showInFooter: false });
            setSmallFile(null); setLargeFile(null);
            fetchData();
        } catch (err) { alert(t('admin.error')); }
    };
    const toggleSponsorStatus = async (id: string, field: 'isAdActive' | 'showInFooter', value: boolean) => {
        try { await API.put(`/admin/sponsors/${id}`, { [field]: value }, { headers: { 'x-admin-key': adminKey } }); fetchData(); } catch (err) { alert(t('admin.error')); }
    };
    const handleDeleteSponsor = async (id: string) => {
        if (!window.confirm('Delete?')) return;
        try { await API.delete(`/admin/sponsors/${id}`, { headers: { 'x-admin-key': adminKey } }); fetchData(); } catch (err) { alert('Error'); }
    };


    if (!isAuthenticated) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
                <div className={utilStyles.card} style={{ width: '400px', textAlign: 'center' }}>
                    <h3>{t('admin.loginTitle')}</h3>
                    <input type="password" className="input" placeholder={t('admin.enterKey')} value={adminKey} onChange={e => setAdminKey(e.target.value)} style={{ marginBottom: '10px' }} />
                    <button className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} onClick={checkAuth}>{t('admin.login')}</button>
                    {error && <p className={utilStyles.textDanger}>{error}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContentNoSidebar}>
                <div className={dashboardStyles.dashboardArea} style={{ maxWidth: '1200px', width: '100%' }}>
                    <h1 className={dashboardStyles.mainTitle}>{t('admin.title')}</h1>

                    {/* TABS */}
                    <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--color-border)', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {['forms', 'companies', 'authLogs', 'sponsors', 'adStats'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => { setActiveTab(tab as any); setSearchQuery(''); setCompaniesPage(1); }}
                                style={{
                                    padding: '10px 20px',
                                    border: 'none',
                                    background: activeTab === tab ? 'var(--color-primary)' : 'var(--color-bg-card)',
                                    color: activeTab === tab ? '#fff' : 'var(--color-text-main)',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    borderRadius: '8px 8px 0 0'
                                }}
                            >
                                {t(`admin.${tab}` as any) || tab}
                            </button>
                        ))}
                    </div>

                    {successMsg && <div className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{successMsg}</div>}

                    {/* SEARCH BAR (Common for tabs with search) */}
                    {['forms', 'companies', 'authLogs'].includes(activeTab) && (
                        <div style={{ marginBottom: '20px' }}>
                            <input
                                type="text"
                                className="input"
                                placeholder={t('admin.search')}
                                value={searchQuery}
                                onChange={e => { setSearchQuery(e.target.value); setCompaniesPage(1); }}
                            />
                        </div>
                    )}

                    {/* --- FORMS TAB --- */}
                    {activeTab === 'forms' && (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                    <tr>
                                        <th style={{ padding: '10px' }}>{t('admin.formTitle')}</th>
                                        <th style={{ padding: '10px' }}>{t('admin.projectName')}</th>
                                        <th style={{ padding: '10px' }}>{t('admin.owner')}</th>
                                        <th style={{ padding: '10px' }}>Responses</th>
                                        <th style={{ padding: '10px' }}>{t('admin.createdDate')}</th>
                                        <th style={{ padding: '10px' }}>{t('admin.currentAd')}</th>
                                        <th style={{ padding: '10px' }}>Link</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredForms.map(form => (
                                        <tr key={form._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '10px' }}>{form.title}</td>
                                            <td style={{ padding: '10px' }}>{form.project?.name || '-'}</td>
                                            <td style={{ padding: '10px' }}>{form.owner?.name} <br /> <small>{form.owner?.email}</small></td>
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{form.responsesCount || 0}</td>
                                            <td style={{ padding: '10px' }}>{new Date(form.createdAt).toLocaleDateString()}</td>
                                            <td style={{ padding: '10px' }}>
                                                <select className="input" value={form.adIndicator || ''} onChange={(e) => handleAdChange(form._id, e.target.value)} style={{ fontSize: '0.9em' }}>
                                                    <option value="">{t('admin.noAd')}</option>
                                                    {sponsors.filter(s => s.isAdActive).map(s => <option key={s._id} value={s.adIndicator}>{s.name} ({s.adIndicator})</option>)}
                                                </select>
                                            </td>
                                            <td style={{ padding: '10px' }}>
                                                <a href={`/public-form/${form.shareSlug}`} target="_blank" rel="noopener noreferrer" className={utilStyles.textSecondary}>
                                                    <i className="fas fa-external-link-alt"></i>
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* --- COMPANIES TAB (С ПАГИНАЦИЕЙ) --- */}
                    {activeTab === 'companies' && (
                        <div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                    <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                        <tr>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>{t('company.companyName')}</th>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>Email</th>
                                            <th style={{ padding: '10px', textAlign: 'center' }}>{t('company.employees')}</th>
                                            <th style={{ padding: '10px', textAlign: 'center' }}>{t('dashboard.myProjects')}</th>
                                            <th style={{ padding: '10px', textAlign: 'right' }}>{t('admin.registeredAt')}</th>
                                            <th style={{ padding: '10px', textAlign: 'center' }}>{t('admin.action')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedCompanies.map(comp => (
                                            <tr key={comp._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                <td style={{ padding: '10px' }}>{comp.name}</td>
                                                <td style={{ padding: '10px' }}>{comp.email}</td>
                                                <td style={{ padding: '10px', textAlign: 'center' }}>{comp.employeesCount || 0}</td>
                                                <td style={{ padding: '10px', textAlign: 'center' }}>{comp.projectsCount || 0}</td>
                                                <td style={{ padding: '10px', textAlign: 'right' }}>{new Date(comp.createdAt).toLocaleDateString()}</td>
                                                <td style={{ padding: '10px', textAlign: 'center', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                                                    <button onClick={() => handleImpersonateClick(comp._id)} className={`${utilStyles.button} ${utilStyles.buttonInfo} ${utilStyles.buttonSm}`} title={t('admin.impersonate')}>
                                                        <i className="fas fa-user-secret"></i>
                                                    </button>
                                                    <button onClick={() => handleDeleteCompany(comp._id)} className={`${utilStyles.button} ${utilStyles.buttonDanger} ${utilStyles.buttonSm}`} title={t('admin.deleteCompany')}>
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Контролы пагинации */}
                            {totalCompanyPages > 1 && (
                                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '20px' }}>
                                    <button
                                        className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}
                                        onClick={() => setCompaniesPage(p => Math.max(1, p - 1))}
                                        disabled={companiesPage === 1}
                                    >
                                        &lt; {t('common.back')}
                                    </button>
                                    <span style={{ color: 'var(--color-text-main)' }}>
                                        {companiesPage} / {totalCompanyPages}
                                    </span>
                                    <button
                                        className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}
                                        onClick={() => setCompaniesPage(p => Math.min(totalCompanyPages, p + 1))}
                                        disabled={companiesPage === totalCompanyPages}
                                    >
                                        {t('common.next')} &gt;
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* --- AUTH LOGS TAB --- */}
                    {activeTab === 'authLogs' && (
                        <div>
                            <div style={{ display: 'flex', gap: '15px', marginBottom: '15px', flexWrap: 'wrap' }}>
                                <select className="input" style={{ width: 'auto' }} value={logFilterRole} onChange={e => setLogFilterRole(e.target.value as any)}>
                                    <option value="all">{t('admin.filterAll')}</option>
                                    <option value="company">{t('admin.filterRoleCompany')}</option>
                                    <option value="user">{t('admin.filterRoleUser')}</option>
                                </select>
                                <select className="input" style={{ width: 'auto' }} value={logFilterStatus} onChange={e => setLogFilterStatus(e.target.value as any)}>
                                    <option value="all">{t('admin.filterAll')}</option>
                                    <option value="success">{t('admin.filterSuccess')}</option>
                                    <option value="failed">{t('admin.filterFailed')}</option>
                                </select>
                                <button className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} onClick={() => setLogSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
                                    Sort Time {logSortOrder === 'asc' ? '▲' : '▼'}
                                </button>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                    <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                        <tr>
                                            <th style={{ padding: '10px' }}>{t('admin.time')}</th>
                                            <th style={{ padding: '10px' }}>Email</th>
                                            <th style={{ padding: '10px' }}>{t('admin.role')}</th>
                                            <th style={{ padding: '10px' }}>{t('admin.ip')}</th>
                                            <th style={{ padding: '10px' }}>{t('admin.status')}</th>
                                            <th style={{ padding: '10px' }}>{t('admin.details')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredLogs.map(log => (
                                            <tr key={log._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                <td style={{ padding: '10px', fontSize: '0.9em' }}>{new Date(log.timestamp).toLocaleString()}</td>
                                                <td style={{ padding: '10px' }}>{log.email}</td>
                                                <td style={{ padding: '10px' }}>{log.role}</td>
                                                <td style={{ padding: '10px' }}>{log.ip}</td>
                                                <td style={{ padding: '10px' }}>
                                                    <span className={utilStyles.tag} style={{ backgroundColor: log.status === 'success' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                                                        {log.status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px', fontSize: '0.9em' }}>{log.details}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredLogs.length === 0 && <p className={utilStyles.emptyState}>{t('admin.noData')}</p>}
                            </div>
                        </div>
                    )}

                    {/* --- AD STATS TAB --- */}
                    {activeTab === 'adStats' && (
                        <div style={{ overflowX: 'auto' }}>
                            <h3>Ad Performance</h3>
                            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                    <tr>
                                        <th style={{ padding: '10px' }}>Sponsor</th>
                                        <th style={{ padding: '10px' }}>Source Form</th>
                                        <th style={{ padding: '10px' }}>Clicks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {adStats.map((stat, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '10px' }}>{stat.sponsorName || 'Unknown'}</td>
                                            <td style={{ padding: '10px' }}>{stat.formTitle || 'Unknown'}</td>
                                            <td style={{ padding: '10px', fontWeight: 'bold', color: 'var(--color-primary)' }}>{stat.count}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {adStats.length === 0 && <p className={utilStyles.emptyState}>No clicks recorded yet.</p>}
                        </div>
                    )}

                    {/* --- SPONSORS TAB --- */}
                    {activeTab === 'sponsors' && (
                        <div>
                            <h3>{t('admin.createSponsor')}</h3>
                            <form onSubmit={handleCreateSponsor} className={utilStyles.card} style={{ marginBottom: '30px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <input className="input" placeholder={t('admin.name')} value={newSponsor.name} onChange={e => setNewSponsor({ ...newSponsor, name: e.target.value })} required />
                                    <input className="input" placeholder={t('admin.url')} value={newSponsor.url} onChange={e => setNewSponsor({ ...newSponsor, url: e.target.value })} required />
                                    <input className="input" placeholder={t('admin.indicator')} value={newSponsor.adIndicator} onChange={e => setNewSponsor({ ...newSponsor, adIndicator: e.target.value })} required />
                                    <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                        <label><input type="checkbox" checked={newSponsor.isAdActive} onChange={e => setNewSponsor({ ...newSponsor, isAdActive: e.target.checked })} /> {t('admin.activeAd')}</label>
                                        <label><input type="checkbox" checked={newSponsor.showInFooter} onChange={e => setNewSponsor({ ...newSponsor, showInFooter: e.target.checked })} /> {t('admin.footerLink')}</label>
                                    </div>
                                    <div><label>{t('admin.smallBanner')}</label><input type="file" className="input" onChange={e => setSmallFile(e.target.files ? e.target.files[0] : null)} /></div>
                                    <div><label>{t('admin.largeBanner')}</label><input type="file" className="input" onChange={e => setLargeFile(e.target.files ? e.target.files[0] : null)} /></div>
                                </div>
                                <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ marginTop: '15px' }}>{t('admin.create')}</button>
                            </form>
                            <h3>{t('admin.existingSponsors')}</h3>
                            <div className={utilStyles.grid} style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                                {sponsors.map(sponsor => (
                                    <div key={sponsor._id} className={utilStyles.card}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <h4>{sponsor.name}</h4>
                                            <button onClick={() => handleDeleteSponsor(sponsor._id)} style={{ border: 'none', background: 'none', color: 'red', cursor: 'pointer' }}><i className="fas fa-trash"></i></button>
                                        </div>
                                        <p style={{ fontSize: '0.9em', color: '#666' }}>{sponsor.adIndicator}</p>
                                        <div style={{ margin: '10px 0' }}>
                                            <label style={{ display: 'block' }}><input type="checkbox" checked={sponsor.isAdActive} onChange={e => toggleSponsorStatus(sponsor._id, 'isAdActive', e.target.checked)} /> {t('admin.activeAd')}</label>
                                            <label style={{ display: 'block' }}><input type="checkbox" checked={sponsor.showInFooter} onChange={e => toggleSponsorStatus(sponsor._id, 'showInFooter', e.target.checked)} /> {t('admin.footerLink')}</label>
                                        </div>
                                        {sponsor.smallBannerUrl && <img src={sponsor.smallBannerUrl} alt="small" style={{ height: '50px', marginRight: '10px' }} />}
                                        {sponsor.largeBannerUrl && <img src={sponsor.largeBannerUrl} alt="large" style={{ height: '50px' }} />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* MODAL FOR IMPERSONATION */}
                    {impersonateModalOpen && (
                        <div className={modalStyles.modalOverlay}>
                            <div className={modalStyles.modal}>
                                <h3 className={modalStyles.modalTitle}>{t('admin.impersonate')}</h3>
                                <p className={modalStyles.modalDescription}>{t('admin.enterImpersonationKey')}</p>
                                <form onSubmit={submitImpersonation}>
                                    <input
                                        type="password"
                                        className="input"
                                        value={impersonationSecret}
                                        onChange={e => setImpersonationSecret(e.target.value)}
                                        autoFocus
                                    />
                                    <div className={modalStyles.modalActions}>
                                        <button type="button" onClick={() => setImpersonateModalOpen(false)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>{t('common.cancel')}</button>
                                        <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>{t('admin.login')}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AdminPage;