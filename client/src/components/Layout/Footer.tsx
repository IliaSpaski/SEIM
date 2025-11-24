import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Layout.module.css';

const Footer: FC = () => {
    const { t } = useI18n();
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.footerContent}>
                <p>&copy; {currentYear} {t('footer.companyName')}. {t('footer.allRightsReserved')}.</p>
                <div className={styles.footerLinks}>
                    <Link to="/privacy-policy" className={styles.footerLink}>{t('auth.privacyPolicy')}</Link>
                    <span className={styles.footerLinkDivider}>|</span>
                    <Link to="/terms-of-service" className={styles.footerLink}>{t('auth.termsOfService')}</Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;