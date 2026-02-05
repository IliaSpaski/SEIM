import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import utilStyles from '../../styles/Utils.module.css';

const CookieBanner = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookieConsent');
        if (!consent) {
            setIsVisible(true);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('cookieConsent', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: '#2d3748',
            color: '#ffffff', 
            padding: '15px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '20px',
            zIndex: 1000,
            boxShadow: '0 -2px 10px rgba(0,0,0,0.2)',
            flexWrap: 'wrap'
        }}>
            <p style={{ margin: 0, color: '#ffffff', fontSize: '0.9em' }}>
                Мы используем файлы cookie. Продолжая работу, вы соглашаетесь с 
                <Link to="/privacy-policy" style={{ color: '#63b3ed', marginLeft: '5px' }}>Политикой конфиденциальности</Link>.
            </p>
            <button 
                onClick={handleAccept} 
                className={`${utilStyles.button} ${utilStyles.buttonPrimary}`}
                style={{ padding: '5px 15px', fontSize: '0.9em' }}
            >
                ОК
            </button>
        </div>
    );
};

export default CookieBanner;