import { FC } from 'react';
import { useI18n } from '../i18n/i18nContext';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import utilStyles from '../styles/Utils.module.css';
import DOMPurify from 'dompurify';

const TermsOfService: FC = () => {
    const { t } = useI18n();
    return (

        <div className={layoutStyles.mainContentNoSidebar}>
            <div className={dashboardStyles.dashboardArea}>
                <h1 className={dashboardStyles.mainTitle}>{t('auth.termsOfService')}</h1>
                <section className={dashboardStyles.dashboardSection}>
                    <div className={utilStyles.documentContent} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(t('termsOfService.fullText')) }}></div>
                </section>
            </div>
        </div>
    );
};

export default TermsOfService;