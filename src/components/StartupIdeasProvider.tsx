'use client';

import React from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { SessionProvider } from 'next-auth/react';
import { AmbientBackground } from '@/components/AmbientBackground';
import { IdeaChatbot } from '@/components/IdeaChatbot';

export function StartupIdeasProvider({
  children,
  messages,
  locale = 'ar',
  plain = false
}: {
  children: React.ReactNode;
  messages?: any;
  locale?: string;
  plain?: boolean;
}) {
  return (
    <NextIntlClientProvider messages={messages} locale={locale} timeZone="Africa/Algiers">
      <SessionProvider>
        <div
          className={`relative min-h-[calc(100vh-140px)] p-2 font-sans text-ink sm:p-6 ${
            plain ? 'ai-plain' : 'rounded-2xl border border-line/40 bg-paper/60 backdrop-blur-sm'
          }`}
          data-startup-ideas="true"
        >
          {!plain && <AmbientBackground />}
          {children}
          <IdeaChatbot plain={plain} />
        </div>
      </SessionProvider>
    </NextIntlClientProvider>
  );
}
