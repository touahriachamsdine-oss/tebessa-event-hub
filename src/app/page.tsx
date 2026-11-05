
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Users, Loader2, BrainCircuit, Sparkles, Compass } from "lucide-react";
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
        .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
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


  return (
    <div className="space-y-12">
      <section className="text-center py-12 md:py-20 animate-fade-in-up">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-primary">
              {t('welcomeTitle')}
            </h1>
          </CardHeader>
          <CardContent>
            <p className="mt-4 text-lg md:text-xl text-foreground/80 animate-subtle-slide-in-up" style={{ animationDelay: '0.8s' }}>
              {t('welcomeSubtitle')}
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4 animate-subtle-slide-in-up" style={{ animationDelay: '1s' }}>
              <Button asChild size="lg">
                <Link href="/auth/register">
                  {t('getStarted')} <ArrowRight className="ms-2 h-5 w-5 rtl:ms-0 rtl:me-2" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/events">
                  {t('exploreEvents')} <CalendarDays className="ms-2 h-5 w-5 rtl:ms-0 rtl:me-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-signal text-signal hover:bg-signal/10">
                <Link href="/startup-ideas">
                  <BrainCircuit className="ms-2 h-5 w-5 rtl:ms-0 rtl:me-2" /> {t('navStartupIdeas')}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Deep-Tech Startup Ideas DZ Incubator Feature Banner */}
      <section className="py-6 animate-subtle-slide-in-up" style={{ animationDelay: '0.15s' }}>
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">
                <Sparkles className="h-3.5 w-3.5" /> Tebessa Incubator • Deep-Tech Directory
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                AI Startup Ideas DZ — Deep-Tech Initiatives
              </h2>
              <p className="text-sm sm:text-base text-ink/70 leading-relaxed">
                Explore 16 strategic technology domains, verified high-impact startup ideas tailored for Algeria, graduation project frameworks (Arrêté 1275), interactive geolocation maps, and side-by-side comparison tools.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button asChild size="lg" className="bg-signal hover:bg-signal/90 text-white">
                <Link href="/startup-ideas">
                  <Compass className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> Explore Directory
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-line text-ink hover:bg-paper">
                <Link href="/map">
                  Interactive Map
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : upcomingEvents.length > 0 ? (
         <section className="py-12 animate-subtle-slide-in-up" style={{animationDelay: '0.2s'}}>
            <h2 className="text-3xl font-semibold text-primary text-center mb-8">Upcoming Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingEvents.map((event, index) => (
                    <div key={event.id} style={{ animationDelay: `${index * 0.1}s` }} className="animate-subtle-slide-in-up">
                        <EventCard 
                            event={event} 
                            formattedDate={formatDateDisplay(event.date)}
                            formattedTime={formatTimeToAMPM(event.time)}
                            t={t}
                        />
                    </div>
                ))}
            </div>
         </section>
      ) : null}

      <section className="grid md:grid-cols-2 gap-8 items-center animate-subtle-slide-in-up" style={{animationDelay: '0.4s'}}>
        <Card>
          <CardContent className="p-6">
            <Image
              src="https://placehold.co/600x400/8e44ad/ffffff?text=Innovation"
              alt={t('altCommunityEvent')}
              width={600}
              height={400}
              className="rounded-lg object-cover aspect-video"
              data-ai-hint="startup innovation"
            />
          </CardContent>
        </Card>
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold text-primary">{t('whatWeOfferTitle')}</h2>
          <p className="text-foreground/90 leading-relaxed">
            {t('whatWeOfferP1')}
          </p>
          <ul className="space-y-3">
            <li className="flex items-start">
              <CalendarDays className="h-6 w-6 text-primary me-3 mt-1 shrink-0 rtl:me-0 rtl:ms-3" />
              <span className="text-foreground/80">{t('whatWeOfferL1')}</span>
            </li>
            <li className="flex items-start">
              <Users className="h-6 w-6 text-primary me-3 mt-1 shrink-0 rtl:me-0 rtl:ms-3" />
              <span className="text-foreground/80">{t('whatWeOfferL2')}</span>
            </li>
            <li className="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary me-3 mt-1 shrink-0 lucide lucide-qr-code rtl:me-0 rtl:ms-3"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16h.01"/><path d="M16 12h.01"/><path d="M21 12h.01"/></svg>
              <span className="text-foreground/80">{t('whatWeOfferL3')}</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="py-12 text-center animate-subtle-slide-in-up" style={{animationDelay: '0.6s'}}>
         <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-primary">{t('joinCommunityTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/80 mb-6">
                {t('joinCommunityP1')}
              </p>
              <Button asChild size="lg">
                <Link href="/auth/register">
                  {t('signUpToday')}
                </Link>
              </Button>
            </CardContent>
         </Card>
      </section>
    </div>
  );
}
