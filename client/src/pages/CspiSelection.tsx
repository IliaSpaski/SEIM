import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import styles from '../styles/Auth.module.css';
import layoutStyles from '../styles/Layout.module.css';

const CspiSelection: FC = () => {
    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContentNoSidebar} style={{ alignItems: 'center' }}>
                <div className={styles.authContainer} style={{ margin: '0' }}>
                    <h2 className={styles.authTitle}>Вход в систему Института социологии НАН</h2>
                    <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                        Выберите ваше рабочее пространство:
                    </p>
                    
                    <div className={styles.selectionGrid} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <Link to="/cspi/interviewer" className={styles.selectionCard}>
                            <div className={styles.selectionIcon} style={{ color: 'var(--color-primary)' }}>
                                <i className="fas fa-clipboard-check"></i>
                            </div>
                            <div className={styles.selectionTitle}>Рабочее место интервьюера</div>
                            <div className={styles.selectionDesc}>Заполнение стандартизированных опросных листов</div>
                        </Link>

                        <Link to="/cspi/admin" className={styles.selectionCard}>
                            <div className={styles.selectionIcon} style={{ color: 'var(--color-info)' }}>
                                <i className="fas fa-user-shield"></i>
                            </div>
                            <div className={styles.selectionTitle}>Панель управления</div>
                            <div className={styles.selectionDesc}>Управление учетными записями интервьюеров и запуск таргетированных email-рассылок</div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CspiSelection;