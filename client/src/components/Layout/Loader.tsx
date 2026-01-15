import React, { FC } from 'react';
import styles from '../../styles/Loader.module.css';
import { useI18n } from '../../i18n/i18nContext';

const Loader: FC = () => {
    const { t } = useI18n();
    
    return (
        <div className={styles.loaderContainer}>
            <img src="/buffalo.gif" alt="Loading..." className={styles.buffaloGif} />
            <div className={styles.loaderText}>{t('common.loading')}</div>
        </div>
    );
};

export default Loader;