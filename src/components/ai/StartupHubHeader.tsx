'use client';

import Link from 'next/link';
import { useState } from 'react';
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useTranslation } from '@/hooks/useTranslation';

const navItems = [
  { href: '/startup-ideas', labelKey: 'aiNavIdeas' },
  { href: '/browse', labelKey: 'aiNavBrowse' },
  { href: '#how', labelKey: 'aiNavHow' },
  { href: '/', labelKey: 'aiNavIncubator' }
];

export function StartupHubHeader() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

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
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-ink/60 transition-colors hover:bg-ink/[0.04] hover:text-ink"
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
            href="#ask"
            className="ring-focus hidden h-9 items-center rounded-lg bg-signal px-4 text-[13px] font-medium text-paper transition-colors hover:bg-signal/90 sm:inline-flex"
          >
            {t('aiNavAsk')}
          </Link>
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
                className="rounded-lg px-2.5 py-2.5 text-sm font-medium text-ink/70 transition-colors hover:bg-ink/[0.04] hover:text-ink"
              >
                {t(item.labelKey)}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <ThemeToggle textOnly />
              <LanguageSwitcher textOnly />
            </div>
            <Link
              href="#ask"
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
