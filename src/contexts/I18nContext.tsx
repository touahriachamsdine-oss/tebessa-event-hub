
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

const SUPPORTED_LANGUAGES = ['en', 'ar', 'fr'] as const;

export type InitialLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const isSupportedLanguage = (value: string | undefined): value is InitialLanguage =>
  !!value && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);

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

export const I18nProvider = ({
  children,
  initialLanguage = 'ar',
  initialTranslations
}: {
  children: ReactNode;
  initialLanguage?: string;
  initialTranslations?: Record<string, string>;
}) => {
  const serverLanguage = isSupportedLanguage(initialLanguage) ? initialLanguage : 'ar';
  const [language, setLanguageState] = useState<string>(serverLanguage);
  const [translations, setTranslations] = useState<Record<string, string>>(
    initialTranslations ?? (ar as Record<string, string>)
  );

  useEffect(() => {
    const storedLanguage = localStorage.getItem('language');
    const cookieLocale = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith('NEXT_LOCALE='))
      ?.split('=')[1];
    const storedPreference = isSupportedLanguage(storedLanguage ?? undefined)
      ? (storedLanguage as InitialLanguage)
      : undefined;
    const cookiePreference = isSupportedLanguage(cookieLocale) ? cookieLocale : undefined;
    // The cookie is what the server rendered with, so it wins during hydration.
    const preferredLanguage = cookiePreference ?? storedPreference ?? serverLanguage;

    setLanguageState(preferredLanguage);
    if (storedLanguage !== preferredLanguage) {
      localStorage.setItem('language', preferredLanguage);
    }
    if (!cookiePreference) {
      document.cookie = `NEXT_LOCALE=${preferredLanguage};path=/;max-age=31536000;SameSite=Lax`;
    }
  }, [serverLanguage]);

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
