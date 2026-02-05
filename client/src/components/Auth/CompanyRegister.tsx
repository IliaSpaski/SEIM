import React, { useState, ChangeEvent, FormEvent, FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Auth.module.css';
import utilStyles from '../../styles/Utils.module.css';
import API from '../../api/api';

const CompanyRegister: FC = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        password2: '',
        agreedToTerms: false
    });
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { setAuthSuccess } = useAuth();
    const { t } = useI18n();
    const navigate = useNavigate(); 

    const { name, email, password, password2, agreedToTerms } = formData;

    const onChange = (e: ChangeEvent<HTMLInputElement>) =>
        setFormData({ ...formData, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const onInitSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        if (password !== password2) {
            setError(t('auth.passwordMismatch'));
            return;
        }
        if (!agreedToTerms) {
            setError(t('auth.agreeTermsRequired'));
            return;
        }

        setLoading(true);
        try {
            await API.post('/auth/register-company-init', { email, password, name });
            setStep(2);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('auth.companyExists'));
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify Code
    const onVerifySubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await API.post('/auth/register-company-verify', { email, code });
            await setAuthSuccess(res.data.token, 'company');
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.msg || t('settings.invalidCode'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>{t('auth.registerCompany')}</h2>

            {step === 1 ? (
                <form onSubmit={onInitSubmit} className={styles.authForm}>
                    <div className="form-group">
                        <label htmlFor="name">{t('auth.companyName')}:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={name}
                            onChange={onChange}
                            required
                            className="input"
                        />
                    </div>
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
                            minLength={6}
                            className="input"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password2">{t('auth.confirmPassword')}:</label>
                        <input
                            type="password"
                            id="password2"
                            name="password2"
                            value={password2}
                            onChange={onChange}
                            required
                            minLength={6}
                            className="input"
                        />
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
                            <Link to="/privacy-policy" className={`${styles.authLink} ${styles.authLinkRegister}`}>{t('auth.privacyPolicy')}</Link>
                            {t('auth.agreeTermsAnd')}
                            <Link to="/terms-of-service" className={`${styles.authLink} ${styles.authLinkRegister}`}>{t('auth.termsOfService')}</Link>
                            {t('auth.agreeTermsSuffix')}
                        </label>
                    </div>
                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                    <button type="submit" disabled={loading} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                        {loading ? t('common.loading') : t('common.next')}
                    </button>
                </form>
            ) : (
                <form onSubmit={onVerifySubmit} className={styles.authForm}>
                    <p style={{ textAlign: 'center', marginBottom: '20px' }}>
                        Мы отправили код подтверждения на <strong>{email}</strong>.
                    </p>
                    <div className="form-group">
                        <label htmlFor="code">Код подтверждения:</label>
                        <input
                            type="text"
                            id="code"
                            className="input"
                            value={code}
                            onChange={e => setCode(e.target.value)}
                            required
                            placeholder="123456"
                            style={{ fontSize: '1.5em', textAlign: 'center', letterSpacing: '5px' }}
                        />
                    </div>
                    {error && <p className={`${utilStyles.alert} ${utilStyles.alertError}`}>{error}</p>}
                    <button type="submit" disabled={loading} className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}>
                        {loading ? t('common.loading') : t('auth.verify')}
                    </button>
                    <button
                        type="button"
                        onClick={() => setStep(1)}
                        className={`${utilStyles.button} ${utilStyles.buttonSecondary}`}
                        style={{ marginTop: '10px' }}
                    >
                        {t('common.back')}
                    </button>
                </form>
            )}

            <p className={styles.authPrompt}>
                {t('auth.alreadyHaveAccount')} <Link to="/login" className={styles.authLink}>{t('auth.login')}</Link>
            </p>
        </div>
    );
};

export default CompanyRegister;