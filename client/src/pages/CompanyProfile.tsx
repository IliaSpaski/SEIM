import React, { FC, useState, useEffect, ChangeEvent, FormEvent } from 'react';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import API from '../api/api';
import { ICompany, ICompanySettings } from '../types';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/Profile.module.css';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import { authService } from '../services/authService';


const CompanyProfile: FC = () => {
    const { company, loading: authLoading, fetchAuthEntity, logout } = useAuth();
    const { t, lang, setLang } = useI18n();
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
    const [settings, setSettings] = useState<ICompanySettings>({
        theme: 'light',
        language: lang,
        twoFactorAuthEnabled: false,
    });
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
    const [avatarUploadLoading, setAvatarUploadLoading] = useState<boolean>(false);
    const [qrCode, setQrCode] = useState('');
    const [setupCode, setSetupCode] = useState('');
    const [isSettingUp2fa, setIsSettingUp2fa] = useState(false);

    useEffect(() => {
        if (company) {
            setName(company.name || '');
            setEmail(company.email);
            setAvatarPreviewUrl(company.avatarUrl || null);
            setSettings(company.settings || { theme: 'light', language: lang, twoFactorAuthEnabled: false });
        }
    }, [company, lang]);

    const handleUpdateProfile = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const updatePayload: { name?: string, email?: string, password?: string, settings?: ICompanySettings } = {};

            if (name !== (company?.name || '')) {
                updatePayload.name = name;
            }
            if (email !== company?.email) {
                updatePayload.email = email;
            }

            if (newPassword) {
                if (newPassword !== confirmNewPassword) {
                    setError(t('profile.passwordsDoNotMatch'));
                    setLoading(false);
                    return;
                }
                updatePayload.password = newPassword;
            }

            if (settings && JSON.stringify(settings) !== JSON.stringify(company?.settings)) {
                updatePayload.settings = settings;
            }

            if (Object.keys(updatePayload).length === 0 && !avatarFile) {
                setError(t('profile.noChangesDetected'));
                setLoading(false);
                return;
            }

            if (Object.keys(updatePayload).length > 0) {
                await API.put('/users/company-profile', updatePayload);
            }

            if (avatarFile) {
                setAvatarUploadLoading(true);
                const formData = new FormData();
                formData.append('avatar', avatarFile);
                try {
                    const res = await API.put('/users/company-profile/avatar', formData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });
                    setSuccess(t('profile.avatarUploadSuccess'));
                    setAvatarPreviewUrl(res.data.avatarUrl);
                } catch (avatarError: any) {
                    setError(avatarError.response?.data?.msg || t('profile.avatarUploadError'));
                } finally {
                    setAvatarUploadLoading(false);
                }
            }

            await fetchAuthEntity();
            setLang(settings.language);
            setSuccess(t('profile.profileUpdated'));
            setNewPassword('');
            setConfirmNewPassword('');
            setAvatarFile(null);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('profile.updateProfileError'));
        } finally {
            setLoading(false);
        }
    };

    const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setAvatarFile(file);
            setAvatarPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSettingsChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

        if (type === 'checkbox') {
            setSettings(prev => ({ ...prev, [name]: checked }));
        } else {
            setSettings(prev => ({ ...prev, [name]: value as 'light' | 'dark' | 'ru' | 'be' }));
        }
    };
    const handleToggle2fa = async (e: ChangeEvent<HTMLInputElement>) => {
        const enabled = e.target.checked;
        if (enabled) {
            try {
                const data = await authService.setup2fa();
                setQrCode(data.qrCode);
                setIsSettingUp2fa(true);
            } catch (err) {
                setError('Error initiating 2FA setup');
            }
        } else {
            if (window.confirm(t('settings.confirmDisable2fa'))) {
                try {
                    await authService.disable2fa();
                    setSettings(prev => ({ ...prev, twoFactorAuthEnabled: false }));
                    setSuccess(t('settings.2faDisabled'));
                } catch (err) { setError('Error disabling 2FA'); }
            }
        }
    };

    const confirm2faSetup = async () => {
        try {
            await authService.verify2faSetup(setupCode);
            setSettings(prev => ({ ...prev, twoFactorAuthEnabled: true }));
            setIsSettingUp2fa(false);
            setQrCode('');
            setSetupCode('');
            setSuccess(t('settings.2faEnabled'));
        } catch (err) {
            setError(t('settings.invalidCode'));
        }
    };


    if (authLoading) return <p className={utilStyles.loadingMessage}>{t('common.loadingProfile')}</p>;
    if (!company) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{t('company.companyNotFound')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('company.profile')}</h1>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={utilStyles.sectionHeading}>{t('company.companyDetails')}</h2>
                        <div className={styles.profileHeader}>
                            <div className={styles.profileAvatarWrapper}>
                                {avatarPreviewUrl ? (
                                    <img src={avatarPreviewUrl} alt="Company Avatar" className={styles.profileAvatar} />
                                ) : (
                                    <div className={styles.profileAvatar} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6b46c1', color: 'white' }}>
                                        {company.name?.[0]?.toUpperCase() || company.email[0]?.toUpperCase() || '?'}
                                    </div>
                                )}
                                <label htmlFor="avatar-upload" className={`${utilStyles.button} ${styles.uploadAvatarButton}`} title={t('profile.uploadAvatar')}>
                                    <input
                                        id="avatar-upload"
                                        type="file"
                                        accept="image/*"
                                        className={styles.uploadAvatarInput}
                                        onChange={handleAvatarChange}
                                        disabled={avatarUploadLoading}
                                    />
                                    {avatarUploadLoading ? (
                                        <i className="fas fa-spinner fa-spin"></i>
                                    ) : (
                                        <i className="fas fa-camera"></i>
                                    )}
                                </label>
                            </div>
                            <div className={styles.profileInfo}>
                                <h3 className={styles.profileName}>{company.name || company.email}</h3>
                                <p className={styles.profileEmail}>{company.email}</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateProfile} className={styles.profileForm}>
                            <div className="form-group">
                                <label htmlFor="name">{t('company.companyName')}</label>
                                <input
                                    type="text"
                                    id="name"
                                    className="input"
                                    value={name}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                                    placeholder={t('company.enterCompanyName')}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">{t('company.companyEmail')}</label>
                                <input
                                    type="email"
                                    id="email"
                                    className="input"
                                    value={email}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <h3 className={utilStyles.sectionHeading}>{t('profile.changePassword')}</h3>
                            <div className="form-group">
                                <label htmlFor="newPassword">{t('profile.newPassword')}</label>
                                <input
                                    type="password"
                                    id="newPassword"
                                    className="input"
                                    value={newPassword}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                                    placeholder={t('profile.enterNewPassword')}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="confirmNewPassword">{t('profile.confirmNewPassword')}</label>
                                <input
                                    type="password"
                                    id="confirmNewPassword"
                                    className="input"
                                    value={confirmNewPassword}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setConfirmNewPassword(e.target.value)}
                                    placeholder={t('profile.confirmYourNewPassword')}
                                />
                            </div>

                            <h3 className={utilStyles.sectionHeading}>{t('settings.generalSettings')}</h3>
                            <div className="form-group">
                                <label htmlFor="language">{t('settings.language')}</label>
                                <select
                                    id="language"
                                    name="language"
                                    className="input"
                                    value={settings.language}
                                    onChange={handleSettingsChange}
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
                                    onChange={handleSettingsChange}
                                >
                                    <option value="light">{t('settings.lightMode')}</option>
                                    <option value="dark">{t('settings.darkMode')}</option>
                                </select>
                            </div>

                            <h3 className={utilStyles.sectionHeading}>{t('settings.accountSecurity')}</h3>
                            <div className="form-group checkbox-group">
                                <input
                                    type="checkbox"
                                    id="twoFactorAuthEnabled"
                                    checked={settings.twoFactorAuthEnabled}
                                    onChange={handleToggle2fa}
                                />
                                <label htmlFor="twoFactorAuthEnabled">{t('settings.twoFactorAuth')}</label>
                                <small className="help-text">
                                    {t('settings.twoFactorAuthCompanyHelp')}
                                </small>
                            </div>

                            {isSettingUp2fa && (
                                <div style={{ padding: '20px', border: '1px solid var(--color-border)', borderRadius: '8px', marginTop: '10px' }}>
                                    <h4>{t('settings.setup2faTitle')}</h4>
                                    <p>{t('settings.scanQr')}</p>
                                    <img src={qrCode} alt="QR Code" style={{ display: 'block', margin: '10px 0' }} />
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="Enter 6-digit code"
                                        value={setupCode}
                                        onChange={e => setSetupCode(e.target.value)}
                                        maxLength={6}
                                    />
                                    <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                                        <button type="button" onClick={confirm2faSetup} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>Verify & Enable</button>
                                        <button type="button" onClick={() => setIsSettingUp2fa(false)} className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}>Cancel</button>
                                    </div>
                                </div>
                            )}

                            {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                            {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}

                            <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading || avatarUploadLoading}>
                                {loading || avatarUploadLoading ? t('common.updating') : t('common.saveSettings')}
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default CompanyProfile;
