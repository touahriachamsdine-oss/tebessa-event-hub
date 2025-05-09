
"use client";

import { useTranslation } from '@/hooks/useTranslation';
import React, { useEffect } from 'react';

export default function HtmlUpdaterClient() {
  const { language } = useTranslation();

  useEffect(() => {
    if (typeof window !== 'undefined' && document && document.documentElement) {
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
    // Optional: Add a class to body for more specific RTL styling if needed via globals.css
    if (typeof window !== 'undefined' && document && document.body) {
        if (language === 'ar') {
            document.body.classList.add('rtl-layout');
            document.body.classList.remove('ltr-layout');
        } else {
            document.body.classList.add('ltr-layout');
            document.body.classList.remove('rtl-layout');
        }
    }
  }, [language]);

  return null; // This component does not render anything visible
}
