
"use client";

import React, { memo, useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, CheckCircle } from "lucide-react";
import type { Event, AppUser } from '@/types';
import type { useTranslation } from '@/hooks/useTranslation';
import { isUserRegistered } from '@/data/registrations';
import { Badge } from '@/components/ui/badge';

interface EventCardProps {
  event: Event;
  formattedDate: string;
  formattedTime: string;
  t: ReturnType<typeof useTranslation>['t'];
}

const DEFAULT_EVENT_IMAGE_URL = "https://placehold.co/600x400.png";
const DEFAULT_EVENT_IMAGE_HINT = "startup illustration";

const EventCard = memo(function EventCard({ event, formattedDate, formattedTime, t }: EventCardProps) {
  const imageUrlToDisplay = event.imageUrl || DEFAULT_EVENT_IMAGE_URL;
  const imageHintToDisplay = event.imageHint || DEFAULT_EVENT_IMAGE_HINT;
  const fallbackImageUrl = `https://placehold.co/600x400.png`;

  const [isRegisteredForEvent, setIsRegisteredForEvent] = useState(false);
  const [authCheckCompleted, setAuthCheckCompleted] = useState(false);

  useEffect(() => {
    async function checkRegistration() {
      const userStr = localStorage.getItem('loggedInUser');
      if (userStr) {
        const currentUser = JSON.parse(userStr);
        const registered = await isUserRegistered(currentUser.email, event.id);
        setIsRegisteredForEvent(registered);
      }
      setAuthCheckCompleted(true);
    }
    checkRegistration();
  }, [event.id]);

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-2xl hover:scale-[1.03] hover:-translate-y-1 transition-all duration-300 ease-in-out animate-scale-in">
      <div className="relative w-full h-48">
        <Image
          src={imageUrlToDisplay}
          alt={event.title}
          layout="fill"
          objectFit="cover"
          data-ai-hint={imageHintToDisplay}
          priority={false}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== fallbackImageUrl) {
              target.onerror = null;
              target.src = fallbackImageUrl;
              target.setAttribute('data-ai-hint', 'placeholder image');
            }
          }}
        />
        {authCheckCompleted && isRegisteredForEvent && (
          <Badge variant="default" className="absolute top-2 right-2 bg-green-600 text-white gap-1 pl-2 pr-3">
            <CheckCircle className="h-4 w-4" />
            Registered
          </Badge>
        )}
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
        <Button asChild className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
          <Link href={`/events/${event.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
});

export default EventCard;
