import React, { FC, useState, useEffect, ChangeEvent, FormEvent } from 'react';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import API from '../api/api';
import { IUser } from '../types';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/Profile.module.css';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';

const EmployeeProfile: FC = () => {
    const { user, loading: authLoading, fetchAuthEntity } = useAuth();
    const { t } = useI18n();
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
    const [avatarUploadLoading, setAvatarUploadLoading] = useState<boolean>(false);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email);
            setAvatarPreviewUrl(user.avatarUrl || null);
        }
    }, [user]);

    const handleUpdateProfile = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const updatePayload: { name?: string, email?: string, password?: string } = {};

            if (name !== (user?.name || '')) {
                updatePayload.name = name;
            }
            if (email !== user?.email) {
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

            if (Object.keys(updatePayload).length === 0 && !avatarFile) {
                setError(t('profile.noChangesDetected'));
                setLoading(false);
                return;
            }

            if (Object.keys(updatePayload).length > 0) {
                await API.put('/users/me', updatePayload);
            }

            if (avatarFile) {
                setAvatarUploadLoading(true);
                const formData = new FormData();
                formData.append('avatar', avatarFile);
                try {
                    const res = await API.put('/users/me/avatar', formData, {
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

    if (authLoading) return <p className={utilStyles.loadingMessage}>{t('common.loadingProfile')}</p>;
    if (!user) return <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{t('profile.userNotFound')}</p>;

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('profile.profile')}</h1>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={utilStyles.sectionHeading}>{t('profile.yourDetails')}</h2>
                        <div className={styles.profileHeader}>
                            <div className={styles.profileAvatarWrapper}>
                                {avatarPreviewUrl ? (
                                    <img src={avatarPreviewUrl} alt="User Avatar" className={styles.profileAvatar} />
                                ) : (
                                    <div className={styles.profileAvatar} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6b46c1', color: 'white'}}>
                                        {user.name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase() || '?'}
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
                                <h3 className={styles.profileName}>{user.name || user.email}</h3>
                                <p className={styles.profileEmail}>{user.email}</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateProfile} className={styles.profileForm}>
                            <div className="form-group">
                                <label htmlFor="name">{t('profile.yourName')}</label>
                                <input
                                    type="text"
                                    id="name"
                                    className="input"
                                    value={name}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                                    placeholder={t('profile.enterYourName')}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">{t('profile.yourEmail')}</label>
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

                            {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                            {success && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{success}</p>}

                            <button type="submit" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} disabled={loading || avatarUploadLoading}>
                                {loading || avatarUploadLoading ? t('common.updating') : t('profile.updateProfile')}
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default EmployeeProfile;
