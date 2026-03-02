import { FC, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Layout.module.css';
import API from '../../api/api';

interface IFooterSponsor {
    name: string;
    url: string;
}

const Footer: FC = () => {
    const { t } = useI18n();
    const currentYear = new Date().getFullYear();
    const [sponsors, setSponsors] = useState<IFooterSponsor[]>([]);

    useEffect(() => {
        const fetchSponsors = async () => {
            try {
                const res = await API.get('/public/forms/sponsors');
                setSponsors(res.data);
            } catch (err) {
                console.error("Failed to load sponsors", err);
            }
        };
        fetchSponsors();
    }, []);

    return (
        <footer className={styles.footer}>
            <div className={styles.footerContent}>

                {sponsors.length > 0 && (
                    <div className={styles.sponsorsBlock}>
                        <span className={styles.sponsorsTitle}>Sponsors</span>
                        <div className={styles.sponsorsList}>
                            {sponsors.map((sponsor, index) => (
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
                )}

                <div className={styles.footerLinks}>
                    <Link to="/privacy-policy" className={styles.footerLink}>{t('auth.privacyPolicy')}</Link>
                    <span className={styles.footerLinkDivider}>|</span>
                    <Link to="/terms-of-service" className={styles.footerLink}>{t('auth.termsOfService')}</Link>
                    <span className={styles.footerLinkDivider}>|</span>
                    <Link to="/tech-docs" className={styles.footerLink}>{t('footer.techDocs')}</Link>
                    <span className={styles.footerLinkDivider}>|</span>
                    <Link to="/contacts" className={styles.footerLink}>Обратная связь</Link>
                </div>

                <p>
                    &copy; {currentYear}{' '}
                    <Link to="/" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 'bold' }}>BelForms</Link>
                    . {t('footer.allRightsReserved')}.
                </p>
            </div>
        </footer>
    );
};

export default Footer;