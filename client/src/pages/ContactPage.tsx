import React, { FC } from 'react';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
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
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ContactPage;