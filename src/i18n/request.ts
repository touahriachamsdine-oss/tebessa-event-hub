import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const [requestedLocale, cookieStore] = await Promise.all([requestLocale, cookies()]);
  const cookieLocale = cookieStore.get('NEXT_LOCALE')?.value;
  const locale =
    cookieLocale && routing.locales.includes(cookieLocale as (typeof routing.locales)[number])
      ? cookieLocale
      : requestedLocale && routing.locales.includes(requestedLocale as (typeof routing.locales)[number])
        ? requestedLocale
        : routing.defaultLocale;

  return {
    locale,
    timeZone: 'Africa/Algiers',
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});