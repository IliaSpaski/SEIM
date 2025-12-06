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
import { userService } from '../services/userService'; 

const EmployeeSettings: FC = () => {
    const { t, lang, setLang } = useI18n();
    const { user, fetchAuthEntity } = useAuth();
    const [settings, setSettings] = useState<IUserSettings>({
        theme: 'light',
        language: lang,
        twoFactorAuthEnabled: false,
        sendEmailNotifications: true 
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (user?.settings) {
            setSettings({
                theme: user.settings.theme || 'light',
                language: user.settings.language || 'ru',
                twoFactorAuthEnabled: user.settings.twoFactorAuthEnabled || false,
                sendEmailNotifications: user.settings.sendEmailNotifications ?? true 
            });
        }
    }, [user, lang]);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        // @ts-ignore
        const checked = type === 'checkbox' ? e.target.checked : undefined;

        if (type === 'checkbox') {
            setSettings(prev => ({ ...prev, [name]: checked }));
        } else {
            // @ts-ignore
            setSettings(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSaveSettings = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await userService.updateSettings(settings);
            await fetchAuthEntity();
            setLang(settings.language);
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
                            
                            <div className="form-group checkbox-group">
                                <input
                                    type="checkbox"
                                    id="sendEmailNotifications"
                                    name="sendEmailNotifications"
                                    checked={settings.sendEmailNotifications}
                                    onChange={handleChange}
                                />
                                <label htmlFor="sendEmailNotifications">{t('settings.sendEmailNotifications')}</label>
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
                                    disabled
                                />
                                <label htmlFor="twoFactorAuthEnabled">{t('settings.twoFactorAuth')}</label>
                                <small className="help-text">
                                    {t('settings.twoFactorAuthEmployeeHelp')}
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

export default EmployeeSettings;