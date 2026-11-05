"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import React, { useState, useEffect } from "react";
import type { Event } from "@/types/event";
import { getEvents } from "@/data/events";
import EventCard from "@/components/events/EventCard";
import { format } from "date-fns";

export default function Home() {
  const { t } = useTranslation();
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadEvents() {
      const allEvents = await getEvents();
      const sortedUpcoming = allEvents
        .filter(event => new Date(event.date) >= new Date())
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 3);
      setUpcomingEvents(sortedUpcoming);
      setIsLoading(false);
    }
    loadEvents();
  }, []);

  const formatTimeToAMPM = React.useCallback((timeStr: string | undefined): string => {
    if (!timeStr) return t('general.na');
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHours = h % 12 || 12;
    return `${formattedHours}:${minutes} ${ampm}`;
  }, [t]);

  const formatDateDisplay = React.useCallback((dateStr: string | undefined): string => {
    if (!dateStr) return t('general.na');
    try {
      return format(new Date(dateStr + 'T00:00:00'), "MMMM d, yyyy");
    } catch (error) {
      console.error("Error formatting date:", dateStr, error);
      return dateStr;
    }
  }, [t]);

  const offers = [
    t('whatWeOfferL1'),
    t('whatWeOfferL2'),
    t('whatWeOfferL3'),
  ];

  return (
    <div className="space-y-16 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-card px-6 py-14 md:px-12 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Tebessa University Incubator
          </p>
          <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            {t('welcomeTitle')}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-foreground/70 md:text-lg">
            {t('welcomeSubtitle')}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/auth/register">{t('getStarted')}</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="/events">{t('exploreEvents')}</Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="w-full sm:w-auto">
              <Link href="/startup-ideas">{t('navStartupIdeas')}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 border-y border-border/60 py-8 md:grid-cols-[1.35fr_1fr] md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            AI Startup Ideas DZ
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            {t('homeDirectoryTitle')}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t('homeDirectoryText')}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
          <Button asChild>
            <Link href="/startup-ideas">{t('homeDirectoryCta')}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/map">{t('homeMapCta')}</Link>
          </Button>
        </div>
      </section>

      {isLoading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          {t('homeLoadingEvents')}
        </div>
      ) : upcomingEvents.length > 0 ? (
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                {t('events')}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {t('homeUpcomingEvents')}
              </h2>
            </div>
            <Link href="/events" className="text-sm font-medium text-primary hover:underline">
              {t('exploreEvents')}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                formattedDate={formatDateDisplay(event.date)}
                formattedTime={formatTimeToAMPM(event.time)}
                t={t}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-8 md:grid-cols-[0.85fr_1.15fr] md:items-start">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">
            {t('whatWeOfferTitle')}
          </h2>
          <p className="mt-4 leading-relaxed text-foreground/70">
            {t('whatWeOfferP1')}
          </p>
        </div>
        <ul className="divide-y divide-border/60 rounded-2xl bg-card/60">
          {offers.map((offer, index) => (
            <li key={offer} className="flex gap-4 p-5">
              <span className="font-mono text-xs text-primary/70">0{index + 1}</span>
              <span className="text-sm leading-relaxed text-foreground/80">{offer}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-primary/10 px-6 py-12 text-center md:px-12">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          {t('joinCommunityTitle')}
        </h2>
        <p className="mx-auto mt-3 max-w-xl leading-relaxed text-foreground/70">
          {t('joinCommunityP1')}
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/auth/register">{t('signUpToday')}</Link>
        </Button>
      </section>
    </div>
  );
}
