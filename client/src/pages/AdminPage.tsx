import React, { useEffect, useState } from 'react';
import API from '../api/api';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import utilStyles from '../styles/Utils.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import layoutStyles from '../styles/Layout.module.css';
import { useI18n } from '../i18n/i18nContext'; // Добавлено

// Интерфейсы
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
    owner: { email: string; name: string };
}

interface IAdminCompany {
    _id: string;
    name: string;
    email: string;
    createdAt: string;
    employeesCount: number;
    projectsCount: number;
}

const AdminPage = () => {
    const { t } = useI18n(); // Хук
    const [adminKey, setAdminKey] = useState(localStorage.getItem('adminKey') || '');
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const [activeTab, setActiveTab] = useState<'forms' | 'sponsors' | 'companies'>('forms');
    const [forms, setForms] = useState<IAdminForm[]>([]);
    const [sponsors, setSponsors] = useState<ISponsor[]>([]);
    const [companies, setCompanies] = useState<IAdminCompany[]>([]);

    const [newSponsor, setNewSponsor] = useState({
        name: '', url: '', adIndicator: '', isAdActive: true, showInFooter: false
    });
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
            const [formsRes, sponsorsRes, companiesRes] = await Promise.all([
                API.get('/admin/all-forms', { headers }),
                API.get('/admin/sponsors', { headers }),
                API.get('/admin/companies', { headers })
            ]);
            setForms(formsRes.data);
            setSponsors(sponsorsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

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
            await API.post('/admin/sponsors', formData, {
                headers: { 'x-admin-key': adminKey, 'Content-Type': 'multipart/form-data' }
            });
            setSuccessMsg(t('admin.sponsorCreated'));
            setNewSponsor({ name: '', url: '', adIndicator: '', isAdActive: true, showInFooter: false });
            setSmallFile(null); setLargeFile(null);
            fetchData();
        } catch (err) {
            alert(t('admin.error'));
        }
    };

    const toggleSponsorStatus = async (id: string, field: 'isAdActive' | 'showInFooter', value: boolean) => {
        try {
            await API.put(`/admin/sponsors/${id}`, { [field]: value }, { headers: { 'x-admin-key': adminKey } });
            fetchData();
        } catch (err) {
            alert(t('admin.error'));
        }
    };

    if (!isAuthenticated) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
                <div className={utilStyles.card} style={{ width: '400px', textAlign: 'center' }}>
                    <h3>{t('admin.loginTitle')}</h3>
                    <input
                        type="password"
                        className="input"
                        placeholder={t('admin.enterKey')}
                        value={adminKey}
                        onChange={e => setAdminKey(e.target.value)}
                        style={{ marginBottom: '10px' }}
                    />
                    <button className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} onClick={checkAuth}>{t('admin.login')}</button>
                    {error && <p className={utilStyles.textDanger}>{error}</p>}
                </div>
            </div>
        );
    }

    const handleDeleteSponsor = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this sponsor?')) return;

        try {
            await API.delete(`/admin/sponsors/${id}`, { headers: { 'x-admin-key': adminKey } });
            setSuccessMsg('Sponsor deleted');
            setTimeout(() => setSuccessMsg(''), 3000);
            fetchData();
        } catch (err) {
            alert('Failed to delete sponsor');
        }
    };

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContentNoSidebar}>
                <div className={dashboardStyles.dashboardArea} style={{ maxWidth: '1200px', width: '100%' }}>
                    <h1 className={dashboardStyles.mainTitle}>{t('admin.title')}</h1>

                    <div style={{ marginBottom: '20px', borderBottom: '1px solid #ccc' }}>
                        <button
                            onClick={() => setActiveTab('forms')}
                            style={{ padding: '10px 20px', border: 'none', background: activeTab === 'forms' ? '#ddd' : 'transparent', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            {t('admin.manageForms')}
                        </button>
                        <button
                            onClick={() => setActiveTab('sponsors')}
                            style={{ padding: '10px 20px', border: 'none', background: activeTab === 'sponsors' ? '#ddd' : 'transparent', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            {t('admin.manageSponsors')}
                        </button>
                        <button
                            onClick={() => setActiveTab('companies')}
                            style={{ padding: '10px 20px', border: 'none', background: activeTab === 'companies' ? '#ddd' : 'transparent', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            {t('admin.companies')}
                        </button>
                    </div>

                    {successMsg && <div className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{successMsg}</div>}

                    {activeTab === 'forms' && (
                        <div style={{ overflowX: 'auto' }}>
                            <h3>{t('admin.formsList')} ({forms.length})</h3>
                            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                    <tr>
                                        <th style={{ padding: '10px' }}>{t('admin.formTitle')}</th>
                                        <th style={{ padding: '10px' }}>{t('admin.owner')}</th>
                                        <th style={{ padding: '10px' }}>{t('admin.currentAd')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {forms.map(form => (
                                        <tr key={form._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '10px' }}>{form.title}</td>
                                            <td style={{ padding: '10px' }}>{form.owner?.email}</td>
                                            <td style={{ padding: '10px' }}>
                                                <select
                                                    className="input"
                                                    value={form.adIndicator || ''}
                                                    onChange={(e) => handleAdChange(form._id, e.target.value)}
                                                >
                                                    <option value="">{t('admin.noAd')}</option>
                                                    {sponsors.filter(s => s.isAdActive).map(s => (
                                                        <option key={s._id} value={s.adIndicator}>
                                                            {s.name} ({s.adIndicator})
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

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

                                    <div>
                                        <label>{t('admin.smallBanner')}</label>
                                        <input type="file" className="input" onChange={e => setSmallFile(e.target.files ? e.target.files[0] : null)} />
                                    </div>
                                    <div>
                                        <label>{t('admin.largeBanner')}</label>
                                        <input type="file" className="input" onChange={e => setLargeFile(e.target.files ? e.target.files[0] : null)} />
                                    </div>
                                </div>
                                <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ marginTop: '15px' }}>{t('admin.create')}</button>
                            </form>

                            <h3>{t('admin.existingSponsors')}</h3>
                            <div className={utilStyles.grid} style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                                {sponsors.map(sponsor => (
                                    <div key={sponsor._id} className={utilStyles.card}>
                                        <h4>{sponsor.name}</h4>
                                        <button
                                            onClick={() => handleDeleteSponsor(sponsor._id)}
                                            style={{ background: 'none', border: 'none', color: 'red', cursor: 'pointer' }}
                                            title="Delete Sponsor"
                                        >
                                            <i className="fas fa-trash"></i>
                                        </button>
                                        <p style={{ fontSize: '0.9em', color: '#666' }}>{sponsor.adIndicator}</p>
                                        <div style={{ margin: '10px 0' }}>
                                            <label style={{ display: 'block' }}>
                                                <input type="checkbox" checked={sponsor.isAdActive} onChange={e => toggleSponsorStatus(sponsor._id, 'isAdActive', e.target.checked)} /> {t('admin.activeAd')}
                                            </label>
                                            <label style={{ display: 'block' }}>
                                                <input type="checkbox" checked={sponsor.showInFooter} onChange={e => toggleSponsorStatus(sponsor._id, 'showInFooter', e.target.checked)} /> {t('admin.footerLink')}
                                            </label>
                                        </div>
                                        {sponsor.smallBannerUrl && <img src={sponsor.smallBannerUrl} alt="small" style={{ height: '50px', marginRight: '10px' }} />}
                                        {sponsor.largeBannerUrl && <img src={sponsor.largeBannerUrl} alt="large" style={{ height: '50px' }} />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {activeTab === 'companies' && (
                        <div style={{ overflowX: 'auto' }}>
                            <h3>{t('admin.companiesList')} ({companies.length})</h3>
                            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--color-bg-card)', borderRadius: '8px' }}>
                                <thead style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                                    <tr>
                                        <th style={{ padding: '10px', textAlign: 'left' }}>{t('company.companyName')}</th>
                                        <th style={{ padding: '10px', textAlign: 'left' }}>Email</th>
                                        <th style={{ padding: '10px', textAlign: 'center' }}>{t('company.employees')}</th>
                                        <th style={{ padding: '10px', textAlign: 'center' }}>{t('dashboard.myProjects')}</th>
                                        <th style={{ padding: '10px', textAlign: 'right' }}>{t('admin.registeredAt')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {companies.map(comp => (
                                        <tr key={comp._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '10px' }}>{comp.name}</td>
                                            <td style={{ padding: '10px' }}>{comp.email}</td>
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{comp.employeesCount || 0}</td>
                                            <td style={{ padding: '10px', textAlign: 'center' }}>{comp.projectsCount || 0}</td>
                                            <td style={{ padding: '10px', textAlign: 'right' }}>
                                                {new Date(comp.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminPage;