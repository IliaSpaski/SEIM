import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/HomePage.module.css';
import utilStyles from '../styles/Utils.module.css';

const HomePage: FC = () => {
    const { t } = useI18n();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <main style={{ flexGrow: 1 }}>
                
                {/* Hero Section */}
                <section className={styles.heroSection}>
                    <div className={styles.container}>
                        <h1 className={styles.heroTitle}>
                            {t('home.welcomeTitle')} <span className={styles.brandName}>{t('home.brandName')}</span>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            {t('home.subtitle')}
                        </p>
                        <div className={styles.ctaButtons}>
                            <Link to="/login" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ fontSize: '1.2em', padding: '12px 24px' }}>
                                {t('home.startWork')}
                            </Link>
                            <Link to="/register-company" className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ fontSize: '1.2em', padding: '12px 24px' }}>
                                {t('home.companyRegistration')}
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className={styles.section}>
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>{t('home.featuresTitle')}</h2>
                        <div className={styles.featuresGrid}>
                            <div className={styles.featureCard}>
                                <div className={styles.featureIcon}><i className="fas fa-magic"></i></div>
                                <h3 className={styles.featureTitle}>{t('home.featureAiTitle')}</h3>
                                <p>{t('home.featureAiDesc')}</p>
                            </div>
                            <div className={styles.featureCard}>
                                <div className={styles.featureIcon}><i className="fas fa-chart-bar"></i></div>
                                <h3 className={styles.featureTitle}>{t('home.featureAnalyticsTitle')}</h3>
                                <p>{t('home.featureAnalyticsDesc')}</p>
                            </div>
                            <div className={styles.featureCard}>
                                <div className={styles.featureIcon}><i className="fas fa-user-shield"></i></div>
                                <h3 className={styles.featureTitle}>{t('home.featureSecurityTitle')}</h3>
                                <p>{t('home.featureSecurityDesc')}</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Demo */}
                <section className={styles.section}>
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>{t('home.builderTitle')}</h2>
                        <div className={styles.demoContainer}>
                            <div className={styles.demoBuilder}>
                                <div className={styles.demoSidebar}>
                                    <div className={styles.demoSidebarItem}></div>
                                    <div className={styles.demoSidebarItem}></div>
                                    <div className={styles.demoSidebarItem}></div>
                                </div>
                                <div className={styles.demoWorkspace}>
                                    <p>{t('home.dragDropDemo')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Video Instruction */}
                <section className={styles.section}>
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>{t('home.videoTitle')}</h2>
                        <div className={styles.videoWrapper}>
                            <video controls poster="/adds.png">
                                <source src="/video_instruction.mp4" type="video/mp4" />
                                {t('home.videoNotSupported')}
                            </video>
                        </div>
                        <a href="#" className={styles.manualLink}>{t('home.downloadManual')}</a>
                    </div>
                </section>

            </main>
            <Footer />
        </div>
    );
};

export default HomePage;