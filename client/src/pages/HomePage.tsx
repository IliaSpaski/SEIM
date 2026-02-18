import React, { FC, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/HomePage.module.css';
import utilStyles from '../styles/Utils.module.css';

type DemoItemType = 'text' | 'choice' | 'date';

interface IDemoElement {
    id: number;
    type: DemoItemType;
    label: string;
}

const HomePage: FC = () => {
    const { t } = useI18n();

    const [demoItems, setDemoItems] = useState<IDemoElement[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragStart = (e: React.DragEvent, type: DemoItemType) => {
        e.dataTransfer.setData('type', type);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const type = e.dataTransfer.getData('type') as DemoItemType;

        if (type) {
            const newItem: IDemoElement = {
                id: Date.now(),
                type,
                label: type === 'text' ? 'Ваше имя?' : type === 'choice' ? 'Выберите вариант' : 'Дата встречи'
            };
            setDemoItems(prev => [...prev, newItem]);
        }
    };

    const renderDemoItem = (item: IDemoElement) => {
        switch (item.type) {
            case 'text':
                return (
                    <div key={item.id} className={styles.demoFormItem}>
                        <span className={styles.demoLabel}>Текст: {item.label}</span>
                        <div className={styles.demoInputMock} />
                    </div>
                );
            case 'choice':
                return (
                    <div key={item.id} className={styles.demoFormItem}>
                        <span className={styles.demoLabel}>Выбор: {item.label}</span>
                        <div className={styles.demoCheckboxMock}><div className={styles.demoCheckboxSquare} /> Вариант 1</div>
                        <div className={styles.demoCheckboxMock}><div className={styles.demoCheckboxSquare} /> Вариант 2</div>
                    </div>
                );
            case 'date':
                return (
                    <div key={item.id} className={styles.demoFormItem}>
                        <span className={styles.demoLabel}>Дата: {item.label}</span>
                        <div className={styles.demoInputMock} style={{ width: '150px' }} />
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <main style={{ flexGrow: 1 }}>

                <section className={styles.heroSection}>
                    <div className={styles.container}>
                        <h1 className={styles.heroTitle}>
                            {t('home.welcomeTitle')} <span className={styles.brandName}>{t('home.brandName')}</span>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            {t('home.subtitle')}
                        </p>
                        <div className={styles.ctaButtons}>
                            <Link to="/login" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ fontSize: '1.1em', padding: '12px 24px' }}>
                                {t('home.startWork')} 
                            </Link>

                            <Link to="/register" className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ fontSize: '1.1em', padding: '12px 24px', backgroundColor: 'var(--color-bg-card)' }}>
                                <i className="fas fa-user" style={{ marginRight: 8 }}></i>
                                {t('home.userRegistration')}
                            </Link>

                            <Link to="/register-company" className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ fontSize: '1.1em', padding: '12px 24px' }}>
                                <i className="fas fa-building" style={{ marginRight: 8 }}></i>
                                {t('home.companyRegistration')}
                            </Link>
                        </div>
                    </div>
                </section>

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

                <section className={styles.section}>
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>{t('home.builderTitle')}</h2>
                        <div className={styles.demoContainer}>
                            <div className={styles.demoBuilder}>
                                <div className={styles.demoSidebar}>
                                    <div
                                        className={styles.demoSidebarItem}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'text')}
                                    >
                                        <i className="fas fa-font"></i> Текст
                                    </div>
                                    <div
                                        className={styles.demoSidebarItem}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'choice')}
                                    >
                                        <i className="fas fa-list-ul"></i> Выбор
                                    </div>
                                    <div
                                        className={styles.demoSidebarItem}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'date')}
                                    >
                                        <i className="fas fa-calendar"></i> Дата
                                    </div>

                                    <div style={{ marginTop: 'auto', fontSize: '0.85em', color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                                        Перетащите элементы вправо &rarr;
                                    </div>
                                </div>

                                <div
                                    className={`${styles.demoWorkspace} ${isDragOver ? styles.dragOver : ''}`}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                >
                                    {demoItems.length === 0 ? (
                                        <div className={styles.demoPlaceholder}>
                                            {t('home.demoPlaceholder')}
                                        </div>
                                    ) : (
                                        <div>
                                            <h3 style={{ borderBottom: '1px solid #ccc', paddingBottom: 10, marginBottom: 20 }}>Черновик формы</h3>
                                            {demoItems.map(item => renderDemoItem(item))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className={styles.section}>
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>{t('home.videoTitle')}</h2>
                        <div className={styles.videoWrapper}>
                            <video controls poster="/video_instruction.png">
                                <source src="/video_instruction.mp4" type="video/mp4" />
                                {t('home.videoNotSupported')}
                            </video>
                        </div>
                        <a href="/Мануал.pdf" className={styles.manualLink}>{t('home.downloadManual')}</a>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default HomePage;

