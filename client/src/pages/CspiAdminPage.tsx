import React, { FC, useState, useEffect } from 'react';
import API from '../api/api';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import { useAuth } from '../context/AuthContext';

const CspiAdminPage: FC = () => {
    const [adminKey, setAdminKey] = useState(localStorage.getItem('cspiAdminKey') || '');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const { toggleGuestTheme } = useAuth();
    const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'mail'>('stats');
    const [stats, setStats] = useState<any>(null);
    const [interviewers, setInterviewers] = useState<any[]>([]);

    const [newInterviewer, setNewInterviewer] = useState({ username: '', password: '' });
    const [mailData, setMailData] = useState({ gender: '', minAge: '', maxAge: '', education: '', activity: '', formUrl: '', message: '' });

    const [msg, setMsg] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);
    const handleLogout = () => {
        localStorage.removeItem('cspiAdminKey');
        setAdminKey('');
        setIsAuthenticated(false);
        setStats(null);
        setInterviewers([]);
    };
    const checkAuth = async () => {
        try {

            await API.get(`/cspi/admin/verify`, { headers: { 'x-cspi-admin-key': adminKey } });
            setIsAuthenticated(true);
            localStorage.setItem('cspiAdminKey', adminKey);
            fetchStats();
        } catch (e) {
            setMsg({ text: 'Неверный ключ доступа', type: 'error' });
            setIsAuthenticated(false);
        }
    };

    useEffect(() => { if (adminKey) checkAuth(); }, []);

    const fetchStats = async () => {
        try {
            const res = await API.get(`/cspi/admin/stats`, { headers: { 'x-cspi-admin-key': adminKey } });
            setStats(res.data);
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
            if (activeTab === 'stats') fetchStats();
            if (activeTab === 'users') fetchInterviewers();
        }
    }, [activeTab, isAuthenticated]);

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

    const handleSendMail = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMsg({ text: '', type: '' });
        try {
            const res = await API.post(`/cspi/admin/send-forms`, mailData, { headers: { 'x-cspi-admin-key': adminKey } });
            setMsg({ text: res.data.msg, type: 'success' });
            setMailData({ gender: '', minAge: '', maxAge: '', education: '', activity: '', formUrl: '', message: '' });
        } catch (err: any) {
            setMsg({ text: err.response?.data?.msg || 'Ошибка рассылки', type: 'error' });
        } finally {
            setLoading(false);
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

    if (!isAuthenticated) {
        return (
            <div className={layoutStyles.appContainer} style={{ justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--color-bg-body)' }}>
                <div className={utilStyles.card} style={{ width: '400px', maxWidth: '90%', textAlign: 'center' }}>
                    <h2 style={{ marginBottom: '20px' }}>Институт социологии: Управление</h2>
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
                <button onClick={toggleGuestTheme} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }} title="Сменить тему">
                    <i className="fas fa-adjust"></i>
                </button>
                <button onClick={handleLogout} className={`${utilStyles.button} ${utilStyles.buttonDanger}`}>
                    Выйти
                </button>
            </div>
            <div className={layoutStyles.mainContentNoSidebar}>
                <div className={dashboardStyles.dashboardArea} style={{ maxWidth: '900px', margin: '0 auto' }}>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: "wrap" }}>
                        <button onClick={() => setActiveTab('stats')} className={`${utilStyles.button} ${activeTab === 'stats' ? utilStyles.buttonPrimary : utilStyles.buttonSecondary}`}>Аналитика</button>
                        <button onClick={() => setActiveTab('users')} className={`${utilStyles.button} ${activeTab === 'users' ? utilStyles.buttonPrimary : utilStyles.buttonSecondary}`}>Интервьюеры</button>
                        <button onClick={() => setActiveTab('mail')} className={`${utilStyles.button} ${activeTab === 'mail' ? utilStyles.buttonPrimary : utilStyles.buttonSecondary}`}>Рассылка Форм</button>
                    </div>

                    {msg.text && <div className={`${utilStyles.alert} ${msg.type === 'error' ? utilStyles.alertError : utilStyles.alertSuccess}`}>{msg.text}</div>}

                    {activeTab === 'stats' && stats && (
                        <div className={utilStyles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                            <div className={utilStyles.card}>
                                <h3>Всего анкет в базе</h3>
                                <p style={{ fontSize: '3rem', margin: 0, color: 'var(--color-primary)', fontWeight: 'bold' }}>{stats.totalProfiles}</p>
                            </div>
                            <div className={utilStyles.card}>
                                <h3>По полу</h3>
                                <ul>{stats.genderStats.map((s: any) => <li key={s._id}>{s._id}: <b>{s.count}</b></li>)}</ul>
                            </div>
                            <div className={utilStyles.card}>
                                <h3>По сфере деятельности</h3>
                                <ul style={{ fontSize: '0.9em' }}>{stats.activityStats.map((s: any) => <li key={s._id}>{s._id}: <b>{s.count}</b></li>)}</ul>
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className={utilStyles.card}>
                            <h3>Регистрация интервьюера</h3>
                            <form onSubmit={handleCreateInterviewer} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                                <input className="input" placeholder="Логин" required value={newInterviewer.username} onChange={e => setNewInterviewer({ ...newInterviewer, username: e.target.value })} />
                                <input className="input" type="password" placeholder="Пароль" required value={newInterviewer.password} onChange={e => setNewInterviewer({ ...newInterviewer, password: e.target.value })} />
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
                            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px' }}>Выберите критерии фильтрации респондентов. Если поле оставить пустым, фильтр не применится.</p>

                            <form onSubmit={handleSendMail} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <div className={utilStyles.grid} style={{ gridTemplateColumns: '1fr 1fr' }}>
                                    <div>
                                        <label>Пол</label>
                                        <select className="input" value={mailData.gender} onChange={e => setMailData({ ...mailData, gender: e.target.value })}>
                                            <option value="">Все</option>
                                            <option value="Мужской">Мужские</option>
                                            <option value="Женский">Женские</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label>Образование</label>
                                        <select className="input" value={mailData.education} onChange={e => setMailData({ ...mailData, education: e.target.value })}>
                                            <option value="">Любое</option>
                                            <option value="Среднее">Среднее</option>
                                            <option value="Среднее специальное">Среднее специальное</option>
                                            <option value="Неоконченное высшее">Неоконченное высшее</option>
                                            <option value="Высшее">Высшее</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label>Сфера деятельности</label>
                                        <select className="input" value={mailData.activity} onChange={e => setMailData({ ...mailData, activity: e.target.value })}>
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
                                        <label>Возраст От</label>
                                        <input type="number" className="input" value={mailData.minAge} onChange={e => setMailData({ ...mailData, minAge: e.target.value })} />
                                    </div>
                                    <div>
                                        <label>Возраст До</label>
                                        <input type="number" className="input" value={mailData.maxAge} onChange={e => setMailData({ ...mailData, maxAge: e.target.value })} />
                                    </div>
                                </div>
                                <hr style={{ borderColor: 'var(--color-border)' }} />

                                <div>
                                    <label>Ссылка на форму (которую нужно заполнить)</label>
                                    <input type="url" required className="input" placeholder="https://belforms.by/public-form/ваша-ссылка" value={mailData.formUrl} onChange={e => setMailData({ ...mailData, formUrl: e.target.value })} />
                                </div>

                                <div>
                                    <label>Сопроводительное сообщение в письме</label>
                                    <textarea required className="textarea" rows={4} placeholder="Здравствуйте! Просим вас пройти опрос..." value={mailData.message} onChange={e => setMailData({ ...mailData, message: e.target.value })}></textarea>
                                </div>

                                <button type="submit" disabled={loading} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ padding: '15px', fontSize: '1.1em' }}>
                                    {loading ? 'Отправка писем...' : 'Выполнить рассылку'}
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