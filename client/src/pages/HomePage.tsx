import React, { FC, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Layout/Header';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/HomePage.module.css';
import utilStyles from '../styles/Utils.module.css';
import publicFormStyles from '../styles/PublicFormView.module.css';
import questionEditorStyles from '../styles/QuestionEditor.module.css';

type DemoItemType = 'short-text' | 'long-text' | 'single-choice' | 'multiple-choice' | 'scale' | 'date';

interface IDemoElement {
    id: number;
    type: DemoItemType;
    label: string;
}

const HomePage: FC = () => {
    const { t } = useI18n();

    // Зададим пару вопросов по умолчанию, чтобы демо не было пустым при загрузке
    const [demoItems, setDemoItems] = useState<IDemoElement[]>([
        { id: 1, type: 'short-text', label: 'Как к вам обращаться?' },
        { id: 2, type: 'scale', label: 'Оцените удобство сервиса' }
    ]);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragStart = (e: React.DragEvent, type: DemoItemType) => {
        e.dataTransfer.setData('type', type);
        e.dataTransfer.effectAllowed = 'copy';
    };

    const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(true); };
    const handleDragLeave = () => { setIsDragOver(false); };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const type = e.dataTransfer.getData('type') as DemoItemType;
        if (type) {
            const labels: Record<string, string> = {
                'short-text': 'Ваш ответ (кратко)',
                'long-text': 'Расскажите подробнее',
                'single-choice': 'Выберите один вариант',
                'multiple-choice': 'Выберите несколько вариантов',
                'scale': 'Насколько вы согласны?',
                'date': 'Укажите дату'
            };
            const newItem: IDemoElement = { id: Date.now(), type, label: labels[type] || 'Новый вопрос' };
            setDemoItems(prev => [...prev, newItem]);
        }
    };

    const renderBuilderItem = (item: IDemoElement) => {
        return (
            <div key={item.id} className={questionEditorStyles.questionEditorWrapper} style={{ cursor: 'default', pointerEvents: 'none' }}>
                <div className={questionEditorStyles.questionEditor}>
                    <input className={questionEditorStyles.questionInputMain} value={item.label} readOnly style={{ borderBottom: '1px solid var(--color-border)' }} />

                    {item.type === 'short-text' && <div style={{ borderBottom: '1px dotted var(--color-border)', padding: '8px 0', color: 'var(--color-text-secondary)' }}>Короткий текст</div>}
                    {item.type === 'long-text' && <div style={{ borderBottom: '1px dotted var(--color-border)', padding: '8px 0', color: 'var(--color-text-secondary)' }}>Длинный текст</div>}
                    {item.type === 'single-choice' && (
                        <div>
                            <div className={questionEditorStyles.questionEditorOptionContainer}><input type="radio" disabled /> <span style={{ marginLeft: 8 }}>Вариант 1</span></div>
                            <div className={questionEditorStyles.questionEditorOptionContainer}><input type="radio" disabled /> <span style={{ marginLeft: 8 }}>Вариант 2</span></div>
                        </div>
                    )}
                    {item.type === 'multiple-choice' && (
                        <div>
                            <div className={questionEditorStyles.questionEditorOptionContainer}><input type="checkbox" disabled /> <span style={{ marginLeft: 8 }}>Вариант 1</span></div>
                            <div className={questionEditorStyles.questionEditorOptionContainer}><input type="checkbox" disabled /> <span style={{ marginLeft: 8 }}>Вариант 2</span></div>
                        </div>
                    )}
                    {item.type === 'date' && <input type="date" className="input" disabled />}
                    {item.type === 'scale' && (
                        <div className={questionEditorStyles.questionEditorScaleRangePreview}>
                            <span>1</span><div style={{ flexGrow: 1, margin: '0 10px', borderBottom: '2px solid var(--color-border)' }}></div><span>5</span>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // --- РЕНДЕР ДЛЯ РЕСПОНДЕНТА (Точная копия публичной формы) ---
    const renderRespondentItem = (item: IDemoElement) => {
        return (
            <div key={item.id} className={publicFormStyles.publicFormQuestionBlock} style={{ animation: 'fadeInScale 0.3s ease-out' }}>
                <h4 className={publicFormStyles.publicFormQuestionText}>{item.label}</h4>

                {item.type === 'short-text' && <input type="text" className="input" placeholder="Ваш ответ..." readOnly />}
                {item.type === 'long-text' && <textarea className="textarea" rows={2} placeholder="Ваш развернутый ответ..." readOnly />}
                {item.type === 'single-choice' && (
                    <div>
                        <div className={publicFormStyles.publicFormOptionItem}><input type="radio" readOnly /> <label>Вариант 1</label></div>
                        <div className={publicFormStyles.publicFormOptionItem}><input type="radio" readOnly /> <label>Вариант 2</label></div>
                    </div>
                )}
                {item.type === 'multiple-choice' && (
                    <div>
                        <div className={publicFormStyles.publicFormOptionItem}><input type="checkbox" readOnly /> <label>Вариант 1</label></div>
                        <div className={publicFormStyles.publicFormOptionItem}><input type="checkbox" readOnly /> <label>Вариант 2</label></div>
                    </div>
                )}
                {item.type === 'date' && <input type="date" className="input" readOnly />}
                {item.type === 'scale' && (
                    <div className={publicFormStyles.publicFormScaleContainer}>
                        <label className={publicFormStyles.scaleRangeLabel}>
                            <span>1</span>
                            <input type="range" min={1} max={5} defaultValue={3} className={publicFormStyles.scaleRangeInput} />
                            <span>5</span>
                        </label>
                    </div>
                )}
            </div>
        );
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
                        <p className={styles.heroSubtitle}>{t('home.subtitle')}</p>

                        <div className={styles.ctaButtons}>
                            <Link to="/login" className={`${utilStyles.button} ${utilStyles.buttonPrimary}`} style={{ fontSize: '1.1em', padding: '14px 32px' }}>
                                Войти
                            </Link>
                            <Link to="/register-select" className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ fontSize: '1.1em', padding: '14px 32px', backgroundColor: 'var(--color-bg-card)' }}>
                                Зарегистрироваться
                            </Link>
                        </div>
                    </div>
                </section>

                <section className={styles.section} style={{ backgroundColor: 'var(--color-bg-medium)' }}>
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>Специальный модуль для института социологии</h2>
                        <p style={{ textAlign: 'center', marginBottom: '40px', fontSize: '1.1em', color: 'var(--color-text-secondary)', maxWidth: '700px', margin: '0 auto 40px' }}>
                            Изолированное защищенное пространство для сбора данных, управления базой респондентов и проведения таргетированных опросов.
                        </p>

                        <div className={styles.featuresGrid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', maxWidth: '800px', margin: '0 auto' }}>

                            <Link to="/cspi/interviewer" className={styles.featureCard} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column' }}>
                                <div className={styles.featureIcon} style={{ color: 'var(--color-primary)' }}>
                                    <i className="fas fa-clipboard-check"></i>
                                </div>
                                <h3 className={styles.featureTitle}>Рабочее место интервьюера</h3>
                                <p style={{ color: 'var(--color-text-secondary)', flexGrow: 1 }}>
                                    Безопасный ввод данных респондентов и заполнение стандартизированных опросных листов в реальном времени.
                                </p>
                                <span className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ marginTop: '15px' }}>
                                    Войти в систему
                                </span>
                            </Link>

                            <Link to="/cspi/admin" className={styles.featureCard} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column' }}>
                                <div className={styles.featureIcon} style={{ color: 'var(--color-info)' }}>
                                    <i className="fas fa-user-shield"></i>
                                </div>
                                <h3 className={styles.featureTitle}>Панель управления</h3>
                                <p style={{ color: 'var(--color-text-secondary)', flexGrow: 1 }}>
                                    Аналитика базы данных, управление учетными записями интервьюеров и запуск таргетированных email-рассылок.
                                </p>
                                <span className={`${utilStyles.button} ${utilStyles.buttonSecondary}`} style={{ marginTop: '15px' }}>
                                    Управление
                                </span>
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
                    <div className={styles.containerForm}>
                        <h2 className={styles.sectionTitle}>Как это работает</h2>
                        <p style={{ textAlign: 'center', marginBottom: '30px', color: 'var(--color-text-secondary)' }}>Соберите форму слева, и она моментально появится для респондентов справа.</p>

                        <div className={styles.demoDualContainer}>

                            <div className={styles.demoBuilderSide}>
                                <div className={styles.demoSidebar}>
                                    <div className={styles.demoSidebarItem} draggable onDragStart={(e) => handleDragStart(e, 'short-text')}><i className="fas fa-font"></i> Краткий текст</div>
                                    <div className={styles.demoSidebarItem} draggable onDragStart={(e) => handleDragStart(e, 'long-text')}><i className="fas fa-align-left"></i> Абзац</div>
                                    <div className={styles.demoSidebarItem} draggable onDragStart={(e) => handleDragStart(e, 'single-choice')}><i className="fas fa-dot-circle"></i> Один из списка</div>
                                    <div className={styles.demoSidebarItem} draggable onDragStart={(e) => handleDragStart(e, 'multiple-choice')}><i className="fas fa-check-square"></i> Несколько</div>
                                    <div className={styles.demoSidebarItem} draggable onDragStart={(e) => handleDragStart(e, 'scale')}><i className="fas fa-arrows-alt-h"></i> Шкала</div>
                                    <div className={styles.demoSidebarItem} draggable onDragStart={(e) => handleDragStart(e, 'date')}><i className="fas fa-calendar"></i> Дата</div>
                                </div>

                                <div className={`${styles.demoWorkspace} ${isDragOver ? styles.dragOver : ''}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                                    <div style={{ textAlign: 'center', marginBottom: '10px', fontSize: '0.9em', color: 'var(--color-primary)', fontWeight: 'bold' }}>
                                        <i className="fas fa-tools"></i> Режим Создателя
                                    </div>
                                    {demoItems.length === 0 ? (
                                        <div className={styles.demoPlaceholder}>{t('home.demoPlaceholder')}</div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                            {demoItems.map(item => renderBuilderItem(item))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className={styles.demoRespondentSide}>
                                <div style={{ textAlign: 'center', marginBottom: '10px', fontSize: '0.9em', color: 'var(--color-success)', fontWeight: 'bold' }}>
                                    <i className="fas fa-eye"></i> Как видит Респондент
                                </div>
                                <div className={publicFormStyles.publicFormContainer} style={{ margin: 0, width: '100%', pointerEvents: 'none' }}>
                                    <h2 className={publicFormStyles.publicFormTitle} style={{ fontSize: '1.8em' }}>Тестовая форма</h2>
                                    <div className={publicFormStyles.publicForm}>
                                        {demoItems.length === 0 ? (
                                            <p style={{ textAlign: 'center', color: 'var(--color-text-light)' }}>Форма пуста</p>
                                        ) : (
                                            demoItems.map(item => renderRespondentItem(item))
                                        )}
                                        <div className={`${utilStyles.button} ${utilStyles.buttonPrimary} ${publicFormStyles.publicFormSubmitButton}`}>
                                            Отправить
                                        </div>
                                    </div>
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

