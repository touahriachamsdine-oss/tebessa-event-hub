
"use client"; 

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, QrCode, ArrowLeft, ImageOff, CheckCircle, Loader2, Download, Users, UserCheck } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { notFound, useParams } from "next/navigation";
import type { Event } from "@/types";
import { format, parseISO } from "date-fns";
import React, { useEffect, useState } from 'react';
import { useTranslation } from "@/hooks/useTranslation";
import { useToast } from "@/hooks/use-toast";
import { useNeonDoc } from '@/hooks/use-neon-doc';
import { useNeonCollection } from '@/hooks/use-neon-collection';
import { useAppSession } from '@/providers/app-session-provider';
import type { Registration } from "@/types";
import { addRegistration, removeRegistration } from '@/data/registrations';
import { getRegistrationCount } from '@/lib/neon-client';

const DEFAULT_EVENT_IMAGE_URL = "https://placehold.co/800x600.png";
const DEFAULT_EVENT_IMAGE_HINT = "startup illustration";

export default function EventDetailPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user: currentUser } = useAppSession();
  const [isRegistered, setIsRegistered] = useState(false);
  const [isRegistrationLoading, setIsRegistrationLoading] = useState(false);
  const [registrationCount, setRegistrationCount] = useState<number | null>(null);
  const { data: event, isLoading: isEventLoading } = useNeonDoc<Event>('events', eventId);
  const { data: registrations, isLoading: areRegistrationsLoading } =
    useNeonCollection<Registration>('registrations', { eventId });

  useEffect(() => {
    let active = true;
    getRegistrationCount(eventId)
      .then((count) => {
        if (active) setRegistrationCount(count);
      })
      .catch((error) => {
        console.error('Failed to load registration count', error);
        if (active) setRegistrationCount(null);
      });
    return () => {
      active = false;
    };
  }, [eventId]);

  useEffect(() => {
    if (registrations && currentUser) {
      setIsRegistered(registrations.some(reg => reg.userId === currentUser.email));
    }
  }, [registrations, currentUser]);

  const refreshRegistrationCount = async () => {
    try {
      const count = await getRegistrationCount(eventId);
      setRegistrationCount(count);
    } catch (error) {
      console.error('Failed to refresh registration count', error);
    }
  };

  const handleRegister = async () => {
    if (!currentUser || !event) return;
    setIsRegistrationLoading(true);
    try {
      await addRegistration(currentUser.email, event);
      setIsRegistered(true);
      await refreshRegistrationCount();
      toast({ title: "Registration Successful", description: `You are now registered for "${event.title}".` });
    } catch(e) {
      toast({ title: "Registration Failed", description: "An error occurred.", variant: "destructive" });
    } finally {
      setIsRegistrationLoading(false);
    }
  };

  const handleUnregister = async () => {
    if (!currentUser || !event) return;
    setIsRegistrationLoading(true);
    try {
      await removeRegistration(currentUser.email, event.id);
      setIsRegistered(false);
      await refreshRegistrationCount();
      toast({ title: "Unregistered", description: `You are no longer registered for "${event.title}".` });
    } catch(e) {
      toast({ title: "Unregistration Failed", description: "An error occurred.", variant: "destructive" });
    } finally {
       setIsRegistrationLoading(false);
    }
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

  if (isEventLoading || areRegistrationsLoading) {
    return <div className="flex justify-center items-center h-96"><Loader2 className="h-12 w-12 animate-spin text-primary"/></div>;
  }

  if (!event) {
    return notFound();
  }

  const qrCodeData = `event_id:${event.id}`; 
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrCodeData)}`;
  const imageUrlToDisplay = event.imageUrl || DEFAULT_EVENT_IMAGE_URL;
  const imageHintToDisplay = event.imageHint || DEFAULT_EVENT_IMAGE_HINT;
  
  const spotsLeft = (event.capacity && registrationCount !== null) ? event.capacity - registrationCount : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;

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
          
           { (event.capacity || event.materialsUrl) && <Separator className="my-8" />}

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {event.capacity && (
                    <div className="text-center p-4 bg-muted/50 rounded-lg">
                        <h3 className="text-lg font-semibold text-foreground/90 flex items-center justify-center gap-2 mb-2"><Users />{t('eventDetail.capacity.title')}</h3>
                        <p className="text-3xl font-bold text-primary">{registrationCount ?? '—'} / {event.capacity}</p>
                        {spotsLeft !== null && <p className="text-sm text-muted-foreground">{spotsLeft > 0 ? `${spotsLeft} ${t('eventDetail.capacity.spotsLeft')}` : t('eventDetail.capacity.full')}</p>}
                    </div>
                )}
                {event.materialsUrl && (
                     <div className="text-center p-4 bg-muted/50 rounded-lg flex flex-col items-center justify-center">
                        <h3 className="text-lg font-semibold text-foreground/90 flex items-center justify-center gap-2 mb-3"><Download />{t('eventDetail.materials.title')}</h3>
                        <Button asChild>
                            <a href={event.materialsUrl} target="_blank" rel="noopener noreferrer">{t('eventDetail.materials.download')}</a>
                        </Button>
                    </div>
                )}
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
                <p className="text-green-600 flex items-center gap-2"><CheckCircle className="h-5 w-5"/> {t('eventDetail.registered')}</p>
                <Button variant="outline" onClick={handleUnregister} disabled={isRegistrationLoading} className="w-full sm:w-auto">
                    {isRegistrationLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                    {t('eventDetail.unregister')}
                </Button>
              </div>
            ) : (
              <Button onClick={handleRegister} disabled={isRegistrationLoading || isFull} className="w-full sm:w-auto">
                 {isRegistrationLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                 {isFull ? t('eventDetail.capacity.full') : t('eventDetail.register')}
              </Button>
            )
          ) : (
            <Button asChild>
              <Link href="/auth/login">{t('eventDetail.loginToRegister')}</Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
