
"use client"; 

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CalendarDays } from "lucide-react";
import type { Event } from '@/types/event'; 
import { getEvents } from '@/data/events'; 
import { format } from "date-fns";
import EventCard from '@/components/events/EventCard';
import { useTranslation } from '@/hooks/useTranslation';

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();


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

  useEffect(() => {
    const fetchEvents = async () => {
      const fetchedEvents = await getEvents();
      setEvents(fetchedEvents);
      setIsLoading(false);
    };
    
    fetchEvents();

    const handleEventsUpdated = async () => {
      const updatedEvents = await getEvents();
      setEvents(updatedEvents);
    };
    window.addEventListener('eventsUpdated', handleEventsUpdated);
    return () => {
      window.removeEventListener('eventsUpdated', handleEventsUpdated);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-primary">{t('events')}</h1>
          <p className="mt-2 text-lg text-foreground/80">
            {t('welcomeSubtitle')}
          </p>
        </div>
      </div>

      {events.length === 0 ? (
        <Card className="text-center py-12 animate-scale-in">
          <CardContent>
            <CalendarDays className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-foreground/90">{t('admin.events.noEventsYet')}</h3>
            <p className="text-muted-foreground mt-2">
              {t('admin.events.noEventsMatch')}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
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
      )}
    </div>
  );
}
