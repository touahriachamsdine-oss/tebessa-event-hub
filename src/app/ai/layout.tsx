import React from 'react';
import type { Metadata } from 'next';
import { getLocale, getMessages } from 'next-intl/server';
import { StartupIdeasProvider } from '@/components/StartupIdeasProvider';

export const metadata: Metadata = {
  title: 'startupHUB ai — AI Startup Ideas DZ',
  description:
    'Turn a deep-tech idea into a testable prototype with an AI mentor grounded in the AI Startup Ideas DZ project base.'
};

export default async function AiLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <StartupIdeasProvider messages={messages} locale={locale} plain>
      {children}
    </StartupIdeasProvider>
  );
}
