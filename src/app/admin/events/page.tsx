
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PlusCircle, Edit, Trash2, Search, ImageOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import type { Event } from '@/types/event';
import { getEvents, saveEvents } from '@/data/events';
import { format } from 'date-fns';
import { useTranslation } from '@/hooks/useTranslation';

const formatTimeToAMPM = (timeStr: string | undefined, t: (key: string) => string): string => {
  if (!timeStr) return t('admin.events.general.na');
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const formattedHours = h % 12 || 12;
  return `${formattedHours}:${minutes} ${ampm}`;
};

const formatDateDisplay = (dateStr: string | undefined, t: (key: string) => string): string => {
  if (!dateStr) return t('admin.events.general.na');
  // Assuming dateStr is 'YYYY-MM-DD'. Add 'T00:00:00' to ensure correct date parsing across timezones.
  try {
    return format(new Date(dateStr + 'T00:00:00'), "MMMM d, yyyy");
  } catch (error) {
    console.error("Error formatting date:", dateStr, error);
    return dateStr; // Fallback to original string if formatting fails
  }
};


export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    setEvents(getEvents());
    
    const handleEventsUpdated = () => {
      setEvents(getEvents());
    };
    window.addEventListener('eventsUpdated', handleEventsUpdated);
    return () => {
      window.removeEventListener('eventsUpdated', handleEventsUpdated);
    };
  }, []);

  const handleDeleteEvent = (eventId: string) => {
    const eventToDelete = events.find(event => event.id === eventId);
    const updatedEvents = events.filter(event => event.id !== eventId);
    setEvents(updatedEvents);
    saveEvents(updatedEvents); // Persist changes (simulated)
    toast({
      title: t('admin.events.toast.eventDeleted.title'),
      description: t('admin.events.toast.eventDeleted.description', { eventTitle: eventToDelete?.title || eventId }),
      variant: "default"
    });
  };

  const handleEditEventNavigation = (eventId: string) => {
    router.push(`/admin/events/${eventId}/edit`);
  };

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (event.date && formatDateDisplay(event.date, t).toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{t('admin.events.title')}</h1>
          <p className="text-foreground/80">
            {t('admin.events.description')}
          </p>
        </div>
      </div>

      <Card className="shadow-xl">
        <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder={t('admin.events.searchPlaceholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow sm:max-w-md"
                    />
                </div>
                <Button asChild className="shadow-md hover:shadow-lg transition-shadow w-full sm:w-auto">
                  <Link href="/events/create"> 
                    <PlusCircle className="mr-2 h-5 w-5" /> {t('admin.events.addNewEvent')}
                  </Link>
                </Button>
            </div>
        </CardHeader>
        <CardContent>
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>
                {events.length === 0 ? t('admin.events.noEventsYet') : t('admin.events.noEventsMatch')}
              </p>
               {events.length > 0 && searchTerm && (
                 <Button variant="link" onClick={() => setSearchTerm('')}>{t('admin.events.clearSearch')}</Button>
               )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px] sm:w-[100px]">{t('admin.events.table.image')}</TableHead>
                    <TableHead>{t('admin.events.table.title')}</TableHead>
                    <TableHead>{t('admin.events.table.dateTime')}</TableHead>
                    <TableHead>{t('admin.events.table.location')}</TableHead>
                    <TableHead className="text-right">{t('admin.events.table.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEvents.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell>
                        {event.imageUrl ? (
                           <Image
                            src={event.imageUrl}
                            alt={t('admin.events.imageAlt', {eventTitle: event.title})}
                            width={80}
                            height={50}
                            className="rounded-md object-cover aspect-[16/10]"
                            data-ai-hint={event.imageHint || "event image"}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none'; // Hide broken image
                              const parent = target.parentElement;
                              if (parent && !parent.querySelector('.fallback-image-placeholder')) { // Prevent multiple fallbacks
                                const fallback = document.createElement('div');
                                fallback.className = "w-[80px] h-[50px] flex items-center justify-center bg-muted rounded-md fallback-image-placeholder";
                                fallback.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-image-off h-6 w-6 text-muted-foreground"><path d="M21.44 21.44a1 1 0 0 1-1.41 0L2.59 4.03A1 1 0 0 1 4 2.59l17.41 17.41a1 1 0 0 1 0 1.44Z"/><path d="M10.5 10.5a4 4 0 1 1-5.03-5.03"/><path d="M14 14a3 3 0 0 1-4.12-.1L4.5 19.27A2 2 0 0 0 6.33 21h11.34A2 2 0 0 0 19.5 19.27l-2.88-4.32"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
                                parent.appendChild(fallback);
                              }
                            }}
                          />
                        ) : (
                          <div className="w-[80px] h-[50px] flex items-center justify-center bg-muted rounded-md fallback-image-placeholder" data-ai-hint="placeholder image">
                             <ImageOff className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium min-w-[150px]">{event.title}</TableCell>
                      <TableCell className="min-w-[180px]">{formatDateDisplay(event.date, t)} &bull; {formatTimeToAMPM(event.time, t)}</TableCell>
                      <TableCell className="min-w-[200px]">{event.location}</TableCell>
                      <TableCell className="text-right space-x-1 sm:space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditEventNavigation(event.id)}>
                          <Edit className="h-3 w-3 sm:mr-1" /> <span className="hidden sm:inline">{t('admin.events.edit')}</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                              <Trash2 className="h-3 w-3 sm:mr-1" /> <span className="hidden sm:inline">{t('admin.events.delete')}</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t('admin.events.deleteDialog.title')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t('admin.events.deleteDialog.description', { eventTitle: event.title })}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t('admin.events.deleteDialog.cancel')}</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteEvent(event.id)}>
                                {t('admin.events.deleteDialog.confirm')}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

