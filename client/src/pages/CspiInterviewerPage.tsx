import React, { FC, useState } from 'react';
import API from '../api/api';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const CspiInterviewerPage: FC = () => {
    const [token, setToken] = useState(localStorage.getItem('cspiToken') || '');
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const { toggleGuestTheme } = useAuth();
    const [formData, setFormData] = useState({ gender: 'Мужской', age: '', education: 'Высшее', phone: '', email: '', activity: 'не указано' });
    const [msg, setMsg] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await API.post(`/cspi/login`, loginData);
            setToken(res.data.token);
            localStorage.setItem('cspiToken', res.data.token);
            setMsg({ text: '', type: '' });
        } catch (err: any) {
            setMsg({ text: err.response?.data?.msg || 'Ошибка входа', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        setToken('');
        localStorage.removeItem('cspiToken');
    };

    const handleSubmitProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

            await axios.post(`${baseURL}/cspi/profiles`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });


            setMsg({ text: 'Анкета успешно сохранена в базе для института социологии!', type: 'success' });
            setFormData({ gender: 'Мужской', age: '', education: 'Высшее', phone: '', email: '', activity: 'образование' });
            setTimeout(() => setMsg({ text: '', type: '' }), 3000);
        } catch (err: any) {
            if (err.response?.status === 401) {
                handleLogout();
                setMsg({ text: 'Сессия истекла, войдите снова', type: 'error' });
            } else {
                setMsg({ text: 'Ошибка сохранения анкеты', type: 'error' });
            }
        } finally {
            setLoading(false);
        }
    };


    if (!token) {
        return (
            <div className={layoutStyles.appContainer} style={{ justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--color-bg-body)' }}>
                <div className={utilStyles.card} style={{ width: '400px', maxWidth: '90%' }}>
                    <h2 className={utilStyles.cardTitle} style={{ textAlign: 'center', marginBottom: '20px' }}>Институт социологии - Интервьюер</h2>
                    {msg.text && <div className={`${utilStyles.alert} ${utilStyles.alertError}`}>{msg.text}</div>}
                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <input className="input" type="text" placeholder="Логин" value={loginData.username} onChange={e => setLoginData({ ...loginData, username: e.target.value })} required />
                        <input className="input" type="password" placeholder="Пароль" value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} required />
                        <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>Войти</button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className={layoutStyles.appContainer}>
            <div className={layoutStyles.header} style={{ justifyContent: 'space-between' }}>
                <h2 style={{ margin: 0, color: 'white' }}>Опросный лист Института социологии</h2>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <button onClick={toggleGuestTheme} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }} title="Сменить тему">
                        <i className="fas fa-adjust"></i>
                    </button>
                    <button onClick={handleLogout} className={`${utilStyles.button} ${utilStyles.buttonDanger}`}>Выйти</button>
                </div>
            </div>
            <div className={layoutStyles.mainContentNoSidebar}>
                <div className={dashboardStyles.dashboardArea} style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <div className={utilStyles.card}>
                        <h3 className={utilStyles.sectionHeading} style={{ marginTop: 0 }}>Ввод данных респондента</h3>
                        {msg.text && <div className={`${utilStyles.alert} ${msg.type === 'error' ? utilStyles.alertError : utilStyles.alertSuccess}`}>{msg.text}</div>}

                        <form onSubmit={handleSubmitProfile} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div className="form-group">
                                <label>Пол</label>
                                <select className="input" value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                                    <option value="Мужской">Мужской</option>
                                    <option value="Женский">Женский</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Возраст</label>
                                <input className="input" type="number" required min="14" max="100" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Образование</label>
                                <select className="input" value={formData.education} onChange={e => setFormData({ ...formData, education: e.target.value })}>
                                    <option value="Среднее">Среднее</option>
                                    <option value="Среднее специальное">Среднее специальное</option>
                                    <option value="Неоконченное высшее">Неоконченное высшее</option>
                                    <option value="Высшее">Высшее</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Телефон</label>
                                <input className="input" type="tel" required value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="+375..." />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input className="input" type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Сфера деятельности</label>
                                <select className="input" value={formData.activity} onChange={e => setFormData({ ...formData, activity: e.target.value })}>
                                    <option value="не указано">Не указано</option>
                                    <option value="образование">Образование</option>
                                    <option value="торговля">Торговля</option>
                                    <option value="сфера услуг">Сфера услуг</option>
                                    <option value="промышленность">Промышленность</option>
                                    <option value="здравоохранение и соц защита">Здравоохранение и соц. защита</option>
                                    <option value="сельское, лесное и рыбное хоз-во">Сельское, лесное и рыбное хоз-во</option>
                                </select>
                            </div>
                            <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading} style={{ padding: '12px' }}>
                                {loading ? 'Сохранение...' : 'Отправить в базу'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CspiInterviewerPage;