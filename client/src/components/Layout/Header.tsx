import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Layout.module.css';
import LanguageSwitcher from './LanguageSwitcher';

const Header: FC = () => {
    const { logout, user, company, authEntityType } = useAuth();
    const { t } = useI18n();

    let displayName = t('common.guest');
    let avatarSrc = '';
    let dashboardLink = '/';

    if (authEntityType === 'user' && user) {
        displayName = user.name || user.email;
        avatarSrc = user.avatarUrl || '';
        dashboardLink = '/dashboard';
    } else if (authEntityType === 'company' && company) {
        displayName = company.name || company.email;
        avatarSrc = company.avatarUrl || '';
        dashboardLink = '/company-dashboard';
    }

    return (
        <header className={styles.header}>
            <div>
                <Link to={dashboardLink} className={styles.headerLogo}>
                    SEIM
                </Link>
            </div>
            <div className={styles.headerRightSection}>
                {(user || company) && (
                    <div className={styles.headerUserInfoWrapper}>
                        <div className={styles.headerUserInfo}>
                            {avatarSrc ? (
                                <img src={avatarSrc} alt="Avatar" className={styles.headerAvatar} />
                            ) : (
                                <div className={styles.headerAvatar} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#6b46c1', color: 'white'}}>
                                    {displayName[0]?.toUpperCase() || '?'}
                                </div>
                            )}
                            <span className={styles.headerUsername}>{displayName}</span>
                        </div>
                        <LanguageSwitcher />
                    </div>
                )}
                <button onClick={logout} className={styles.headerLogoutButton}>
                    {t('common.logout')}
                </button>
            </div>
        </header>
    );
};

export default Header;
