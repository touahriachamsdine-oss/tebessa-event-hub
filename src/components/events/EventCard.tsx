
"use client";

import React, { memo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import type { Event } from '@/types/event';
import type { useTranslation } from '@/hooks/useTranslation';

interface EventCardProps {
  event: Event;
  formattedDate: string;
  formattedTime: string;
  t: ReturnType<typeof useTranslation>['t'];
}

const EventCard = memo(function EventCard({ event, formattedDate, formattedTime, t }: EventCardProps) {
  const placeholderSeed = encodeURIComponent(event.imageHint || 'startup');
  const defaultImageUrl = `https://picsum.photos/seed/${placeholderSeed}/400/250`;
  const fallbackImageUrl = `https://picsum.photos/seed/startup-fallback-${event.id || 'generic'}/400/250`;

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="relative w-full h-48">
        <Image
          src={event.imageUrl || defaultImageUrl}
          alt={event.title}
          layout="fill"
          objectFit="cover"
          data-ai-hint={event.imageHint || "startup event"}
          priority={false} 
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== fallbackImageUrl) { // Prevent infinite loop if fallback also fails
                target.onerror = null; 
                target.src = fallbackImageUrl;
            }
          }}
        />
      </div>
      <CardHeader>
        <CardTitle className="text-xl text-primary">{event.title}</CardTitle>
        <CardDescription className="text-sm text-foreground/70 line-clamp-3 h-[3.75rem]">
          {event.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-2 text-sm">
        <div className="flex items-center text-muted-foreground">
          <CalendarDays className="h-4 w-4 mr-2 shrink-0 rtl:ml-2 rtl:mr-0" />
          <span>{formattedDate} &bull; {formattedTime}</span>
        </div>
        <div className="flex items-center text-muted-foreground">
          <MapPin className="h-4 w-4 mr-2 shrink-0 rtl:ml-2 rtl:mr-0" />
          <span>{event.location}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/events/${event.id}`}>{t('exploreEvents')}</Link> 
        </Button>
      </CardFooter>
    </Card>
  );
});

export default EventCard;

