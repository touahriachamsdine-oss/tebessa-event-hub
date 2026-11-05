'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

export function AiStudioHero() {
  const t = useTranslations('AiHome');
  const [prompt, setPrompt] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const ask = (value: string) => {
    const text = value.trim();
    if (!text) return;
    window.dispatchEvent(
      new CustomEvent('startup-hub:ask', { detail: { prompt: text } })
    );
    setPrompt('');
    inputRef.current?.focus();
  };

  const starters = [
    t('starters.agriculture'),
    t('starters.fintech'),
    t('starters.health'),
    t('starters.waste')
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="grid gap-10 py-4 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-6">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              startup<span className="text-signal">HUB</span>{' '}
              <span className="font-mono text-[13px] font-medium text-ink/55">ai</span>
            </span>
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-ink/50">
              {t('brandLine')}
            </span>
          </div>

          <h1 className="mt-6 max-w-2xl text-[34px] font-semibold leading-[1.08] tracking-tight text-ink sm:text-[46px]">
            {t('heroTitle')} <span className="text-signal">{t('heroHighlight')}</span>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-7 text-ink/70 sm:text-base">
            {t('heroSubtitle')}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-ink/55">
            <span>{t('badges.mvp')}</span>
            <span aria-hidden className="text-ink/25">
              •
            </span>
            <span>{t('badges.validation')}</span>
            <span aria-hidden className="text-ink/25">
              •
            </span>
            <span>{t('badges.algeria')}</span>
          </div>
        </div>

        <div id="ask" className="scroll-mt-24">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(prompt);
            }}
            className="rounded-2xl bg-surface p-4 sm:p-5"
          >
            <label
              htmlFor="ai-ask"
              className="text-sm font-semibold tracking-tight text-ink"
            >
              {t('composerLabel')}
            </label>

            <textarea
              ref={inputRef}
              id="ai-ask"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value.slice(0, 2000))}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  ask(prompt);
                }
              }}
              rows={4}
              dir="auto"
              placeholder={t('composerPlaceholder')}
              className="ring-focus mt-3 w-full resize-none rounded-lg bg-paper px-3.5 py-3 text-[15px] leading-6 text-ink placeholder:text-ink/40"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] leading-4 text-ink/45">{t('composerHint')}</p>
              <button
                type="submit"
                disabled={prompt.trim().length === 0}
                className="ring-focus inline-flex h-10 items-center rounded-lg bg-signal px-4 text-sm font-medium text-paper transition-colors hover:bg-signal/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('ask')}
              </button>
            </div>
          </form>

          <div className="mt-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink/45">
              {t('startersLabel')}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {starters.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => ask(starter)}
                  className="ring-focus text-start text-xs leading-5 text-ink/65 underline-offset-2 transition-colors hover:text-ink hover:underline"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
