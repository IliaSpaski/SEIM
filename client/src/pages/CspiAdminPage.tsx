import React, { FC, useState, useEffect, useMemo } from 'react';
import API from '../api/api';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import { useAuth } from '../context/AuthContext';

const ITEMS_PER_PAGE = 30;

const CspiAdminPage: FC = () => {
    const { toggleGuestTheme } = useAuth();
    const [adminKey, setAdminKey] = useState(localStorage.getItem('cspiAdminKey') || '');
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'mail'>('stats');
    const [stats, setStats] = useState<any>(null);
    const [profiles, setProfiles] = useState<any[]>([]);
    const [interviewers, setInterviewers] = useState<any[]>([]);

    const [newInterviewer, setNewInterviewer] = useState({ username: '', password: '' });

    const [statsPage, setStatsPage] = useState(1);
    const [mailPage, setMailPage] = useState(1);

    const [filters, setFilters] = useState({ gender: '', minAge: '', maxAge: '', education: '', activity: '' });
    const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
    const [mailData, setMailData] = useState({ formUrl: '', message: '' });

    const [msg, setMsg] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    const checkAuth = async () => {
        try {
            await API.get(`/cspi/admin/verify`, { headers: { 'x-cspi-admin-key': adminKey } });
            setIsAuthenticated(true);
            localStorage.setItem('cspiAdminKey', adminKey);
            fetchInitialData();
        } catch (e) {
            setMsg({ text: 'Неверный ключ доступа', type: 'error' });
            setIsAuthenticated(false);
        }
    };

    const fetchInitialData = () => {
        fetchStats();
        fetchProfiles();
    };

    useEffect(() => { if (adminKey) checkAuth(); }, []);

    const fetchStats = async () => {
        try {
            const res = await API.get(`/cspi/admin/stats`, { headers: { 'x-cspi-admin-key': adminKey } });
            setStats(res.data);
        } catch (e) { }
    };

    const fetchProfiles = async () => {
        try {
            const res = await API.get(`/cspi/admin/profiles`, { headers: { 'x-cspi-admin-key': adminKey } });
            setProfiles(res.data);
        } catch (e) { }
    };

    const fetchInterviewers = async () => {
        try {
            const res = await API.get(`/cspi/admin/interviewers`, { headers: { 'x-cspi-admin-key': adminKey } });
            setInterviewers(res.data);
        } catch (e) { }
    };

    useEffect(() => {
        if (isAuthenticated) {
            if (activeTab === 'stats') { fetchStats(); fetchProfiles(); }
            if (activeTab === 'users') fetchInterviewers();
            if (activeTab === 'mail') fetchProfiles();
        }
    }, [activeTab, isAuthenticated]);

    useEffect(() => {
        setMailPage(1);
    }, [filters]);

    const handleCreateInterviewer = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await API.post(`/cspi/admin/interviewers`, newInterviewer, { headers: { 'x-cspi-admin-key': adminKey } });
            setMsg({ text: 'Сотрудник создан', type: 'success' });
            setNewInterviewer({ username: '', password: '' });
            fetchInterviewers();
        } catch (err: any) {
            setMsg({ text: err.response?.data?.msg || 'Ошибка', type: 'error' });
        }
    };

    const handleDeleteInterviewer = async (id: string) => {
        if (!window.confirm('Вы уверены, что хотите удалить этого сотрудника?')) return;
        try {
            await API.delete(`/cspi/admin/interviewers/${id}`, { headers: { 'x-cspi-admin-key': adminKey } });
            setMsg({ text: 'Сотрудник удален', type: 'success' });
            fetchInterviewers();
        } catch (err) {
            setMsg({ text: 'Ошибка удаления', type: 'error' });
        }
    };

    const handleSendMail = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedEmails.length === 0) {
            setMsg({ text: 'Выберите хотя бы одного получателя (поставьте галочки)', type: 'error' });
            return;
        }
        setLoading(true);
        setMsg({ text: '', type: '' });
        try {
            const payload = {
                recipients: selectedEmails,
                formUrl: mailData.formUrl,
                message: mailData.message
            };
            const res = await API.post(`/cspi/admin/send-forms`, payload, { headers: { 'x-cspi-admin-key': adminKey } });
            setMsg({ text: res.data.msg, type: 'success' });
            setMailData({ formUrl: '', message: '' });
            setSelectedEmails([]);
        } catch (err: any) {
            setMsg({ text: err.response?.data?.msg || 'Ошибка рассылки', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('cspiAdminKey');
        setAdminKey('');
        setIsAuthenticated(false);
        setStats(null);
        setInterviewers([]);
    };

    const filteredProfiles = useMemo(() => {
        return profiles.filter(p => {
            if (filters.gender && p.gender !== filters.gender) return false;
            if (filters.education && p.education !== filters.education) return false;
            if (filters.activity && p.activity !== filters.activity) return false;
            if (filters.minAge && p.age < Number(filters.minAge)) return false;
            if (filters.maxAge && p.age > Number(filters.maxAge)) return false;
            return true;
        });
    }, [profiles, filters]);

    const totalStatsPages = Math.ceil(profiles.length / ITEMS_PER_PAGE) || 1;
    const paginatedStats = profiles.slice((statsPage - 1) * ITEMS_PER_PAGE, statsPage * ITEMS_PER_PAGE);

    const totalMailPages = Math.ceil(filteredProfiles.length / ITEMS_PER_PAGE) || 1;
    const paginatedMail = filteredProfiles.slice((mailPage - 1) * ITEMS_PER_PAGE, mailPage * ITEMS_PER_PAGE);

    const toggleEmailSelection = (email: string) => {
        setSelectedEmails(prev => prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]);
    };

    const selectAllFilteredEmails = () => {
        const filteredEmails = filteredProfiles.map(p => p.email);
        const allSelected = filteredEmails.length > 0 && filteredEmails.every(email => selectedEmails.includes(email));

        if (allSelected) {
            setSelectedEmails(prev => prev.filter(e => !filteredEmails.includes(e)));
        } else {
            setSelectedEmails(prev => Array.from(new Set([...prev, ...filteredEmails])));
        }
    };

    if (!isAuthenticated) {
        return (
            <div className={layoutStyles.appContainer} style={{ justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--color-bg-body)' }}>
                <div className={utilStyles.card} style={{ width: '400px', maxWidth: '90%', textAlign: 'center' }}>
                    <h2 style={{ marginBottom: '20px' }}>Институт социологии Управление</h2>
                    <input className="input" type="password" placeholder="Ключ администратора" value={adminKey} onChange={e => setAdminKey(e.target.value)} style={{ marginBottom: '10px' }} />
                    <button onClick={checkAuth} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ width: '100%' }}>Войти</button>
                    {msg.text && <p className={utilStyles.textDanger} style={{ marginTop: '10px' }}>{msg.text}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className={layoutStyles.appContainer}>
            <div className={layoutStyles.header} style={{ justifyContent: 'space-between' }}>
                <h2 style={{ margin: 0, color: 'white' }}>Институт социологии - Панель Управления</h2>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <button onClick={toggleGuestTheme} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }} title="Сменить тему">
                        <i className="fas fa-adjust"></i>
                    </button>
                    <button onClick={handleLogout} className={`${utilStyles.button} ${utilStyles.buttonDanger}`}>Выйти</button>
                </div>
            </div>
            <div className={layoutStyles.mainContentNoSidebar}>
                <div className={dashboardStyles.dashboardArea} style={{ maxWidth: '1200px', margin: '0 auto' }}>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                        <button onClick={() => setActiveTab('stats')} className={`${utilStyles.button} ${activeTab === 'stats' ? utilStyles.buttonPrimary : utilStyles.buttonSecondary}`}>Аналитика</button>
                        <button onClick={() => setActiveTab('users')} className={`${utilStyles.button} ${activeTab === 'users' ? utilStyles.buttonPrimary : utilStyles.buttonSecondary}`}>Интервьюеры</button>
                        <button onClick={() => setActiveTab('mail')} className={`${utilStyles.button} ${activeTab === 'mail' ? utilStyles.buttonPrimary : utilStyles.buttonSecondary}`}>Рассылка Форм</button>
                    </div>

                    {msg.text && <div className={`${utilStyles.alert} ${msg.type === 'error' ? utilStyles.alertError : utilStyles.alertSuccess}`}>{msg.text}</div>}

                    {activeTab === 'stats' && stats && (
                        <div>
                            <div className={utilStyles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', marginBottom: '30px' }}>
                                <div className={utilStyles.card}>
                                    <h3>Всего анкет</h3>
                                    <p style={{ fontSize: '3rem', margin: 0, color: 'var(--color-primary)', fontWeight: 'bold' }}>{stats.totalProfiles}</p>
                                </div>
                                <div className={utilStyles.card}>
                                    <h3>По полу</h3>
                                    <ul>{stats.genderStats.map((s: any) => <li key={s._id || 'Не указано'}>{s._id || 'Не указано'}: <b>{s.count}</b></li>)}</ul>
                                </div>
                                <div className={utilStyles.card}>
                                    <h3>По сфере деятельности</h3>
                                    <ul style={{ fontSize: '0.9em' }}>{stats.activityStats.map((s: any) => <li key={s._id || 'Не указано'}>{s._id || 'Не указано'}: <b>{s.count}</b></li>)}</ul>
                                </div>
                            </div>

                            <div className={utilStyles.card}>
                                <h3>Список респондентов</h3>
                                <div style={{ overflowX: 'auto' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ background: 'var(--color-bg-medium)', textAlign: 'left' }}>
                                                <th style={{ padding: '10px' }}>Имя / Пол</th>
                                                <th style={{ padding: '10px' }}>Возраст</th>
                                                <th style={{ padding: '10px' }}>Сфера</th>
                                                <th style={{ padding: '10px' }}>Контакты</th>
                                                <th style={{ padding: '10px' }}>Дата</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedStats.map(p => (
                                                <tr key={p._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                                    <td style={{ padding: '10px' }}>{p.gender === 'Мужской' ? '👨' : '👩'} {p.gender}</td>
                                                    <td style={{ padding: '10px' }}>{p.age}</td>
                                                    <td style={{ padding: '10px' }}>{p.activity}</td>
                                                    <td style={{ padding: '10px' }}>
                                                        <div>{p.phone}</div>
                                                        <small style={{ color: 'var(--color-text-secondary)' }}>{p.email}</small>
                                                    </td>
                                                    <td style={{ padding: '10px' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {totalStatsPages > 1 && (
                                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '20px' }}>
                                        <button className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} onClick={() => setStatsPage(p => Math.max(1, p - 1))} disabled={statsPage === 1}>
                                            &lt; Назад
                                        </button>
                                        <span>{statsPage} / {totalStatsPages}</span>
                                        <button className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} onClick={() => setStatsPage(p => Math.min(totalStatsPages, p + 1))} disabled={statsPage === totalStatsPages}>
                                            Вперед &gt;
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className={utilStyles.card}>
                            <h3>Регистрация интервьюера</h3>
                            <form onSubmit={handleCreateInterviewer} style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                                <input className="input" placeholder="Логин" required value={newInterviewer.username} onChange={e => setNewInterviewer({ ...newInterviewer, username: e.target.value })} style={{ flex: 1, minWidth: '200px' }} />
                                <input className="input" type="password" placeholder="Пароль" required value={newInterviewer.password} onChange={e => setNewInterviewer({ ...newInterviewer, password: e.target.value })} style={{ flex: 1, minWidth: '200px' }} />
                                <button className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>Создать</button>
                            </form>
                            <hr style={{ borderColor: 'var(--color-border)' }} />
                            <h4>Список сотрудников:</h4>
                            <ul style={{ listStyle: 'none', padding: 0 }}>
                                {interviewers.map(u => (
                                    <li key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid var(--color-border)' }}>
                                        <span>{u.username} <small style={{ color: 'var(--color-text-secondary)' }}>(создан: {new Date(u.createdAt).toLocaleDateString()})</small></span>
                                        <button onClick={() => handleDeleteInterviewer(u._id)} style={{ border: 'none', background: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '1.2em' }}>
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {activeTab === 'mail' && (
                        <div className={utilStyles.card}>
                            <h3 style={{ color: 'var(--color-primary)' }}><i className="fas fa-paper-plane"></i> Создать рассылку</h3>
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                                Используйте фильтры, чтобы отобрать нужных респондентов, и отметьте галочкой тех, кому нужно отправить письмо.
                            </p>

                            <form onSubmit={handleSendMail} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

                                <div className={utilStyles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', background: 'var(--color-bg-light)', padding: '15px', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                                    <div>
                                        <label style={{ fontSize: '0.85em', fontWeight: 'bold' }}>Пол</label>
                                        <select className="input" value={filters.gender} onChange={e => setFilters({ ...filters, gender: e.target.value })}>
                                            <option value="">Все</option>
                                            <option value="Мужской">Мужской</option>
                                            <option value="Женский">Женский</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.85em', fontWeight: 'bold' }}>Образование</label>
                                        <select className="input" value={filters.education} onChange={e => setFilters({ ...filters, education: e.target.value })}>
                                            <option value="">Любое</option>
                                            <option value="Среднее">Среднее</option>
                                            <option value="Среднее специальное">Среднее специальное</option>
                                            <option value="Неоконченное высшее">Неоконченное высшее</option>
                                            <option value="Высшее">Высшее</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.85em', fontWeight: 'bold' }}>Сфера деятельности</label>
                                        <select className="input" value={filters.activity} onChange={e => setFilters({ ...filters, activity: e.target.value })}>
                                            <option value="">Любая</option>
                                            <option value="не указано">Не указано</option>
                                            <option value="образование">Образование</option>
                                            <option value="торговля">Торговля</option>
                                            <option value="сфера услуг">Сфера услуг</option>
                                            <option value="промышленность">Промышленность</option>
                                            <option value="здравоохранение и соц защита">Здравоохранение и соц. защита</option>
                                            <option value="сельское, лесное и рыбное хоз-во">Сельское, лесное и рыбное хоз-во</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.85em', fontWeight: 'bold' }}>Возраст От</label>
                                        <input type="number" className="input" value={filters.minAge} onChange={e => setFilters({ ...filters, minAge: e.target.value })} />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.85em', fontWeight: 'bold' }}>Возраст До</label>
                                        <input type="number" className="input" value={filters.maxAge} onChange={e => setFilters({ ...filters, maxAge: e.target.value })} />
                                    </div>
                                </div>

                                <div style={{ border: '1px solid var(--color-border)', borderRadius: '8px' }}>
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead style={{ background: 'var(--color-bg-card)' }}>
                                                <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border)' }}>
                                                    <th style={{ padding: '10px' }}>
                                                        <input
                                                            type="checkbox"
                                                            title="Выбрать всех отфильтрованных"
                                                            checked={filteredProfiles.length > 0 && filteredProfiles.every(p => selectedEmails.includes(p.email))}
                                                            onChange={selectAllFilteredEmails}
                                                        />
                                                    </th>
                                                    <th style={{ padding: '10px' }}>Email</th>
                                                    <th style={{ padding: '10px' }}>Сфера</th>
                                                    <th style={{ padding: '10px' }}>Возраст</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {paginatedMail.map(p => (
                                                    <tr key={p._id} style={{ borderBottom: '1px solid var(--color-border)', background: selectedEmails.includes(p.email) ? 'var(--color-bg-medium)' : 'transparent' }}>
                                                        <td style={{ padding: '10px' }}>
                                                            <input type="checkbox" checked={selectedEmails.includes(p.email)} onChange={() => toggleEmailSelection(p.email)} />
                                                        </td>
                                                        <td style={{ padding: '10px' }}>{p.email}</td>
                                                        <td style={{ padding: '10px' }}>{p.activity}</td>
                                                        <td style={{ padding: '10px' }}>{p.age}</td>
                                                    </tr>
                                                ))}
                                                {paginatedMail.length === 0 && (
                                                    <tr>
                                                        <td colSpan={4} style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                                                            По заданным фильтрам никто не найден.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ fontSize: '0.9em', color: 'var(--color-text-secondary)' }}>
                                        Выбрано для отправки: <b style={{ color: 'var(--color-primary)' }}>{selectedEmails.length}</b> / {filteredProfiles.length} (по фильтру)
                                    </div>
                                    {totalMailPages > 1 && (
                                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                            <button type="button" className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`} onClick={() => setMailPage(p => Math.max(1, p - 1))} disabled={mailPage === 1}>&lt; Назад</button>
                                            <span>{mailPage} / {totalMailPages}</span>
                                            <button type="button" className={`${utilStyles.button} ${utilStyles.buttonSecondary} ${utilStyles.buttonSm}`} onClick={() => setMailPage(p => Math.min(totalMailPages, p + 1))} disabled={mailPage === totalMailPages}>Вперед &gt;</button>
                                        </div>
                                    )}
                                </div>

                                <hr style={{ borderColor: 'var(--color-border)', margin: '10px 0' }} />

                                <div>
                                    <label>Ссылка на форму (которую нужно заполнить)</label>
                                    <input type="url" required className="input" placeholder="https://belforms.by/public-form/..." value={mailData.formUrl} onChange={e => setMailData({ ...mailData, formUrl: e.target.value })} />
                                </div>

                                <div>
                                    <label>Сопроводительное сообщение в письме</label>
                                    <textarea required className="textarea" rows={4} placeholder="Здравствуйте! Просим вас пройти опрос..." value={mailData.message} onChange={e => setMailData({ ...mailData, message: e.target.value })}></textarea>
                                </div>

                                <button type="submit" disabled={loading || selectedEmails.length === 0} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ padding: '15px', fontSize: '1.1em' }}>
                                    {loading ? 'Отправка писем...' : `Отправить письмо (${selectedEmails.length}) респондентам`}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CspiAdminPage;