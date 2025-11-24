import React, { FC } from 'react';
import Header from '../components/Layout/Header';
import Sidebar from '../components/Layout/Sidebar';
import { useI18n } from '../i18n/i18nContext';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import utilStyles from '../styles/Utils.module.css';

const TermsOfService: FC = () => {
    const { t } = useI18n();
    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContent}>
                <Sidebar />
                <div className={dashboardStyles.dashboardArea}>
                    <h1 className={dashboardStyles.mainTitle}>{t('auth.termsOfService')}</h1>
                    <section className={dashboardStyles.dashboardSection}>
                        <div className={utilStyles.documentContent} dangerouslySetInnerHTML={{ __html: t('termsOfService.fullText') }}></div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;