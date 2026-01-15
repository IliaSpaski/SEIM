import React, { FC } from 'react';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import styles from '../styles/ContactPage.module.css';
import utilStyles from '../styles/Utils.module.css';
const ContactPage: FC = () => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Header />
            <main style={{ flexGrow: 1, backgroundColor: 'var(--color-bg-body)' }}>
                <div className={styles.container}>
                    <div className={styles.contactCard}>
                        <h1 className={styles.title}>Свяжитесь с нами</h1>
                        <p className={styles.description}>
                            Мы всегда рады помочь вам и ответить на ваши вопросы по работе с сервисом BelForms.
                        </p>
                        <div className={styles.contactDetails}>
                            <a href="mailto:seimtechby@gmail.com" className={styles.contactItem}>
                                <i className={`fas fa-envelope ${styles.icon}`}></i>
                                seimtechby@gmail.com
                            </a>
                            <a href="tel:+375291234567" className={styles.contactItem}>
                                <i className={`fas fa-phone ${styles.icon}`}></i>
                                +375 (--) -------
                            </a>
                            <div className={styles.contactItem}>
                                <i className={`fas fa-map-marker-alt ${styles.icon}`}></i>
                                г. Минск, -----
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
export default ContactPage;