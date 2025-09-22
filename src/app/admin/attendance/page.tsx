
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, ListChecks, Eye, CalendarDays, Search } from 'lucide-react';
import type { Event } from '@/types/event';
import { getEvents } from '@/data/events';
import { format, parseISO } from 'date-fns';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/useTranslation';

const formatDateDisplay = (dateStr: string | undefined, t: (key: string) => string): string => {
  if (!dateStr) return t('general.na');
  try {
    return format(parseISO(dateStr + 'T00:00:00'), "MMMM d, yyyy");
  } catch (error) {
    return dateStr;
  }
};

export default function AttendanceRecordsPage() {
  const { t } = useTranslation();
  const [events, setEvents] = useState<Event[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const handleEventsUpdated = async () => {
      const fetchedEvents = await getEvents();
      setEvents(fetchedEvents);
    };

    handleEventsUpdated();
    window.addEventListener('eventsUpdated', handleEventsUpdated);
    return () => window.removeEventListener('eventsUpdated', handleEventsUpdated);
  }, []);

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="outline" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('admin.attendance.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex items-center gap-4">
            <ListChecks className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">{t('admin.attendance.title')}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('admin.attendance.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder={t('admin.attendance.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>

          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CalendarDays className="h-12 w-12 mx-auto mb-2" />
              <p>
                {events.length === 0 ? t('admin.attendance.noEventsFound') : t('admin.attendance.noEventsMatchSearch')}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('admin.attendance.table.eventTitle')}</TableHead>
                    <TableHead>{t('admin.attendance.table.date')}</TableHead>
                    <TableHead>{t('admin.attendance.table.location')}</TableHead>
                    <TableHead className="text-right">{t('admin.attendance.table.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEvents.map((event) => (
                    <TableRow key={event.id} className="hover:bg-muted/20 transition-colors">
                      <TableCell className="font-medium">{event.title}</TableCell>
                      <TableCell>{formatDateDisplay(event.date, t)}</TableCell>
                      <TableCell>{event.location}</TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
                          <Link href={`/admin/attendance/${event.id}`}>
                            <Eye className="mr-2 h-4 w-4" /> {t('admin.attendance.viewLogs')}
                          </Link>
                        </Button>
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
