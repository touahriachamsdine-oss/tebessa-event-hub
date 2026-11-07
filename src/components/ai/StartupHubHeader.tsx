'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { signOut } from 'next-auth/react';
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppSession } from '@/providers/app-session-provider';

const navItems = [
  {
    href: '/ai',
    labelKey: 'aiNavIdeas',
    activeRoutes: ['/ai', '/startup-ideas', '/domain', '/startup']
  },
  { href: '/browse', labelKey: 'aiNavBrowse', activeRoutes: ['/browse'] },
  { href: '/ai#how', labelKey: 'aiNavHow', activeRoutes: [] },
  { href: '/', labelKey: 'aiNavIncubator', activeRoutes: [] }
];

export function StartupHubHeader() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAppSession();
  const [open, setOpen] = useState(false);
  const isActive = (routes: string[]) =>
    routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

  const handleLogout = async () => {
    await signOut({ redirect: false });
    setOpen(false);
    router.push('/auth/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/ai" className="flex min-w-0 items-baseline gap-2">
          <span className="truncate text-[15px] font-semibold tracking-tight text-ink">
            startup<span className="text-signal">HUB</span>{' '}
            <span className="font-mono text-[12px] font-medium text-ink/50">ai</span>
          </span>
          <span className="hidden text-[9px] font-medium uppercase tracking-[0.18em] text-ink/40 sm:block">
            AI Startup Ideas DZ
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="startupHUB ai">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.activeRoutes) ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-[13px] font-medium transition-colors hover:bg-ink/[0.04] hover:text-ink ${
                isActive(item.activeRoutes) ? 'bg-ink/[0.04] text-ink' : 'text-ink/60'
              }`}
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-0.5 sm:flex">
            <ThemeToggle textOnly />
            <LanguageSwitcher textOnly />
          </div>
          <Link
            href="/ai#ask"
            className="ring-focus hidden h-9 items-center rounded-lg bg-signal px-4 text-[13px] font-medium text-paper transition-colors hover:bg-signal/90 sm:inline-flex"
          >
            {t('aiNavAsk')}
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            {user ? (
              <>
                <Link
                  href="/profile/dashboard"
                  title={user.email}
                  className="max-w-[160px] truncate rounded-lg px-3 py-2 text-[13px] font-medium text-ink/60 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  {user.email}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ring-focus rounded-lg px-3 py-2 text-[13px] font-medium text-ink/60 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="rounded-lg px-3 py-2 text-[13px] font-medium text-ink/60 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  {t('login')}
                </Link>
                <Link
                  href="/auth/register"
                  className="ring-focus inline-flex h-9 items-center rounded-lg border border-ink/15 px-4 text-[13px] font-medium text-ink transition-colors hover:bg-ink/[0.04]"
                >
                  {t('register')}
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={t(open ? 'aiNavClose' : 'aiNavMenu')}
            className="ring-focus inline-flex h-9 items-center rounded-lg px-3 text-[13px] font-medium text-ink/70 transition-colors hover:bg-ink/[0.04] hover:text-ink lg:hidden"
          >
            {t(open ? 'aiNavClose' : 'aiNavMenu')}
          </button>
        </div>
      </div>

      {open && (
        <div className="bg-paper px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col" aria-label="startupHUB ai mobile">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.activeRoutes) ? 'page' : undefined}
                className={`rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors hover:bg-ink/[0.04] hover:text-ink ${
                  isActive(item.activeRoutes) ? 'bg-ink/[0.04] text-ink' : 'text-ink/70'
                }`}
              >
                {t(item.labelKey)}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-1 border-t border-ink/10 pt-3">
            {user ? (
              <>
                <Link
                  href="/profile/dashboard"
                  onClick={() => setOpen(false)}
                  title={user.email}
                  className="truncate rounded-lg px-2.5 py-2.5 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  {user.email}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-2.5 py-2.5 text-start text-sm font-medium text-ink/70 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2.5 py-2.5 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  {t('login')}
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2.5 py-2.5 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                >
                  {t('register')}
                </Link>
              </>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <ThemeToggle textOnly />
              <LanguageSwitcher textOnly />
            </div>
            <Link
              href="/ai#ask"
              onClick={() => setOpen(false)}
              className="ring-focus inline-flex h-9 items-center rounded-lg bg-signal px-4 text-[13px] font-medium text-paper"
            >
              {t('aiNavAsk')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
