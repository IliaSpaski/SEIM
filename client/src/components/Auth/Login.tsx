import { useState, ChangeEvent, FormEvent, FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18nContext';
import { authService } from '../../services/authService';
import styles from '../../styles/Auth.module.css';
import utilStyles from '../../styles/Utils.module.css';

const Login: FC = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        agreedToTerms: false
    });

    const [step, setStep] = useState<1 | 2>(1);
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [tempAuthData, setTempAuthData] = useState<{ tempId: string, role: string } | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { setAuthSuccess } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate();

    const { email, password, agreedToTerms } = formData;

    const onChange = (e: ChangeEvent<HTMLInputElement>) =>
        setFormData({ ...formData, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const onSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (step === 1) {
                if (!agreedToTerms) {
                    setError(t('auth.agreeTermsRequired'));
                    setLoading(false);
                    return;
                }

                const data = await authService.login(email, password);

                if (data.require2fa) {
                    setTempAuthData({ tempId: data.tempId, role: data.role });
                    setStep(2);
                    setLoading(false);
                } else {
                    await setAuthSuccess(data.token, data.authEntityType);

                    if (data.authEntityType === 'user') {
                        navigate('/dashboard');
                    } else {
                        navigate('/company-dashboard');
                    }
                }
            } else {
                if (!tempAuthData) {
                    setError('Session error. Please restart login.');
                    setStep(1);
                    setLoading(false);
                    return;
                }

                const data = await authService.verify2faLogin(tempAuthData.tempId, tempAuthData.role, twoFactorCode);

                await setAuthSuccess(data.token, data.authEntityType);

                if (data.authEntityType === 'user') {
                    navigate('/dashboard');
                } else {
                    navigate('/company-dashboard');
                }
            }
        } catch (err: any) {
            console.error("Login error:", err);
            if (err.response?.status === 423) {
                setError(err.response?.data?.msg || t('auth.accountLocked', { timeLeft: '...' }));
            } else {
                setError(err.response?.data?.msg || t('auth.invalidCredentials'));
            }
            setLoading(false);
        }
    };

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>
                {step === 1 ? t('auth.login') : t('auth.twoFactorTitle')}
            </h2>

            <form onSubmit={onSubmit} className={styles.authForm}>

                {step === 1 && (
                    <>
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
                    </>
                )}

                {step === 2 && (
                    <div className="form-group">
                        <label htmlFor="2fa">{t('auth.enter2faCode')}:</label>
                        <input
                            type="text"
                            id="2fa"
                            className="input"
                            value={twoFactorCode}
                            onChange={e => setTwoFactorCode(e.target.value)}
                            autoFocus
                            maxLength={6}
                            placeholder="123456"
                            style={{ fontSize: '1.5em', textAlign: 'center', letterSpacing: '5px' }}
                        />
                    </div>
                )}

                {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}

                <button type="submit" disabled={loading} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                    {loading ? t('common.loading') : (step === 1 ? t('auth.login') : t('auth.verify'))}
                </button>

                {step === 2 && (
                    <button
                        type="button"
                        onClick={() => { setStep(1); setError(''); }}
                        className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}
                        style={{ marginTop: '10px' }}
                    >
                        {t('common.cancel')}
                    </button>
                )}
            </form>

            {step === 1 && (
                <p className={styles.authPrompt}>
                    {t('auth.noAccount')}
                    <Link to="/register-select" className={`${styles.authLink} ${styles.authLinkRegister}`}> 
                        {t('auth.register')}
                    </Link>
                </p>
            )}
        </div>
    );
};

export default Login;