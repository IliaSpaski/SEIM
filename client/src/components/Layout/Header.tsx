import React, { FC, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Layout.module.css';
import LanguageSwitcher from './LanguageSwitcher';

const Header: FC = () => {
    const { logout, user, company, authEntityType, toggleGuestTheme } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate();

    const [logoClickCount, setLogoClickCount] = useState(0);
    const lastClickTime = useRef(0);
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

    const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        const currentTime = new Date().getTime();
        let newCount;

        if (currentTime - lastClickTime.current < 500) {
            newCount = logoClickCount + 1;
        } else {
            newCount = 1;
        }

        setLogoClickCount(newCount);
        lastClickTime.current = currentTime;

        if (newCount >= 5) {
            e.preventDefault();
            navigate('/about-developer');
            setLogoClickCount(0);
        }
    };
    const toggleMobileMenu = () => {
        document.body.classList.toggle('mobile-menu-open');
    };


    return (
        <header className={styles.header}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
                {(user || company) && (
                    <button className={styles.mobileMenuBtn} onClick={toggleMobileMenu}>
                        <i className="fas fa-bars"></i>
                    </button>
                )}
                <Link to={dashboardLink} className={styles.headerLogoContainer} onClick={handleLogoClick}>
                    <img src="/logo.png" alt="Logo" className={styles.headerAnimatedLogo} />
                    <span className={styles.headerLogo}>BelForms</span>
                </Link>
            </div>

            <div className={styles.headerRightSection}>
                <button onClick={toggleGuestTheme} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }} title={t('common.toggleTheme')}>
                    <i className="fas fa-adjust"></i>
                </button>
                {(user || company) ? (
                    <div className={styles.headerUserInfoWrapper}>
                        <div className={styles.headerUserInfo}>
                            {avatarSrc ? (
                                <img src={avatarSrc} alt="Avatar" className={styles.headerAvatar} />
                            ) : (
                                <div className={styles.headerAvatar} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-primary)', color: 'white' }}>
                                    {displayName[0]?.toUpperCase() || '?'}
                                </div>
                            )}
                            <span className={styles.headerUsername}>{displayName}</span>
                        </div>
                        <LanguageSwitcher />
                        <button onClick={() => logout()} className={styles.headerLogoutButton}>
                            {t('common.logout')}
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <LanguageSwitcher />
                        <Link to="/login" className={styles.headerLogoutButton} style={{ backgroundColor: 'var(--color-primary)', textDecoration: 'none' }}>
                            {t('auth.login')}
                        </Link>
                    </div>
                )}
            </div>
        </header>
    );
};


export default Header;