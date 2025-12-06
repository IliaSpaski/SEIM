import React, { useState, FormEvent, FC } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/Auth.module.css';
import utilStyles from '../styles/Utils.module.css';

const ForgotPassword: FC = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const { t } = useI18n();

    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            const res = await authService.forgotPassword(email);
            setMessage(res.msg); 
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>Восстановление пароля</h2>
            <form onSubmit={onSubmit} className={styles.authForm}>
                <div className="form-group">
                    <label htmlFor="email">{t('auth.email')}:</label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="input"
                        placeholder="Введите ваш email"
                    />
                </div>
                
                {message && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{message}</p>}
                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                
                <button type="submit" disabled={loading} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                    {loading ? t('common.sending') : "Отправить ссылку"}
                </button>
            </form>
            <p className={styles.authPrompt}>
                <Link to="/login" className={styles.authLink}>{t('common.back')}</Link>
            </p>
        </div>
    );
};

export default ForgotPassword;