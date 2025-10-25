import React, { FC, useState, ChangeEvent, FormEvent, useEffect } from 'react';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/Settings.module.css';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import { IUserSettings } from '../types';
import { useAuth } from '../context/AuthContext';
import API from '../api/api';

const Settings: FC = () => {
    const { t, lang, setLang } = useI18n();
    const { user, fetchUser } = useAuth();
    const [settings, setSettings] = useState<IUserSettings>({
        theme: 'light',
        language: lang,
        twoFactorAuthEnabled: false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (user?.settings) {
            setSettings(user.settings);
        } else {
            setSettings({
                theme: 'light',
                language: lang,
                twoFactorAuthEnabled: false,
            });
        }
    }, [user, lang]);

    useEffect(() => {
        if (settings.language !== lang) {
            setLang(settings.language);
        }
    }, [settings.language, lang, setLang]);


    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

        if (type === 'checkbox') {
            setSettings(prev => ({ ...prev, [name]: checked }));
        } else {
            setSettings(prev => ({ ...prev, [name]: value as 'light' | 'dark' | 'ru' | 'be' }));
        }
    };

    const handleSaveSettings = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await API.put('/users/me/settings', { settings });
            await fetchUser();
            setSuccess(t('settings.settingSaved'));
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('common.settings')}</h1>

                    <form onSubmit={handleSaveSettings} className={styles.settingsForm}>
                        <section className={dashboardStyles.dashboardSection}>
                            <h2 className={utilStyles.sectionHeading}>{t('settings.generalSettings')}</h2>

                            <div className="form-group">
                                <label htmlFor="language">{t('settings.language')}</label>
                                <select
                                    id="language"
                                    name="language"
                                    className="input"
                                    value={settings.language}
                                    onChange={handleChange}
                                >
                                    <option value="ru">{t('settings.russian')}</option>
                                    <option value="be">{t('settings.belarusian')}</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="theme">{t('settings.theme')}</label>
                                <select
                                    id="theme"
                                    name="theme"
                                    className="input"
                                    value={settings.theme}
                                    onChange={handleChange}
                                >
                                    <option value="light">{t('settings.lightMode')}</option>
                                    <option value="dark">{t('settings.darkMode')}</option>
                                </select>
                            </div>
                        </section>

                        <section className={dashboardStyles.dashboardSection}>
                            <h2 className={utilStyles.sectionHeading}>{t('settings.accountSecurity')}</h2>
                            <div className="form-group checkbox-group">
                                <input
                                    type="checkbox"
                                    id="twoFactorAuthEnabled"
                                    name="twoFactorAuthEnabled"
                                    checked={settings.twoFactorAuthEnabled}
                                    onChange={handleChange}
                                />
                                <label htmlFor="twoFactorAuthEnabled">{t('settings.twoFactorAuth')}</label>
                                <small className="help-text">
                                    {settings.twoFactorAuthEnabled ? t('settings.twoFactorAuthEnabledHelp') : t('settings.twoFactorAuthDisabledHelp')}
                                </small>
                            </div>
                        </section>

                        {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                        {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}

                        <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading}>
                            {loading ? t('common.saving') : t('common.saveSettings')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Settings;
