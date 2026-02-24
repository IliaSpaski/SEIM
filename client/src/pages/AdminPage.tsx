import React, { useEffect, useState, useMemo } from 'react';
import API from '../api/api';
import Header from '../components/Layout/Header';
import utilStyles from '../styles/Utils.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import layoutStyles from '../styles/Layout.module.css';
import modalStyles from '../styles/Modals.module.css';
import { useI18n } from '../i18n/i18nContext';
import { useAuth } from '../context/AuthContext';
import jsPDF from 'jspdf';
import { fontBase64 } from '../fonts/Roboto-Regular';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement,
    Title, Tooltip, Legend, PointElement, LineElement
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement);


interface ISponsor {
    _id: string;
    name: string;
    url: string;
    adIndicator: string;
    isAdActive: boolean;
    showInFooter: boolean;
    smallBannerUrl?: string;
    largeBannerUrl?: string;
    smallBannerDarkUrl?: string;
    largeBannerDarkUrl?: string;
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
    systemQuestionEnabled?: boolean;
    systemQuestionText?: string;
}

interface IAdminCompany {
    _id: string;
    name: string;
    email: string;
    type?: 'corporate' | 'individual';
    createdAt: string;
    employeesCount: number;
    projectsCount: number;
}

interface ISystemAnswer {
    companyName: string;
    formTitle: string;
    questionText: string;
    answer: string;
    submittedAt: string;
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

interface ICompanyAnalytics {
    _id: string;
    companyName: string;
    companyCreatedAt: string;
    formsData: {
        _id: string;
        title: string;
        createdAt: string;
        adIndicator: string;
        sponsorName: string;
        clicksCount: number;
        responsesCount: number;
    }[];
}

const AdminPage = () => {
    const { t } = useI18n();
    const { fetchAuthEntity } = useAuth();
    const [adminKey, setAdminKey] = useState(localStorage.getItem('adminKey') || '');
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const [activeTab, setActiveTab] = useState<'forms' | 'sponsors' | 'companies' | 'authLogs' | 'treeAnalytics' | 'cleanup' | 'systemAnswers' | 'siteStats'>('forms');
    const [siteStats, setSiteStats] = useState<any[]>([]);

    const [forms, setForms] = useState<IAdminForm[]>([]);
    const [sponsors, setSponsors] = useState<ISponsor[]>([]);
    const [companies, setCompanies] = useState<IAdminCompany[]>([]);
    const [authLogs, setAuthLogs] = useState<IAuthLog[]>([]);
    const [treeAnalytics, setTreeAnalytics] = useState<ICompanyAnalytics[]>([]);

    const [searchQuery, setSearchQuery] = useState('');
    const [logFilterRole, setLogFilterRole] = useState<'all' | 'user' | 'company'>('all');
    const [logFilterStatus, setLogFilterStatus] = useState<'all' | 'success' | 'failed'>('all');
    const [logSortOrder, setLogSortOrder] = useState<'desc' | 'asc'>('desc');

    const [analyticsStart, setAnalyticsStart] = useState('');
    const [analyticsEnd, setAnalyticsEnd] = useState('');
    const [sortField, setSortField] = useState<'company' | 'responses' | 'clicks'>('company');

    const [cleanupStart, setCleanupStart] = useState('');
    const [cleanupEnd, setCleanupEnd] = useState('');
    const [cleanupFormId, setCleanupFormId] = useState('');

    const [smallDarkFile, setSmallDarkFile] = useState<File | null>(null);
    const [largeDarkFile, setLargeDarkFile] = useState<File | null>(null);
    const [sysAnswers, setSysAnswers] = useState<ISystemAnswer[]>([]);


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

    const [sysQModalOpen, setSysQModalOpen] = useState(false);
    const [editingFormId, setEditingFormId] = useState('');
    const [sysQText, setSysQText] = useState('');
    const [sysQEnabled, setSysQEnabled] = useState(false);
    const [currentAdIndicator, setCurrentAdIndicator] = useState('');

    const [globalStats, setGlobalStats] = useState({
        users: 0,
        companies: 0,
        forms: 0,
        responses: 0
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const headers = { 'x-admin-key': adminKey };
            const [formsRes, sponsorsRes, companiesRes, logsRes, statsRes, siteStatsRes] = await Promise.all([
                API.get('/admin/all-forms', { headers }),
                API.get('/admin/sponsors', { headers }),
                API.get('/admin/companies', { headers }),
                API.get('/admin/auth-logs', { headers }),
                API.get('/admin/stats', { headers }),
                API.get('/tracking/site-stats', { headers })
            ]);
            setForms(formsRes.data);
            setSponsors(sponsorsRes.data);
            setCompanies(companiesRes.data);
            setAuthLogs(logsRes.data);
            setGlobalStats(statsRes.data);
            setSiteStats(siteStatsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };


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

    useEffect(() => {
        if (adminKey) {
            checkAuth();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchTreeAnalytics = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (analyticsStart) params.startDate = analyticsStart;
            if (analyticsEnd) params.endDate = analyticsEnd;
            const res = await API.get('/admin/advanced-analytics', { headers: { 'x-admin-key': adminKey }, params });
            setTreeAnalytics(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const fetchSystemAnswers = async () => {
        setLoading(true);
        try {
            const res = await API.get('/admin/system-answers', { headers: { 'x-admin-key': adminKey } });
            setSysAnswers(res.data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const downloadSysCsv = async () => {
        try {
            const response = await API.get('/admin/system-answers/csv', {
                headers: { 'x-admin-key': adminKey },
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `system_answers_${new Date().toISOString().slice(0, 10)}.csv`);
            document.body.appendChild(link);
            link.click();
        } catch (e) { alert('Error downloading CSV'); }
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

    const sortedAnalytics = useMemo(() => {
        let data = [...treeAnalytics];
        if (sortField === 'company') {
            data.sort((a, b) => a.companyName.localeCompare(b.companyName));
        } else if (sortField === 'responses') {
            data.sort((a, b) => {
                const totalA = (a.formsData || []).reduce((acc, f) => acc + f.responsesCount, 0);
                const totalB = (b.formsData || []).reduce((acc, f) => acc + f.responsesCount, 0);
                return totalB - totalA;
            });
        } else if (sortField === 'clicks') {
            data.sort((a, b) => {
                const totalA = (a.formsData || []).reduce((acc, f) => acc + f.clicksCount, 0);
                const totalB = (b.formsData || []).reduce((acc, f) => acc + f.clicksCount, 0);
                return totalB - totalA;
            });
        }
        return data;
    }, [treeAnalytics, sortField]);

    const handleDownloadReport = () => {
        const doc = new jsPDF();

        try {
            doc.addFileToVFS("Roboto-Regular.ttf", fontBase64);
            doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
            doc.setFont("Roboto");
        } catch (e) {
            console.warn("Custom font not loaded, using default");
        }

        const PAGE_HEIGHT = doc.internal.pageSize.height;
        const MARGIN = 15;
        let y = MARGIN;

        const checkAndAddNewPage = (currentY: number) => {
            if (currentY > PAGE_HEIGHT - 30) {
                doc.addPage();
                return MARGIN;
            }
            return currentY;
        };

        doc.setFontSize(18);
        doc.text("Deep Analytics Report", MARGIN, y);
        y += 10;
        doc.setFontSize(11);
        doc.text(`Generated: ${new Date().toLocaleString()}`, MARGIN, y);
        y += 6;
        if (analyticsStart || analyticsEnd) {
            doc.text(`Period: ${analyticsStart || 'Start'} to ${analyticsEnd || 'Now'}`, MARGIN, y);
        }
        y += 15;

        sortedAnalytics.forEach(comp => {
            y = checkAndAddNewPage(y);

            doc.setFillColor(230, 230, 250);
            doc.rect(MARGIN, y - 5, 180, 10, 'F');
            doc.setFontSize(14);
            doc.setTextColor(50, 50, 150);
            doc.text(`🏢 ${comp.companyName}`, MARGIN + 2, y);
            doc.setFontSize(9);
            doc.setTextColor(150);
            doc.text(`Created: ${new Date(comp.companyCreatedAt).toLocaleDateString()}`, 195, y, { align: "right" });
            y += 12;

            if (!comp.formsData || comp.formsData.length === 0) {
                y = checkAndAddNewPage(y);
                doc.setFontSize(10);
                doc.setTextColor(150);
                doc.text("No forms data for this period.", MARGIN + 5, y);
                y += 10;
            } else {
                comp.formsData.forEach(form => {
                    y = checkAndAddNewPage(y);

                    doc.setFontSize(11);
                    doc.setTextColor(40, 40, 40);
                    doc.text(`📄 ${form.title}`, MARGIN + 5, y);
                    doc.setFontSize(9);
                    doc.setTextColor(120);
                    doc.text(`Created: ${new Date(form.createdAt).toLocaleDateString()}`, 195, y, { align: "right" });
                    y += 6;

                    doc.text(`Ad: ${form.sponsorName || form.adIndicator || 'None'}`, MARGIN + 10, y);
                    y += 5;
                    doc.text(`Responses: ${form.responsesCount}`, MARGIN + 10, y);
                    doc.text(`Ad Clicks: ${form.clicksCount}`, MARGIN + 60, y);
                    const ratio = form.responsesCount > 0 ? ((form.clicksCount / form.responsesCount) * 100).toFixed(1) + "%" : "N/A";
                    doc.text(`CTR (Clicks/Resp): ${ratio}`, MARGIN + 110, y);
                    y += 8;

                    doc.setDrawColor(220);
                    doc.line(MARGIN, y, 195, y);
                    y += 5;
                });
            }
            y += 5;
        });

        y = checkAndAddNewPage(y);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("Эти данные достоверны и были собраны в автоматическом режиме, защищены и не подвергались ручному изменению. Система BelForms.", MARGIN, y);

        const totalPages = (doc.internal as any).getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            doc.saveGraphicsState();
            doc.setGState(new (doc as any).GState({ opacity: 0.1 }));
            doc.setFontSize(50);
            doc.setTextColor(150);
            doc.text("BELFORMS CONFIDENTIAL", 40, 220, { align: "left", angle: 45 });
            doc.restoreGraphicsState();
            doc.setFontSize(10);
            doc.text(`Page ${i} of ${totalPages}`, 195, PAGE_HEIGHT - 10, { align: "right" });
        }

        doc.save(`Analytics_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
    };


    const handleMassCompanyDelete = async () => {
        if (!cleanupStart) return alert('Start date required');
        if (!window.confirm(`DELETE companies registered from ${cleanupStart} to ${cleanupEnd || 'Now'}?`)) return;

        setLoading(true);
        try {
            const res = await API.delete('/admin/companies/mass-delete', {
                headers: { 'x-admin-key': adminKey },
                data: { startDate: cleanupStart, endDate: cleanupEnd }
            });
            setSuccessMsg(res.data.msg);
        } catch (err) { alert('Error'); }
        finally { setLoading(false); }
    };

    const handleFormResponsesDelete = async () => {
        if (!cleanupFormId) return alert('Form ID required');
        if (!window.confirm(`DELETE responses for form ${cleanupFormId}?`)) return;

        setLoading(true);
        try {
            const res = await API.delete(`/admin/forms/${cleanupFormId}/responses-cleanup`, {
                headers: { 'x-admin-key': adminKey },
                data: { startDate: cleanupStart, endDate: cleanupEnd }
            });
            setSuccessMsg(res.data.msg);
        } catch (err) { alert('Error'); }
        finally { setLoading(false); }
    };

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
        if (smallDarkFile) formData.append('smallBannerDark', smallDarkFile);
        if (largeDarkFile) formData.append('largeBannerDark', largeDarkFile);

        try {
            await API.post('/admin/sponsors', formData, { headers: { 'x-admin-key': adminKey, 'Content-Type': 'multipart/form-data' } });
            setSuccessMsg(t('admin.sponsorCreated'));
            setNewSponsor({ name: '', url: '', adIndicator: '', isAdActive: true, showInFooter: false });
            setSmallFile(null); setLargeFile(null); setSmallDarkFile(null); setLargeDarkFile(null);
            fetchData();
        } catch (err) { alert(t('admin.error')); }
    };

    const openFormSettings = (form: IAdminForm) => {
        setEditingFormId(form._id);
        setSysQEnabled(form.systemQuestionEnabled || false);
        setSysQText(form.systemQuestionText || '');
        setCurrentAdIndicator(form.adIndicator || '');
        setSysQModalOpen(true);
    };

    const saveFormSettings = async () => {
        try {
            await API.put(`/admin/forms/${editingFormId}/admin-settings`, {
                adIndicator: currentAdIndicator,
                systemQuestionEnabled: sysQEnabled,
                systemQuestionText: sysQText
            }, { headers: { 'x-admin-key': adminKey } });

            setSuccessMsg('Form settings updated');
            setSysQModalOpen(false);
            fetchData();
        } catch (err) {
            alert('Error updating form');
        }
    };


    const toggleSponsorStatus = async (id: string, field: 'isAdActive' | 'showInFooter', value: boolean) => {
        try { await API.put(`/admin/sponsors/${id}`, { [field]: value }, { headers: { 'x-admin-key': adminKey } }); fetchData(); } catch (err) { alert(t('admin.error')); }
    };

    const handleDeleteSponsor = async (id: string) => {
        if (!window.confirm('Delete?')) return;
        try { await API.delete(`/admin/sponsors/${id}`, { headers: { 'x-admin-key': adminKey } }); fetchData(); } catch (err) { alert('Error'); }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    const calculateRatio = (clicks: number, responses: number) => {
        if (responses === 0) return clicks > 0 ? '∞ (No responses)' : '0%';
        const ratio = (clicks / responses * 100).toFixed(1);
        return `${ratio}% (${clicks} / ${responses})`;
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
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                        <div className={utilStyles.card} style={{ flex: 1, textAlign: 'center', backgroundColor: '#000000' }}>
                            <h3 style={{ margin: 0, color: '#2b6cb0' }}>Total Users (Accounts)</h3>
                            <p style={{ fontSize: '2em', fontWeight: 'bold', margin: '10px 0 0' }}>{globalStats.users}</p>
                            <small style={{ color: '#666' }}>Companies: {globalStats.companies}</small>
                        </div>
                        <div className={utilStyles.card} style={{ flex: 1, textAlign: 'center', backgroundColor: '#000000' }}>
                            <h3 style={{ margin: 0, color: '#2f855a' }}>Total Responses</h3>
                            <p style={{ fontSize: '2em', fontWeight: 'bold', margin: '10px 0 0' }}>{globalStats.responses}</p>
                            <small style={{ color: '#666' }}>Forms: {globalStats.forms}</small>
                        </div>
                    </div>
                    {/* TABS */}
                    <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>

                        {['forms', 'companies', 'authLogs', 'sponsors', 'treeAnalytics', 'cleanup', 'systemAnswers', 'siteStats'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => { setActiveTab(tab as any); setSearchQuery(''); setCompaniesPage(1); if (tab === 'treeAnalytics') fetchTreeAnalytics(); }}
                                style={{
                                    padding: '10px 20px',
                                    border: 'none',
                                    background: activeTab === tab ? 'var(--color-primary)' : 'var(--color-bg-card)',
                                    color: activeTab === tab ? '#fff' : (tab === 'cleanup' ? 'red' : 'var(--color-text-main)'),
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    borderRadius: '8px'
                                }}
                            >
                                {t(`admin.${tab}` as any) || tab}
                            </button>

                        ))}
                    </div>

                    {successMsg && <div className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{successMsg}</div>}

                    {/* SEARCH BAR */}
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
                                        <th style={{ padding: '10px' }}>Настройка</th>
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
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <span style={{ fontSize: '0.9em' }}>{form.adIndicator || 'None'}</span>
                                                    <button onClick={() => openFormSettings(form)} className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`}>
                                                        <i className="fas fa-cog"></i> Edit
                                                    </button>
                                                    {form.systemQuestionEnabled && <span title="System Q Active" style={{ color: 'green' }}>●</span>}
                                                </div>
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

                    {activeTab === 'systemAnswers' && (
                        <div>
                            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3>System Question Responses</h3>
                                <div>
                                    <button onClick={fetchSystemAnswers} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ marginRight: '10px' }}>Refresh</button>
                                    <button onClick={downloadSysCsv} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}><i className="fas fa-file-csv"></i> Download CSV</button>
                                </div>
                            </div>

                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                    <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                        <tr>
                                            <th style={{ padding: '10px' }}>Date</th>
                                            <th style={{ padding: '10px' }}>Company</th>
                                            <th style={{ padding: '10px' }}>Form</th>
                                            <th style={{ padding: '10px' }}>Question Text</th>
                                            <th style={{ padding: '10px' }}>User Answer</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sysAnswers.map((ans, idx) => (
                                            <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                <td style={{ padding: '10px', fontSize: '0.9em' }}>{new Date(ans.submittedAt).toLocaleString()}</td>
                                                <td style={{ padding: '10px', fontWeight: 'bold' }}>{ans.companyName}</td>
                                                <td style={{ padding: '10px' }}>{ans.formTitle}</td>
                                                <td style={{ padding: '10px', fontSize: '0.9em', color: '#666' }}>{ans.questionText}</td>
                                                <td style={{ padding: '10px', color: 'var(--color-primary)' }}>{ans.answer}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {sysAnswers.length === 0 && <p className={utilStyles.emptyState}>No system answers found.</p>}
                            </div>
                        </div>
                    )}

                    {/* --- COMPANIES TAB --- */}
                    {activeTab === 'companies' && (
                        <div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                    <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                        <tr>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>{t('company.companyName')}</th>
                                            <th style={{ padding: '10px', textAlign: 'center' }}>Type</th>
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

                                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                                    {comp.type === 'individual' ? (
                                                        <span className={utilStyles.tag} style={{ backgroundColor: '#ecc94b', color: '#744210' }}>
                                                            <i className="fas fa-user" style={{ marginRight: 5 }}></i> Individual
                                                        </span>
                                                    ) : (
                                                        <span className={utilStyles.tag} style={{ backgroundColor: '#4299e1', color: 'white' }}>
                                                            <i className="fas fa-building" style={{ marginRight: 5 }}></i> Corporate
                                                        </span>
                                                    )}
                                                </td>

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

                    {activeTab === 'treeAnalytics' && (
                        <div>
                            <div className={utilStyles.card} style={{ marginBottom: '20px' }}>
                                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                                    <input type="date" className="input" style={{ width: 'auto' }} value={analyticsStart} onChange={e => setAnalyticsStart(e.target.value)} />
                                    <span>to</span>
                                    <input type="date" className="input" style={{ width: 'auto' }} value={analyticsEnd} onChange={e => setAnalyticsEnd(e.target.value)} />
                                    <select className="input" style={{ width: 'auto' }} value={sortField} onChange={e => setSortField(e.target.value as any)}>
                                        <option value="company">Sort by Name</option>
                                        <option value="responses">Sort by Responses</option>
                                        <option value="clicks">Sort by Clicks</option>
                                    </select>
                                    <button onClick={fetchTreeAnalytics} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>Apply Filter</button>
                                    <button onClick={handleDownloadReport} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}><i className="fas fa-file-pdf"></i> Export PDF</button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                                {sortedAnalytics.map(comp => {
                                    const chartLabels = comp.formsData.map(f => f.title.length > 15 ? f.title.substring(0, 15) + '...' : f.title);
                                    const chartResponses = comp.formsData.map(f => f.responsesCount);
                                    const chartClicks = comp.formsData.map(f => f.clicksCount);

                                    const chartData = {
                                        labels: chartLabels,
                                        datasets: [
                                            {
                                                label: 'Responses',
                                                data: chartResponses,
                                                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                                            },
                                            {
                                                label: 'Ad Clicks',
                                                data: chartClicks,
                                                backgroundColor: 'rgba(255, 99, 132, 0.6)',
                                            },
                                        ],
                                    };

                                    return (
                                        <div key={comp._id} style={{ border: '1px solid var(--color-border)', borderRadius: '8px', padding: '20px', backgroundColor: 'var(--color-bg-card)', boxShadow: 'var(--shadow-md)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px' }}>
                                                <div>
                                                    <h2 style={{ margin: 0, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        🏢 {comp.companyName}
                                                    </h2>
                                                    <small style={{ color: 'var(--color-text-secondary)' }}>
                                                        Created: {formatDate(comp.companyCreatedAt)}
                                                    </small>
                                                </div>
                                            </div>

                                            {(!comp.formsData || comp.formsData.length === 0) ? (
                                                <p style={{ color: '#888', fontStyle: 'italic' }}>No forms data available.</p>
                                            ) : (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                                                    <div style={{ height: '300px', width: '100%', marginBottom: '20px' }}>
                                                        <Bar
                                                            data={chartData}
                                                            options={{
                                                                responsive: true,
                                                                maintainAspectRatio: false,
                                                                plugins: {
                                                                    legend: { position: 'top' },
                                                                    title: { display: true, text: 'Forms Performance' }
                                                                }
                                                            }}
                                                        />
                                                    </div>

                                                    <div style={{ display: 'grid', gap: '10px' }}>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', padding: '10px', fontWeight: 'bold', borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-secondary)', fontSize: '0.9em' }}>
                                                            <span>Form Title</span>
                                                            <span>Created</span>
                                                            <span>Sponsor / Ad</span>
                                                            <span style={{ textAlign: 'center' }}>Responses</span>
                                                            <span style={{ textAlign: 'center' }}>Clicks</span>
                                                            <span style={{ textAlign: 'center' }}>CTR (Clicks/Resp)</span>
                                                        </div>

                                                        {comp.formsData.map((f, i) => (
                                                            <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', alignItems: 'center', background: 'var(--color-bg-medium)', padding: '12px', borderRadius: '6px', fontSize: '0.95em' }}>
                                                                <span style={{ fontWeight: 500 }}>📄 {f.title}</span>
                                                                <span style={{ fontSize: '0.85em', color: '#666' }}>{formatDate(f.createdAt)}</span>
                                                                <span style={{ fontSize: '0.9em', color: 'var(--color-primary)' }}>{f.sponsorName || f.adIndicator || 'None'}</span>

                                                                <span style={{ textAlign: 'center', fontWeight: 'bold' }}>
                                                                    <i className="fas fa-edit" style={{ marginRight: '5px', color: '#48bb78' }}></i>
                                                                    {f.responsesCount}
                                                                </span>

                                                                <span style={{ textAlign: 'center', fontWeight: 'bold' }}>
                                                                    <i className="fas fa-mouse-pointer" style={{ marginRight: '5px', color: '#e53e3e' }}></i>
                                                                    {f.clicksCount}
                                                                </span>

                                                                <span style={{ textAlign: 'center', fontSize: '0.9em', color: '#805ad5', fontWeight: 600 }}>
                                                                    {calculateRatio(f.clicksCount, f.responsesCount)}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {sortedAnalytics.length === 0 && !loading && <p className={utilStyles.emptyState}>No data found for selected period.</p>}
                            </div>
                        </div>
                    )}

                    {/* --- CLEANUP TAB --- */}
                    {activeTab === 'cleanup' && (
                        <div style={{ display: 'grid', gap: '20px' }}>
                            <div className={utilStyles.card} style={{ border: '2px solid red', backgroundColor: 'rgba(255,0,0,0.02)' }}>
                                <h3 style={{ color: 'red', marginTop: 0 }}>Mass Company Deletion</h3>
                                <p>{t('admin.massDeleteDesc')}</p>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
                                    <input type="date" className="input" value={cleanupStart} onChange={e => setCleanupStart(e.target.value)} />
                                    <span>to</span>
                                    <input type="date" className="input" value={cleanupEnd} onChange={e => setCleanupEnd(e.target.value)} />
                                    <button onClick={handleMassCompanyDelete} className={`${utilStyles.button} ${utilStyles.buttonDanger}`} disabled={loading}>
                                        {loading ? 'Processing...' : t('admin.executeDelete')}
                                    </button>
                                </div>
                            </div>

                            <div className={utilStyles.card} style={{ border: '2px solid orange', backgroundColor: 'rgba(255,165,0,0.02)' }}>
                                <h3 style={{ color: '#d69e2e', marginTop: 0 }}>Response Cleanup</h3>
                                <p>Удалить ответы для определенной формы в заданном диапазоне дат.</p>
                                <input type="text" className="input" placeholder="Form ID" value={cleanupFormId} onChange={e => setCleanupFormId(e.target.value)} style={{ width: '250px' }} />
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>

                                    <input type="date" className="input" value={cleanupStart} onChange={e => setCleanupStart(e.target.value)} />
                                    <span>to</span>
                                    <input type="date" className="input" value={cleanupEnd} onChange={e => setCleanupEnd(e.target.value)} />

                                    <button onClick={handleFormResponsesDelete} className={`${utilStyles.button} ${utilStyles.buttonDanger}`} disabled={loading}>
                                        {loading ? 'Processing...' : t('admin.executeDelete')}
                                    </button>
                                </div>
                            </div>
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
                                    <div><label>Small Banner (Light)</label><input type="file" className="input" onChange={e => setSmallFile(e.target.files?.[0] || null)} /></div>
                                    <div><label>Large Banner (Light)</label><input type="file" className="input" onChange={e => setLargeFile(e.target.files?.[0] || null)} /></div>

                                    <div><label>Small Banner (Dark)</label><input type="file" className="input" onChange={e => setSmallDarkFile(e.target.files?.[0] || null)} /></div>
                                    <div><label>Large Banner (Dark)</label><input type="file" className="input" onChange={e => setLargeDarkFile(e.target.files?.[0] || null)} /></div>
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
                    {/* --- ГРАФИК ТРАФИКА --- */}
                    {activeTab === 'siteStats' && (
                        <div className={utilStyles.card}>
                            <h3>Статистика активности за 30 дней</h3>
                            <div style={{ height: '400px', width: '100%', marginTop: '20px' }}>
                                <Line
                                    data={{
                                        labels: siteStats.map(s => s.date),
                                        datasets: [
                                            {
                                                label: 'Уникальные визиты',
                                                data: siteStats.map(s => s.visits),
                                                borderColor: '#3b82f6', 
                                                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                                                tension: 0.3, fill: true
                                            },
                                            {
                                                label: 'Создано форм',
                                                data: siteStats.map(s => s.formCreates),
                                                borderColor: '#10b981', 
                                                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                                                tension: 0.3, fill: true
                                            },
                                            {
                                                label: 'Пройдено форм (ответы)',
                                                data: siteStats.map(s => s.formSubmits),
                                                borderColor: '#f59e0b', 
                                                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                                                tension: 0.3, fill: true
                                            }
                                        ]
                                    }}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: { legend: { position: 'top' } },
                                        scales: { y: { beginAtZero: true } }
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {sysQModalOpen && (
                        <div className={modalStyles.modalOverlay}>
                            <div className={modalStyles.modal}>
                                <h3 className={modalStyles.modalTitle}>Form Admin Settings</h3>

                                <div className="form-group">
                                    <label>Advertising Sponsor</label>
                                    <select className="input" value={currentAdIndicator} onChange={e => setCurrentAdIndicator(e.target.value)}>
                                        <option value="">No Ad</option>
                                        {sponsors.filter(s => s.isAdActive).map(s => (
                                            <option key={s._id} value={s.adIndicator}>{s.name} ({s.adIndicator})</option>
                                        ))}
                                    </select>
                                </div>

                                <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #eee' }} />

                                <h4 style={{ marginBottom: '10px' }}>Integrated System Question</h4>
                                <div className="form-group checkbox-group">
                                    <input type="checkbox" id="sysQEnabled" checked={sysQEnabled} onChange={e => setSysQEnabled(e.target.checked)} />
                                    <label htmlFor="sysQEnabled">Enable System Question</label>
                                </div>
                                {sysQEnabled && (
                                    <div className="form-group">
                                        <label>Question Text</label>
                                        <textarea className="textarea" rows={3} value={sysQText} onChange={e => setSysQText(e.target.value)} placeholder="e.g. How did you hear about us?" />
                                    </div>
                                )}

                                <div className={modalStyles.modalActions}>
                                    <button onClick={() => setSysQModalOpen(false)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>Cancel</button>
                                    <button onClick={saveFormSettings} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>Save Changes</button>
                                </div>
                            </div>
                        </div>
                    )}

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
        </div >
    );
};

export default AdminPage;