import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/HomePage.module.css';
import utilStyles from '../styles/Utils.module.css';
const HomePage: FC = () => {
const { t } = useI18n();

return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header />
        <main style={{ flexGrow: 1 }}>
            
            <section className={styles.heroSection}>
                <div className={styles.container}>
                    <h1 className={styles.heroTitle}>
                        Добро пожаловать в <span className={styles.brandName}>BelForms</span>
                    </h1>
                    <p className={styles.heroSubtitle}>
                        Современный инструмент для создания форм, опросов и сбора данных с поддержкой AI.
                    </p>
                    <div className={styles.ctaButtons}>
                        <Link to="/login" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ fontSize: '1.2em', padding: '12px 24px' }}>
                            Начать работу
                        </Link>
                        <Link to="/register-company" className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ fontSize: '1.2em', padding: '12px 24px' }}>
                            Регистрация компании
                        </Link>
                    </div>
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.container}>
                    <h2 className={styles.sectionTitle}>Возможности BelForms</h2>
                    <div className={styles.featuresGrid}>
                        <div className={styles.featureCard}>
                            <div className={styles.featureIcon}><i className="fas fa-magic"></i></div>
                            <h3 className={styles.featureTitle}>AI-Генерация</h3>
                            <p>Создавайте сложные формы за секунды с помощью искусственного интеллекта.</p>
                        </div>
                        <div className={styles.featureCard}>
                            <div className={styles.featureIcon}><i className="fas fa-chart-bar"></i></div>
                            <h3 className={styles.featureTitle}>Аналитика</h3>
                            <p>Подробные графики и экспорт ответов в CSV для глубокого анализа.</p>
                        </div>
                        <div className={styles.featureCard}>
                            <div className={styles.featureIcon}><i className="fas fa-user-shield"></i></div>
                            <h3 className={styles.featureTitle}>Безопасность</h3>
                            <p>Защита персональных данных и соответствие стандартам.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.container}>
                    <h2 className={styles.sectionTitle}>Интуитивный конструктор</h2>
                    <div className={styles.demoContainer}>
                        <div className={styles.demoBuilder}>
                            <div className={styles.demoSidebar}>
                                <div className={styles.demoSidebarItem}></div>
                                <div className={styles.demoSidebarItem}></div>
                                <div className={styles.demoSidebarItem}></div>
                            </div>
                            <div className={styles.demoWorkspace}>
                                <p>Перетащите элементы сюда (Демо)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.container}>
                    <h2 className={styles.sectionTitle}>Видеоинструкция</h2>
                    <div className={styles.videoWrapper}>
                        <video controls poster="">
                            <source src="/video_instruction.mp4" type="video/mp4" />
                            Ваш браузер не поддерживает видео.
                        </video>
                    </div>
                    <a href="#" className={styles.manualLink}>Скачать полное руководство пользователя (PDF)</a>
                </div>
            </section>

        </main>
    </div>
);
};
export default HomePage;
