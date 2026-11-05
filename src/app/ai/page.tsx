import { getLocale, getTranslations } from 'next-intl/server';
import { AiPromptExamples } from '@/components/ai/AiPromptExamples';
import { AiStudioHero } from '@/components/ai/AiStudioHero';
import { DomainCard } from '@/components/DomainCard';
import { MarqueeStrip } from '@/components/MarqueeStrip';
import { ResultsGrid } from '@/components/ResultsGrid';
import { Reveal } from '@/components/Reveal';
import { StartupRow } from '@/components/StartupRow';
import { StatsStrip } from '@/components/StatsStrip';
import { DOMAINS } from '@/data/domains';
import { Link } from '@/i18n/navigation';
import { getRecentStartups, countVerifiedByDomain, getPublicStats, browseStartups } from '@/lib/public-startups';
import { buildSimilarMap } from '@/lib/similar';
import type { Locale } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export default async function AiHomePage() {
  const t = await getTranslations('AiHome');
  const locale = (await getLocale()) as Locale;

  const [stats, recent, counts, easy] = await Promise.all([
    getPublicStats(),
    getRecentStartups(4, locale),
    countVerifiedByDomain(),
    browseStartups({ buildable: 'easy', sort: 'easiest' }, 1, locale, 3)
  ]);

  const nf = new Intl.NumberFormat(locale);
  const similar = buildSimilarMap(recent);
  const easySimilar = buildSimilarMap(easy.rows);

  const statsItems = [
    { label: t('stats.ideas'), value: nf.format(stats.entries) },
    { label: t('stats.domains'), value: nf.format(stats.domains) },
    { label: t('stats.countries'), value: nf.format(stats.countries) },
    { label: t('stats.mapped'), value: nf.format(stats.mapped) }
  ];

  const steps = [
    {
      title: t('steps.discoverTitle'),
      text: t('steps.discoverText')
    },
    {
      title: t('steps.stressTitle'),
      text: t('steps.stressText')
    },
    {
      title: t('steps.buildTitle'),
      text: t('steps.buildText')
    }
  ];

  const examples = [
    t('assistantExamples.one'),
    t('assistantExamples.two'),
    t('assistantExamples.three')
  ];

  return (
    <>
      <AiStudioHero />

      <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
        <StatsStrip items={statsItems} />
      </section>

      <MarqueeStrip />

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
              {t('domainsEyebrow')}
            </p>
            <h2 className="mt-2 text-[26px] font-semibold leading-8 tracking-tight text-ink sm:text-[30px]">
              {t('domainsTitle')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">
              {t('domainsSubtitle')}
            </p>
          </div>
          <Link
            href="/browse"
            className="ring-focus text-sm text-signal underline underline-offset-2"
          >
            {t('domainsCta')}
          </Link>
        </Reveal>

        <ResultsGrid preset="domains" className="mt-8">
          {DOMAINS.map((domain) => (
            <DomainCard key={domain.slug} domain={domain} count={counts[domain.slug] ?? 0} />
          ))}
        </ResultsGrid>
      </section>

      {easy.rows.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
                {t('easyEyebrow')}
              </p>
              <h2 className="mt-2 text-[26px] font-semibold leading-8 tracking-tight text-ink sm:text-[30px]">
                {t('easyTitle')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">
                {t('easySubtitle')}
              </p>
            </div>
            <Link
              href="/browse?buildable=easy"
              className="ring-focus text-sm text-signal underline underline-offset-2"
            >
              {t('easyCta')}
            </Link>
          </Reveal>

          <ResultsGrid preset="ledger" className="mt-8">
            {easy.rows.map((startup) => (
              <StartupRow
                key={startup.id}
                startup={startup}
                similar={easySimilar[startup.id]}
                plain
              />
            ))}
          </ResultsGrid>
        </section>
      )}

      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-paper sm:px-10 sm:py-12">
          <div>
            <Reveal>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-paper/50">
                {t('howEyebrow')}
              </p>
              <h2 className="mt-2 max-w-2xl text-[26px] font-semibold leading-8 tracking-tight text-paper sm:text-[30px]">
                {t('howTitle')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-paper/65">
                {t('howSubtitle')}
              </p>
            </Reveal>

            <div className="mt-8 grid gap-3 md:grid-cols-3">
              {steps.map((step, index) => {
                return (
                  <Reveal
                    key={step.title}
                    delay={index * 70}
                    className="py-2"
                  >
                    <span className="block font-mono text-xs tabular-nums text-paper/40">
                      0{index + 1}
                    </span>
                    <h3 className="mt-2 text-[17px] font-semibold leading-6 tracking-tight text-paper">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-paper/65">{step.text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {recent.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
                {t('recentEyebrow')}
              </p>
              <h2 className="mt-2 text-[26px] font-semibold leading-8 tracking-tight text-ink sm:text-[30px]">
                {t('recentTitle')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">
                {t('recentSubtitle')}
              </p>
            </div>
            <Link
              href="/browse"
              className="ring-focus text-sm text-signal underline underline-offset-2"
            >
              {t('recentCta')}
            </Link>
          </Reveal>

          <ResultsGrid preset="ledger" className="mt-8">
            {recent.map((startup) => (
              <StartupRow key={startup.id} startup={startup} similar={similar[startup.id]} plain />
            ))}
          </ResultsGrid>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid overflow-hidden rounded-3xl bg-signal/[0.04] lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="p-6 sm:p-9">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
              {t('assistantEyebrow')}
            </p>
            <h2 className="mt-2 text-[26px] font-semibold leading-8 tracking-tight text-ink sm:text-[30px]">
              {t('assistantTitle')}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-ink/65">
              {t('assistantText')}
            </p>
            <a
              href="#ask"
              className="ring-focus mt-6 inline-flex h-10 items-center rounded-lg bg-signal px-4 text-sm font-medium text-paper transition-colors hover:bg-signal/90"
            >
              {t('assistantCta')}
            </a>
          </Reveal>

          <div className="bg-paper p-6 sm:p-9">
            <AiPromptExamples examples={examples} />
            <p className="mt-4 text-[11px] leading-4 text-ink/45">{t('footerNote')}</p>
          </div>
        </div>
      </section>
    </>
  );
}
