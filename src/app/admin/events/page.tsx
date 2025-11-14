
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
import { PlusCircle, Edit, Trash2, Search } from 'lucide-react'; 
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import type { Event } from '@/types/event';
import { format, parseISO } from 'date-fns';
import { useTranslation } from '@/hooks/useTranslation';
import EventImageDisplay from '@/components/admin/EventImageDisplay'; 
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';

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
  try {
    return format(parseISO(dateStr), "MMMM d, yyyy");
  } catch (error) {
    console.error("Error formatting date:", dateStr, error);
    return dateStr; 
  }
};


export default function AdminEventsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();
  const firestore = useFirestore();

  const eventsCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'events');
  }, [firestore]);

  const { data: events, isLoading } = useCollection<Event>(eventsCollectionRef);

  const handleDeleteEvent = (eventId: string, eventTitle?: string) => {
    if (!firestore) return;
    const eventDocRef = doc(firestore, 'events', eventId);
    deleteDocumentNonBlocking(eventDocRef);
    
    toast({
      title: t('admin.events.toast.eventDeleted.title'),
      description: t('admin.events.toast.eventDeleted.description', { eventTitle: eventTitle || eventId }),
      variant: "default"
    });
  };

  const handleEditEventNavigation = (eventId: string) => {
    router.push(`/admin/events/${eventId}/edit`);
  };

  const filteredEvents = React.useMemo(() => {
    if (!events) return [];
    return events.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.date && formatDateDisplay(event.date, t).toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [events, searchTerm, t]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">{t('admin.events.title')}</h1>
          <p className="text-foreground/80">
            {t('admin.events.description')}
          </p>
        </div>
      </div>

      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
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
                <Button asChild className="shadow-md hover:shadow-lg transition-all duration-200 ease-in-out w-full sm:w-auto transform hover:scale-105 hover:-translate-y-0.5 active:scale-95">
                  <Link href="/admin/events/create"> 
                    <PlusCircle className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.events.addNewEvent')}
                  </Link>
                </Button>
            </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12 text-muted-foreground">Loading events...</div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground animate-scale-in">
              <p>
                {events && events.length === 0 ? t('admin.events.noEventsYet') : t('admin.events.noEventsMatch')}
              </p>
               {events && events.length > 0 && searchTerm && (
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
                  {filteredEvents.map((event, index) => (
                    <TableRow key={event.id} className="hover:bg-muted/20 transition-colors animate-subtle-slide-in-up" style={{animationDelay: `${index * 0.05}s`}}>
                      <TableCell>
                        <EventImageDisplay 
                          event={event} 
                          altText={t('admin.events.imageAlt', {eventTitle: event.title})} 
                        />
                      </TableCell>
                      <TableCell className="font-medium min-w-[150px]">{event.title}</TableCell>
                      <TableCell className="min-w-[180px]">{formatDateDisplay(event.date, t)} &bull; {formatTimeToAMPM(event.time, t)}</TableCell>
                      <TableCell className="min-w-[200px]">{event.location}</TableCell>
                      <TableCell className="text-right space-x-1 sm:space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditEventNavigation(event.id)} className="transform hover:scale-110 hover:-translate-y-0.5 active:scale-90 transition-all duration-200 ease-in-out">
                          <Edit className="h-3 w-3 sm:mr-1 rtl:sm:ml-1 rtl:sm:mr-0" /> <span className="hidden sm:inline">{t('admin.events.edit')}</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" className="transform hover:scale-110 hover:-translate-y-0.5 active:scale-90 transition-all duration-200 ease-in-out">
                              <Trash2 className="h-3 w-3 sm:mr-1 rtl:sm:ml-1 rtl:sm:mr-0" /> <span className="hidden sm:inline">{t('admin.events.delete')}</span>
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
                              <AlertDialogAction onClick={() => handleDeleteEvent(event.id, event.title)}>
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
