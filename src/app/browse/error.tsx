'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';

export default function BrowseError({
  error,
  retry
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const t = useTranslations('Browse');

  useEffect(() => {
    console.error('Browse page failed to load:', error);
  }, [error]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6" role="alert">
      <h1 className="text-2xl font-semibold text-ink">{t('loadErrorTitle')}</h1>
      <p className="mx-auto mt-2 max-w-xl text-sm text-ink/60">{t('loadErrorText')}</p>
      <button
        className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        onClick={() => retry()}
        type="button"
      >
        {t('retry')}
      </button>
    </section>
  );
}
