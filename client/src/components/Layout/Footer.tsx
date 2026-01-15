import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Layout.module.css';
import sponsorsData from '../../data/sponsors.json';


const Footer: FC = () => {
    const { t } = useI18n();
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.footerContent}>

                <div className={styles.sponsorsBlock}>
                    <span className={styles.sponsorsTitle}>Sponsors</span>
                    <div className={styles.sponsorsList}>
                        {sponsorsData.map((sponsor, index) => (
                            <a
                                key={index}
                                href={sponsor.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.sponsorItem}
                            >
                                {sponsor.name}
                            </a>
                        ))}
                    </div>
                </div>

                <div className={styles.footerLinks}>
                    <Link to="/privacy-policy" className={styles.footerLink}>{t('auth.privacyPolicy')}</Link>
                    <span className={styles.footerLinkDivider}>|</span>
                    <Link to="/terms-of-service" className={styles.footerLink}>{t('auth.termsOfService')}</Link>
                    <span className={styles.footerLinkDivider}>|</span>
                    <Link to="/contacts" className={styles.footerLink}>Обратная связь</Link> {/* Новая ссылка */}
                </div>

                <p>&copy; {currentYear} BelForms. {t('footer.allRightsReserved')}.</p> {/* Замена SEIM на BelForms */}
            </div>
        </footer>
    );
};

export default Footer;