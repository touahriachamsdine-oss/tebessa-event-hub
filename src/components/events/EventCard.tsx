
"use client";

import React, { memo, useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { Badge } from '@/components/ui/badge';
import type { Event, AppUser } from '@/types';
import type { useTranslation } from '@/hooks/useTranslation';
import { isUserRegistered } from '@/data/registrations';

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
    <Card className="flex flex-col overflow-hidden border border-border/60 shadow-none transition-colors hover:border-primary/40">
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
          <Badge variant="default" className="absolute top-2 right-2 bg-green-600 text-white">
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
        <p className="text-muted-foreground">{formattedDate} &bull; {formattedTime}</p>
        <p className="text-muted-foreground">{event.location}</p>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/events/${event.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
});

export default EventCard;
