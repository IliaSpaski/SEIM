import { FC } from 'react';
import Header from '../components/Layout/Header';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/ContactPage.module.css';

const ContactPage: FC = () => {
    const { t } = useI18n();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <main style={{ flexGrow: 1, backgroundColor: 'var(--color-bg-body)' }}>
                <div className={styles.container}>
                    <div className={styles.contactCard}>
                        <h1 className={styles.title}>{t('contacts.title')}</h1>
                        <p className={styles.description}>
                            {t('contacts.description')}
                        </p>

                        <div className={styles.contactDetails}>
                            <a href="mailto:seimtechby@gmail.com" className={styles.contactItem}>
                                <i className={`fas fa-envelope ${styles.icon}`}></i>
                                seimtechby@gmail.com
                            </a>
                            <a href="tel:+375291234567" className={styles.contactItem}>
                                <i className={`fas fa-phone ${styles.icon}`}></i>
                                +375 (44) 519-78-08
                            </a>
                            <div className={styles.contactItem}>
                                <i className={`fas fa-map-marker-alt ${styles.icon}`}></i>
                                {t('contacts.address')}
                            </div>
                        </div>
                        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--color-border)' }}>
                            <h3 style={{ marginBottom: '20px', color: 'var(--color-text-main)' }}>Мы в социальных сетях</h3>
                            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <a href="https://www.instagram.com/belforms.by/" target="_blank" rel="noopener noreferrer"
                                    style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#E1306C', fontSize: '1.2em', fontWeight: 500 }}>
                                    <i className="fab fa-instagram" style={{ fontSize: '1.5em' }}></i> Instagram
                                </a>
                                <a href="https://t.me/belforms" target="_blank" rel="noopener noreferrer"
                                    style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#0088cc', fontSize: '1.2em', fontWeight: 500 }}>
                                    <i className="fab fa-telegram" style={{ fontSize: '1.5em' }}></i> Telegram
                                </a>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--color-text-secondary)', fontSize: '1.2em', cursor: 'not-allowed', opacity: 0.6 }} title="Скоро">
                                    <i className="fab fa-tiktok" style={{ fontSize: '1.5em' }}></i> TikTok
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ContactPage;