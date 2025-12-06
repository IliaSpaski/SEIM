import React, { useState, ChangeEvent, FormEvent, FC } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Auth.module.css';
import utilStyles from '../../styles/Utils.module.css';

const Login: FC = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        agreedToTerms: false
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const { t } = useI18n();

    const [crashed, setCrashed] = useState(false);

    if (crashed) {
        throw new Error("Simulated Critical Failure!");
    }

    const { email, password, agreedToTerms } = formData;

    const onChange = (e: ChangeEvent<HTMLInputElement>) =>
        setFormData({ ...formData, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        if (!agreedToTerms) {
            setError(t('auth.agreeTermsRequired'));
            return;
        }
        setLoading(true);
        try {
            await login(email, password);
        } catch (err: any) {
            if (err.response?.status === 423) {
                setError(err.response?.data?.msg || t('auth.accountLocked', { timeLeft: '...' }));
            } else {
                setError(err.response?.data?.msg || t('auth.invalidCredentials'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>{t('auth.login')}</h2>
            <form onSubmit={onSubmit} className={styles.authForm}>
                <div className="form-group">
                    <label htmlFor="email">{t('auth.email')}:</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={email}
                        onChange={onChange}
                        required
                        className="input"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">{t('auth.password')}:</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={password}
                        onChange={onChange}
                        required
                        className="input"
                    />
                </div>
                <div style={{ textAlign: 'right', marginTop: '-10px', marginBottom: '10px' }}>
                    <Link to="/forgot-password" style={{ fontSize: '0.9em', color: 'var(--color-primary)' }}>
                        Забыли пароль?
                    </Link>
                </div>
                <div className="checkbox-group">
                    <input
                        type="checkbox"
                        id="agreedToTerms"
                        name="agreedToTerms"
                        checked={agreedToTerms}
                        onChange={onChange}
                    />
                    <label htmlFor="agreedToTerms">
                        {t('auth.agreeTermsPrefix')}
                        <Link to="/privacy-policy" className={styles.authLink}>{t('auth.privacyPolicy')}</Link>
                        {t('auth.agreeTermsAnd')}
                        <Link to="/terms-of-service" className={styles.authLink}>{t('auth.termsOfService')}</Link>
                        {t('auth.agreeTermsSuffix')}
                    </label>
                </div>
                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                <button type="submit" disabled={loading} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                    {loading ? t('common.loading') : t('auth.login')}
                </button>
                 <button
                            onClick={() => setCrashed(true)}
                            style={{ backgroundColor: '#ffffff', color: 'white', padding: '0px', margin: '-15px', cursor: 'pointer', border: 'none', width: '10%' }}
                        >
                            CRASH APP
                        </button>
            </form>
            <p className={styles.authPrompt}>
                {t('auth.noCompanyAccount')} <Link to="/register-company" className={`${styles.authLink} ${styles.authLinkRegister}`}>{t('auth.registerCompany')}</Link>
            </p>
        </div>
    );
};

export default Login;