import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/Auth.module.css';

const RegisterSelection: FC = () => {
    const { t } = useI18n();

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>{t('auth.selectAccountType')}</h2>
            
            <div className={styles.selectionGrid}>
                <Link to="/register" className={styles.selectionCard}>
                    <div className={styles.selectionIcon}>
                        <i className="fas fa-user"></i>
                    </div>
                    <div className={styles.selectionTitle}>{t('auth.individual')}</div>
                    <div className={styles.selectionDesc}>{t('auth.individualDesc')}</div>
                </Link>

                <Link to="/register-company" className={styles.selectionCard}>
                    <div className={styles.selectionIcon}>
                        <i className="fas fa-building"></i>
                    </div>
                    <div className={styles.selectionTitle}>{t('auth.company')}</div>
                    <div className={styles.selectionDesc}>{t('auth.companyDesc')}</div>
                </Link>
            </div>

            <p className={styles.authPrompt}>
                {t('auth.alreadyHaveAccount')} <Link to="/login" className={styles.authLink}>{t('auth.login')}</Link>
            </p>
        </div>
    );
};

export default RegisterSelection;