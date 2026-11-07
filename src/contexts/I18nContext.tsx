
"use client";

import type { ReactNode } from 'react';
import React, { createContext, useState, useEffect, useCallback } from 'react';
import ar from '@/locales/ar.json';

interface I18nContextType {
  language: string;
  setLanguage: (language: string) => void;
  translations: Record<string, string>;
  t: (key: string, params?: Record<string, string | number>) => string;
}

export const I18nContext = createContext<I18nContextType | undefined>(undefined);

const loadTranslations = async (language: string): Promise<Record<string, string>> => {
  try {
    const module = await import(`@/locales/${language}.json`);
    return module.default;
  } catch (error) {
    console.warn(`Could not load translations for language: ${language}. Falling back to English.`);
    const fallbackModule = await import(`@/locales/en.json`);
    return fallbackModule.default;
  }
};

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<string>('ar');
  const [translations, setTranslations] = useState<Record<string, string>>(ar as Record<string, string>);

  useEffect(() => {
    const storedLanguage = localStorage.getItem('language');
    const cookieLocale = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith('NEXT_LOCALE='))
      ?.split('=')[1];
    const storedPreference =
      storedLanguage && ['en', 'ar', 'fr'].includes(storedLanguage)
        ? storedLanguage
        : undefined;
    const cookiePreference =
      cookieLocale && ['en', 'ar', 'fr'].includes(cookieLocale) ? cookieLocale : undefined;
    const preferredLanguage = storedPreference ?? cookiePreference ?? 'ar';

    setLanguageState(preferredLanguage);
    if (storedLanguage === preferredLanguage && cookieLocale !== preferredLanguage) {
      document.cookie = `NEXT_LOCALE=${preferredLanguage};path=/;max-age=31536000;SameSite=Lax`;
      window.location.reload();
    }
  }, []);

  useEffect(() => {
    loadTranslations(language).then(setTranslations);
  }, [language]);

  const setLanguage = useCallback((lang: string) => {
    if (['en', 'ar', 'fr'].includes(lang)) {
      setLanguageState(lang);
      localStorage.setItem('language', lang);
    }
  }, []);

  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    let translation = translations[key] || key;
    if (params) {
      Object.keys(params).forEach(paramKey => {
        const regex = new RegExp(`{{${paramKey}}}`, 'g');
        translation = translation.replace(regex, String(params[paramKey]));
      });
    }
    return translation;
  }, [translations]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, translations, t }}>
      {children}
    </I18nContext.Provider>
  );
};
