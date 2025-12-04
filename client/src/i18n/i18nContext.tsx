import React, { createContext, useState, useContext, FC, useCallback, useMemo } from 'react';
import { I18nContextType, Lang, ITranslation } from '../types';
import ruTranslations from '../i18n/locales/ru';
import beTranslations from '../i18n/locales/be';

const translations: { [key in Lang]: ITranslation } = {
    ru: ruTranslations,
    be: beTranslations,
};

const kebabToCamelCase = (str: string): string => {
    return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [lang, setLang] = useState<Lang>((localStorage.getItem('lang') as Lang) || 'ru');

    const t = useCallback((key: string, ...args: any[]): string => {
        const keys = key.split('.');
        let text: string | ITranslation = translations[lang];

        const processedKeys = keys.map((k, index) => {
            // Обработка динамических ключей для Placeholder и Label
            if (index === keys.length - 1) {
                if (k.endsWith('Placeholder')) {
                    const baseKey = k.replace('Placeholder', '');
                    return kebabToCamelCase(baseKey) + 'Placeholder';
                }
                if (k.endsWith('Label')) {
                    const baseKey = k.replace('Label', '');
                    return kebabToCamelCase(baseKey) + 'Label';
                }
            }
            return k;
        });

        for (const k of processedKeys) {
            if (typeof text === 'object' && text !== null && k in text) {
                text = (text as ITranslation)[k];
            } else {
                // Если ключ не найден, пытаемся вернуть ключ или fallback
                text = (ruTranslations as ITranslation)[k] || key;
                break;
            }
        }

        if (typeof text !== 'string') {
            return key;
        }

        if (args.length > 0 && typeof args[0] === 'object') {
            let interpolatedText = text;
            for (const placeholder in args[0]) {
                const value = args[0][placeholder];
                if (React.isValidElement(value)) {
                    return `[Object Object] for key: ${key}, placeholder: ${placeholder}`;
                }
                interpolatedText = interpolatedText.replace(new RegExp(`{{${placeholder}}}`, 'g'), value);
            }
            return interpolatedText;
        }

        return text;
    }, [lang]);

    const memoizedSetLang = useCallback((newLang: Lang) => {
        setLang(newLang);
        localStorage.setItem('lang', newLang);
    }, []);

    const contextValue = useMemo(() => ({
        lang,
        setLang: memoizedSetLang,
        t,
    }), [lang, memoizedSetLang, t]);

    return (
        <I18nContext.Provider value={contextValue}>
            {children}
        </I18nContext.Provider>
    );
};

export const useI18n = () => {
    const context = useContext(I18nContext);
    if (context === undefined) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return context;
};