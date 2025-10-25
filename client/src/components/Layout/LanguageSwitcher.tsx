import React, { FC } from 'react';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Layout.module.css';

const LanguageSwitcher: FC = () => {
    const { lang, setLang } = useI18n();
    return (
        <div className={styles.languageSwitcher}>
            <button onClick={() => setLang('ru')} className={lang === 'ru' ? styles.active : ''}>RU</button>
            <button onClick={() => setLang('be')} className={lang === 'be' ? styles.active : ''}>BE</button>
        </div>
    );
};

export default LanguageSwitcher;
