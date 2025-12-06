import React, { useState, FormEvent, FC } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useI18n } from '../i18n/i18nContext';
import styles from '../styles/Auth.module.css';
import utilStyles from '../styles/Utils.module.css';

const ResetPassword: FC = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const { t } = useI18n();

    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password !== confirmPassword) {
            setError(t('auth.passwordMismatch'));
            return;
        }

        setLoading(true);
        try {
            if (!token) throw new Error("Token missing");
            await authService.resetPassword(token, password);
            setMessage("Пароль успешно изменен! Перенаправление...");
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('common.error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>Новый пароль</h2>
            <form onSubmit={onSubmit} className={styles.authForm}>
                <div className="form-group">
                    <label htmlFor="password">{t('auth.password')}:</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className="input"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="confirmPassword">{t('auth.confirmPassword')}:</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                        className="input"
                    />
                </div>
                
                {message && <p className={`${utilStyles.alert} ${utilStyles.alertSuccess}`}>{message}</p>}
                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                
                <button type="submit" disabled={loading} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                    {loading ? t('common.saving') : t('common.save')}
                </button>
            </form>
        </div>
    );
};

export default ResetPassword;