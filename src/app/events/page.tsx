
"use client"; // Needs to be client component to use useEffect for localStorage access

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, PlusCircle, Loader2 } from "lucide-react";
import type { Event } from '@/types/event'; // Import Event type
import { getEvents } from '@/data/events'; // Use shared data fetching
import { format } from "date-fns";

// Helper function to format HH:MM time to AM/PM
const formatTimeToAMPM = (timeStr: string | undefined): string => {
  if (!timeStr) return "N/A";
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const formattedHours = h % 12 || 12;
  return `${formattedHours}:${minutes} ${ampm}`;
};

// Helper function to format YYYY-MM-DD date string
const formatDateDisplay = (dateStr: string | undefined): string => {
  if (!dateStr) return "N/A";
  try {
    return format(new Date(dateStr + 'T00:00:00'), "MMMM d, yyyy");
  } catch (error) {
    console.error("Error formatting date:", dateStr, error);
    return dateStr;
  }
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch events on the client side because getEvents might use localStorage
    setEvents(getEvents());
    setIsLoading(false);

    // Listen for updates to events (e.g., from admin actions)
    const handleEventsUpdated = () => {
      setEvents(getEvents());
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
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-primary">Upcoming Events</h1>
          <p className="mt-2 text-lg text-foreground/80">
            Discover exciting events happening in Tebessa.
          </p>
        </div>
        {/* The "Create Event" button might be admin-only. 
            For now, keeping it here, but it links to /events/create which is fine.
            Could be conditionally rendered based on user role. */}
        <Button asChild className="shadow-md hover:shadow-lg transition-shadow">
          <Link href="/events/create">
            <PlusCircle className="mr-2 h-5 w-5" /> Create Event
          </Link>
        </Button>
      </div>

      {events.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <CalendarDays className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-foreground/90">No Upcoming Events</h3>
            <p className="text-muted-foreground mt-2">
              Check back soon or create a new event!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <Card key={event.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="relative w-full h-48">
                <Image
                  src={event.imageUrl || "https://picsum.photos/400/250"} // Fallback image
                  alt={event.title}
                  layout="fill"
                  objectFit="cover"
                  data-ai-hint={event.imageHint || "event placeholder"}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null; // prevent infinite loop if fallback also fails
                    target.src="https://picsum.photos/seed/fallback/400/250"; // generic fallback
                  }}
                />
              </div>
              <CardHeader>
                <CardTitle className="text-xl text-primary">{event.title}</CardTitle>
                <CardDescription className="text-sm text-foreground/70 line-clamp-3 h-[3.75rem]">{event.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow space-y-2 text-sm">
                <div className="flex items-center text-muted-foreground">
                  <CalendarDays className="h-4 w-4 mr-2 shrink-0" />
                  <span>{formatDateDisplay(event.date)} &bull; {formatTimeToAMPM(event.time)}</span>
                </div>
                <div className="flex items-center text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-2 shrink-0" />
                  <span>{event.location}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href={`/events/${event.id}`}>View Details</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
