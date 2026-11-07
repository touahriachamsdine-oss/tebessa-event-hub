import React from 'react';
import { getLocale, getMessages } from 'next-intl/server';
import { StartupIdeasProvider } from '@/components/StartupIdeasProvider';

export default async function StartupIdeasLayout({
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
