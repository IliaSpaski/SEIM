import React, { useState, ChangeEvent, FormEvent, FC } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/i18nContext';
import styles from '../../styles/Auth.module.css';
import utilStyles from '../../styles/Utils.module.css';

const CompanyRegister: FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        password2: '',
        agreedToTerms: false
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { registerCompany } = useAuth();
    const { t } = useI18n();

    const { name, email, password, password2, agreedToTerms } = formData;

    const onChange = (e: ChangeEvent<HTMLInputElement>) =>
        setFormData({ ...formData, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const onSubmit = async (e: FormEvent) => {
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
            await registerCompany(email, password, name);
        } catch (err: any) {
            setError(err.response?.data?.msg || t('auth.companyExists'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>{t('auth.registerCompany')}</h2>
            <form onSubmit={onSubmit} className={styles.authForm}>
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
                    {loading ? t('common.loading') : t('auth.register')}
                </button>
            </form>
            <p className={styles.authPrompt}>
                {t('auth.alreadyHaveAccount')} <Link to="/login" className={styles.authLink}>{t('auth.login')}</Link>
            </p>
        </div>
    );
};

export default CompanyRegister;
