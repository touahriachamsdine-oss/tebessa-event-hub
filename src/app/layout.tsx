
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Noto_Sans_Arabic } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { I18nProvider } from '@/contexts/I18nContext';
import HtmlUpdaterClient from '@/components/layout/HtmlUpdaterClient';
import FloatingIconsBackground from '@/components/layout/FloatingIconsBackground';
import { AppSessionProvider } from '@/providers/app-session-provider';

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <I18nProvider>
      <html lang="en" dir="ltr">
        <body className={`${geistSans.variable} ${geistMono.variable} ${notoSansArabic.variable} antialiased`}>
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
