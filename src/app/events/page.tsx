
"use client"; 

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CalendarDays, Search } from "lucide-react";
import type { Event, EventCategory } from '@/types/event'; 
import { format, parseISO } from "date-fns";
import EventCard from '@/components/events/EventCard';
import { useTranslation } from '@/hooks/useTranslation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const eventCategories: { value: EventCategory | 'all', labelKey: string }[] = [
    { value: 'all', labelKey: 'lab.inventory.category.all'},
    { value: 'workshop', labelKey: 'analytics.category.workshops'},
    { value: 'meetup', labelKey: 'analytics.category.meetups'},
    { value: 'competition', labelKey: 'analytics.category.competitions'},
    { value: 'seminar', labelKey: 'analytics.category.seminars'},
    { value: 'other', labelKey: 'lab.inventory.category.other'},
];

export default function EventsPage() {
  const { t } = useTranslation();
  const firestore = useFirestore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<EventCategory | 'all'>('all');

  const eventsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    
    const baseQuery = query(collection(firestore, 'events'), orderBy('date', 'desc'));
    
    if (filterCategory !== 'all') {
        return query(baseQuery, where('category', '==', filterCategory));
    }

    return baseQuery;
  }, [firestore, filterCategory]);

  const { data: allEvents, isLoading } = useCollection<Event>(eventsQuery);

  const filteredAndSortedEvents = useMemo(() => {
    if (!allEvents) return [];
    
    const today = format(new Date(), 'yyyy-MM-dd');
    
    return allEvents
        .filter(event => event.date >= today)
        .filter(event => event.title.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [allEvents, searchTerm]);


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
      return format(parseISO(dateStr), "MMMM d, yyyy");
    } catch (error) {
      console.error("Error formatting date:", dateStr, error);
      return dateStr;
    }
  }, [t]);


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

       <Card>
           <CardContent className="p-4 flex flex-col md:flex-row gap-4">
               <div className="flex-grow flex items-center gap-2">
                   <Search className="h-5 w-5 text-muted-foreground" />
                   <Input 
                        placeholder={t('admin.events.searchPlaceholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow"
                   />
               </div>
                <Select value={filterCategory} onValueChange={(value) => setFilterCategory(value as EventCategory | 'all')}>
                    <SelectTrigger className="w-full md:w-[200px]">
                        <SelectValue placeholder={t('lab.inventory.filterCategoryPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                        {eventCategories.map(cat => (
                            <SelectItem key={cat.value} value={cat.value}>{t(cat.labelKey)}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                 <Button variant="outline" onClick={() => { setSearchTerm(''); setFilterCategory('all'); }}>{t('admin.events.clearSearch')}</Button>
           </CardContent>
       </Card>

      {!filteredAndSortedEvents || filteredAndSortedEvents.length === 0 ? (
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
          {filteredAndSortedEvents.map((event, index) => (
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
