import React, { FC } from 'react';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import { useI18n } from '../i18n/i18nContext';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import utilStyles from '../styles/Utils.module.css';
import styles from '../styles/AboutDeveloper.module.css';

const AboutDeveloper: FC = () => {
    const { t } = useI18n();

    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('aboutDeveloper.title')}</h1>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={utilStyles.sectionHeading}>{t('aboutDeveloper.infoSectionTitle')}</h2>
                        <div className={styles.developerInfo}>
                            <p><strong>{t('aboutDeveloper.developerName')}:</strong> {t('aboutDeveloper.nameValue')}</p>
                            <p><strong>{t('aboutDeveloper.projectCreated')}:</strong> {t('aboutDeveloper.projectDate')}</p>
                            <p><strong>{t('aboutDeveloper.contactEmail')}:</strong> <a href="mailto:support@seim.com">{t('aboutDeveloper.emailValue')}</a></p>
                            <p><strong>{t('aboutDeveloper.techStack')}:</strong> React, TypeScript, Node.js, Express, MongoDB</p>
                        </div>
                    </section>

                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={utilStyles.sectionHeading}>{t('aboutDeveloper.projectDescriptionTitle')}</h2>
                        <p className={styles.projectDescriptionText}>
                            {t('aboutDeveloper.projectDescriptionText')}
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default AboutDeveloper;