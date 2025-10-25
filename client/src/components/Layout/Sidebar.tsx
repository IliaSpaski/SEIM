import React, { FC } from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Layout.module.css';

const Sidebar: FC = () => {
    const { t } = useI18n();
    return (
        <aside className={styles.sidebar}>
            <nav>
                <ul className={styles.sidebarNavList}>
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
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;
