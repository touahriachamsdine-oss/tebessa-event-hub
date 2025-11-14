
"use client"; 

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, QrCode, ArrowLeft, ImageOff, CheckCircle, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { notFound, useParams } from "next/navigation"; 
import type { Event, AppUser } from "@/types"; 
import { format, parseISO } from "date-fns";
import React, { useEffect, useState } from 'react'; 
import { useTranslation } from "@/hooks/useTranslation";
import { isUserRegistered, addRegistration, removeRegistration } from "@/data/registrations";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";

const DEFAULT_EVENT_IMAGE_URL = "https://placehold.co/800x600.png";
const DEFAULT_EVENT_IMAGE_HINT = "startup illustration";

export default function EventDetailPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { t } = useTranslation();
  const { toast } = useToast();
  const firestore = useFirestore();
  
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);

  const eventDocRef = useMemoFirebase(() => {
    if (!firestore || !eventId) return null;
    return doc(firestore, 'events', eventId);
  }, [firestore, eventId]);

  const { data: event, isLoading } = useDoc<Event>(eventDocRef);

  useEffect(() => {
    const userStr = localStorage.getItem('loggedInUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, []);

  useEffect(() => {
    if (event && currentUser) {
      setIsRegistered(isUserRegistered(currentUser.email, event.id));
    }
  }, [event, currentUser]);

  const handleRegister = () => {
    if (!currentUser || !event) return;
    addRegistration(currentUser.email, event);
    setIsRegistered(true);
    toast({ title: "Registration Successful", description: `You are now registered for "${event.title}".` });
  };

  const handleUnregister = () => {
    if (!currentUser || !event) return;
    removeRegistration(currentUser.email, event.id);
    setIsRegistered(false);
    toast({ title: "Unregistered", description: `You are no longer registered for "${event.title}".` });
  };

  const formatTimeToAMPM = (timeStr: string | undefined): string => {
    if (!timeStr) return t('general.na');
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHours = h % 12 || 12;
    return `${formattedHours}:${minutes} ${ampm}`;
  };

  const formatDateDisplay = (dateStr: string | undefined): string => {
    if (!dateStr) return t('general.na');
    try {
      return format(parseISO(dateStr), "MMMM d, yyyy");
    } catch (error) {
      console.error("Error formatting date:", dateStr, error);
      return dateStr;
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-96"><Loader2 className="h-12 w-12 animate-spin text-primary"/></div>;
  }

  if (!event) {
    return notFound();
  }

  const qrCodeData = `event_id:${event.id}`; 
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrCodeData)}`;
  const imageUrlToDisplay = event.imageUrl || DEFAULT_EVENT_IMAGE_URL;
  const imageHintToDisplay = event.imageHint || DEFAULT_EVENT_IMAGE_HINT;

  return (
    <div className="space-y-8 animate-fade-in">
       <Button asChild variant="outline" className="mb-6 transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/events">
          <ArrowLeft className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
          {t('eventDetail.backToEvents')}
        </Link>
      </Button>

      <Card className="max-w-3xl mx-auto shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader className="text-center sm:text-left">
          <CardTitle className="text-3xl md:text-4xl font-bold text-primary">{event.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-0">
          <div className="relative w-full h-64 sm:h-80 md:h-96 rounded-lg overflow-hidden shadow-xl bg-muted mb-6">
            {imageUrlToDisplay ? (
              <Image
                src={imageUrlToDisplay}
                alt={event.title}
                layout="fill"
                objectFit="cover"
                data-ai-hint={imageHintToDisplay}
                priority 
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center" data-ai-hint="placeholder image">
                <ImageOff className="h-24 w-24 text-muted-foreground" />
              </div>
            )}
          </div>
          
          <CardDescription className="text-lg text-foreground/80 pt-1">{event.description}</CardDescription>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-lg">
            <div className="flex items-start p-4 bg-muted/50 rounded-lg">
              <CalendarDays className="mr-3 h-6 w-6 text-primary shrink-0 mt-1 rtl:ml-3 rtl:mr-0" />
              <div>
                <p className="font-semibold text-foreground">{t('eventDetail.dateTimeLabel')}</p>
                <p className="text-foreground/80">{formatDateDisplay(event.date)} &bull; {formatTimeToAMPM(event.time)}</p>
              </div>
            </div>
            <div className="flex items-start p-4 bg-muted/50 rounded-lg">
              <MapPin className="mr-3 h-6 w-6 text-primary shrink-0 mt-1 rtl:ml-3 rtl:mr-0" />
              <div>
                <p className="font-semibold text-foreground">{t('eventDetail.locationLabel')}</p>
                <p className="text-foreground/80">{event.location}</p>
              </div>
            </div>
          </div>
          
          <Separator className="my-8" />

          <div className="text-center">
            <h3 className="text-2xl font-semibold mb-3 text-foreground/90 flex items-center justify-center">
              <QrCode className="mr-2 h-7 w-7 text-primary rtl:ml-2 rtl:mr-0" />
              {t('eventDetail.qrCodeSectionTitle')}
            </h3>
            <p className="text-base text-muted-foreground mb-6">
              {t('eventDetail.qrCodeDescription')}
            </p>
            <div className="flex justify-center items-center p-6 bg-card border border-border rounded-lg shadow-inner">
              <Image 
                src={qrCodeUrl} 
                alt={t('eventDetail.imageAlt.qrCode', { eventName: event.title })}
                width={250} 
                height={250}
                className="rounded-md border"
                data-ai-hint="event qrcode"
              />
            </div>
            <p className="mt-4 text-xs text-muted-foreground">{t('eventDetail.qrCodeDataLabel')}: {qrCodeData}</p>
          </div>
        </CardContent>
        <CardFooter className="mt-4 justify-center">
          {currentUser ? (
            isRegistered ? (
              <div className="flex flex-col items-center gap-2">
                <p className="text-green-600 flex items-center gap-2"><CheckCircle className="h-5 w-5"/> You are registered for this event.</p>
                <Button variant="outline" onClick={handleUnregister} className="w-full sm:w-auto">Unregister</Button>
              </div>
            ) : (
              <Button onClick={handleRegister} className="w-full sm:w-auto">Register for Event</Button>
            )
          ) : (
            <Button asChild>
              <Link href="/auth/login">Login to Register</Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
