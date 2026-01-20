import { FC, useState } from 'react';
import { useI18n } from '../i18n/i18nContext';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';
import utilStyles from '../styles/Utils.module.css';
import styles from '../styles/AboutDeveloper.module.css';

const AboutDeveloper: FC = () => {
    const { t } = useI18n();

    const [crashed, setCrashed] = useState(false);

    if (crashed) {
        throw new Error("Simulated Critical Failure!");
    }

    return (
        <div className={layoutStyles.mainContentNoSidebar}>
            <div className={dashboardStyles.dashboardArea}>
                <h1 className={dashboardStyles.mainTitle}>{t('aboutDeveloper.title')}</h1>

                <section className={dashboardStyles.dashboardSection}>
                    <h2 className={utilStyles.sectionHeading}>{t('aboutDeveloper.infoSectionTitle')}</h2>
                    <div className={styles.developerInfo}>
                        <p><strong>{t('aboutDeveloper.developerName')}:</strong> {t('aboutDeveloper.nameValue')}</p>
                        <p><strong>{t('aboutDeveloper.projectCreated')}:</strong> {t('aboutDeveloper.projectDate')}</p>
                        <p><strong>{t('aboutDeveloper.contactEmail')}:</strong> <a href={`mailto:${t('aboutDeveloper.emailValue')}`}>{t('aboutDeveloper.emailValue')}</a></p>
                        <p><strong>{t('aboutDeveloper.techStack')}:</strong> React, TypeScript, Node.js, Express, MongoDB</p>
                    </div>
                </section>

                <section className={dashboardStyles.dashboardSection}>
                    <h2 className={utilStyles.sectionHeading}>{t('aboutDeveloper.projectDescriptionTitle')}</h2>
                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={utilStyles.sectionHeading}>{t('aboutDeveloper.infoSectionTitle')}</h2>
                        <div className={styles.developerInfo}>
                            <p><strong>{t('aboutDeveloper.developerName')}:</strong> Леонид</p>
                            <p><strong>{t('aboutDeveloper.contactEmail')}:</strong> <a href={`mailto:${t('aboutDeveloper.emailValue')}`}>kuropatov777@gmail.com</a></p>
                            <p><strong>{t('aboutDeveloper.projectDescriptionText')}:</strong> Разработка ИИ</p>
                            <p><strong>{t('aboutDeveloper.techStack')}:</strong> Node.js, Express, MongoDB</p>
                        </div>
                    </section>
                    <section className={dashboardStyles.dashboardSection}>
                        <h2 className={utilStyles.sectionHeading}>{t('aboutDeveloper.infoSectionTitle')}</h2>
                        <div className={styles.developerInfo}>
                            <p><strong>{t('aboutDeveloper.developerName')}:</strong> Владислав</p>
                            <p><strong>{t('aboutDeveloper.contactEmail')}:</strong> <a href={`mailto:${t('aboutDeveloper.emailValue')}`}>763141123v@gmail.com</a></p>
                            <p><strong>{t('aboutDeveloper.projectDescriptionText')}:</strong> Кибербезопасность</p>
                            <p><strong>{t('aboutDeveloper.techStack')}:</strong> ?</p>
                        </div>
                    </section>
                    <button
                        onClick={() => setCrashed(true)}
                        style={{ backgroundColor: '#ff00000c', color: 'white', padding: '10px', margin: '1px', cursor: 'pointer', border: 'none', width: '100%' }}
                    >
                    </button>
                </section>
            </div>
        </div>
    );
};

export default AboutDeveloper;