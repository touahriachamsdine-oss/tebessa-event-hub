
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
import { Noto_Sans_Arabic } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { I18nProvider, type InitialLanguage } from '@/contexts/I18nContext';
import HtmlUpdaterClient from '@/components/layout/HtmlUpdaterClient';
import FloatingIconsBackground from '@/components/layout/FloatingIconsBackground';
import { AppSessionProvider } from '@/providers/app-session-provider';
import ar from '@/locales/ar.json';
import fr from '@/locales/fr.json';
import en from '@/locales/en.json';

const LOCALE_MESSAGES: Record<InitialLanguage, Record<string, string>> = {
  ar: ar as Record<string, string>,
  fr: fr as Record<string, string>,
  en: en as Record<string, string>
};

const SUPPORTED_LOCALES: readonly InitialLanguage[] = ['ar', 'fr', 'en'];

function resolveLocale(value: string | undefined): InitialLanguage {
  return value && (SUPPORTED_LOCALES as readonly string[]).includes(value)
    ? (value as InitialLanguage)
    : 'ar';
}

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const notoSansArabic = Noto_Sans_Arabic({
  variable: '--font-noto-sans-arabic',
  subsets: ['arabic'],
  weight: ['400', '500', '700'],
});


export const metadata: Metadata = {
  title: 'Tebessa University Incubator',
  description: 'Your central hub for innovation and events at Tebessa University. Discover, manage, and participate in university events and startup initiatives.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = resolveLocale(cookieStore.get('NEXT_LOCALE')?.value);
  const direction = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <I18nProvider initialLanguage={locale} initialTranslations={LOCALE_MESSAGES[locale]}>
      <html lang={locale} dir={direction}>
        <body
          className={`${geistSans.variable} ${geistMono.variable} ${notoSansArabic.variable} ${locale === 'ar' ? 'rtl-layout' : 'ltr-layout'} antialiased`}
        >
          <HtmlUpdaterClient />
          <AppSessionProvider>
            <FloatingIconsBackground />
            <div className="flex flex-col min-h-screen relative z-0">
              <Header />
              <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
              </main>
              <Footer />
            </div>
            <Toaster />
          </AppSessionProvider>
        </body>
      </html>
    </I18nProvider>
  );
}
