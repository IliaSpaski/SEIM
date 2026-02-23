import { FC, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useI18n } from '../../i18n/i18nContext';
import { useAuth } from '../../context/AuthContext';
import styles from '../../styles/Layout.module.css';

const Sidebar: FC = () => {
    const { t } = useI18n();
    const { authEntityType, company } = useAuth();
    const location = useLocation();

    useEffect(() => {
        document.body.classList.remove('mobile-menu-open');
    }, [location]);

    const closeMobileMenu = () => {
        document.body.classList.remove('mobile-menu-open');
    };

    return (
        <>
            <div className={styles.mobileOverlay} onClick={closeMobileMenu}></div>
            <aside className={styles.sidebar}>
                <nav>
                    <ul className={styles.sidebarNavList}>
                        {authEntityType === 'user' && (
                            <>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/dashboard"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('dashboard.myProjects')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/analytics"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('dashboard.analytics')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/ai-assistant"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('formBuilder.aiAssistant')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/settings"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('common.settings')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/profile"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('profile.profile')}
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {authEntityType === 'company' && company && (
                            <>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/company-dashboard"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('company.companyDashboard')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to={`/company/${company._id}/employees`}
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('company.employees')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/analytics"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('dashboard.analytics')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/ai-assistant"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('formBuilder.aiAssistant')}
                                    </NavLink>
                                </li>
                                <li className={styles.sidebarNavItem}>
                                    <NavLink
                                        to="/company-profile"
                                        className={({ isActive }) =>
                                            isActive ? `${styles.sidebarNavLink} ${styles.sidebarNavLinkActive}` : styles.sidebarNavLink
                                        }
                                    >
                                        {t('company.profile')}
                                    </NavLink>
                                </li>
                            </>
                        )}
                    </ul>
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;