
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams, notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, ListChecks, Clock, CalendarDays, MapPin, CheckCircle, XCircle, Info, Users } from 'lucide-react';
import type { Event } from '@/types/event';
import type { AppUser, AttendanceRecord, AttendanceStatus } from '@/types';
import { getEventById } from '@/data/events';
import { getAttendanceRecords } from '@/data/attendance';
import { getUsers } from '@/data/users';
import { format, parseISO } from 'date-fns';
import { useTranslation } from '@/hooks/useTranslation';

interface ProcessedAttendanceEntry {
  user: AppUser | { id: string, name: string, familyName: string, email: string };
  logs: AttendanceRecord[];
  totalDurationMs: number;
  firstCheckIn?: string;
  lastActivity?: string;
}

const formatDateTime = (isoString: string, t: (key: string) => string): string => {
  try {
    return format(parseISO(isoString), "MMM d, yyyy 'at' HH:mm:ss");
  } catch (e) {
    return t('general.invalidDate');
  }
};

const formatDuration = (ms: number): string => {
  if (ms < 0) ms = 0;
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || (hours === 0 && minutes === 0)) parts.push(`${seconds}s`);
  
  return parts.length > 0 ? parts.join(' ') : '0s';
};


export default function EventAttendanceDetailPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { t } = useTranslation();

  const [event, setEvent] = useState<Event | null>(null);
  const [processedAttendance, setProcessedAttendance] = useState<ProcessedAttendanceEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    async function loadData() {
      const [eventData, attendanceRecords, allUsers] = await Promise.all([
        getEventById(eventId),
        getAttendanceRecords(),
        getUsers()
      ]);

      if (!eventData) {
        setIsLoading(false);
        return;
      }
      setEvent(eventData);

      const eventAttendanceRecords = attendanceRecords.filter(record => record.eventId === eventId);
      
      const userAttendanceMap = new Map<string, AttendanceRecord[]>();
      eventAttendanceRecords.forEach(record => {
        if (!userAttendanceMap.has(record.userId)) {
          userAttendanceMap.set(record.userId, []);
        }
        userAttendanceMap.get(record.userId)!.push(record);
      });

      const processedData: ProcessedAttendanceEntry[] = [];
      userAttendanceMap.forEach((logs, userId) => {
        const sortedLogs = logs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        
        let totalDurationMs = 0;
        let lastCheckInTime: Date | null = null;

        sortedLogs.forEach(log => {
          if (log.status === 'checked_in') {
            lastCheckInTime = parseISO(log.timestamp);
          } else if (log.status === 'checked_out' && lastCheckInTime) {
            totalDurationMs += parseISO(log.timestamp).getTime() - lastCheckInTime.getTime();
            lastCheckInTime = null; 
          }
        });
        
        const userDetail = allUsers.find(u => u.email === userId) || { id: userId, name: t('general.unknown'), familyName: t('general.user'), email: userId };
        
        processedData.push({
          user: userDetail,
          logs: sortedLogs,
          totalDurationMs,
          firstCheckIn: sortedLogs.find(l => l.status === 'checked_in')?.timestamp,
          lastActivity: sortedLogs.length > 0 ? sortedLogs[sortedLogs.length - 1].timestamp : undefined,
        });
      });

      setProcessedAttendance(processedData.sort((a,b) => {
          const aName = `${a.user.name} ${a.user.familyName}`;
          const bName = `${b.user.name} ${b.user.familyName}`;
          return aName.localeCompare(bName);
      }));
      setIsLoading(false);
    }

    loadData();
  }, [eventId, t]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Clock className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!event) {
    notFound(); 
  }

  const getStatusText = (status: AttendanceStatus) => {
    if (status === 'checked_in') return t('attendance.status.checkedIn');
    if (status === 'checked_out') return t('attendance.status.checkedOut');
    return status;
  }

  const totalParticipants = processedAttendance.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="outline" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/admin/attendance">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('admin.attendanceDetail.backToList')}
        </Link>
      </Button>

      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex items-center gap-4 mb-2">
             <ListChecks className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl md:text-3xl font-bold text-primary">{t('admin.attendanceDetail.titlePrefix')} {event.title}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('admin.attendanceDetail.description')}
              </CardDescription>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm text-muted-foreground">
            <div className="flex items-center"><CalendarDays className="mr-2 h-4 w-4 text-primary/70" /> {t('admin.attendanceDetail.dateLabel')}: {format(parseISO(event.date + 'T00:00:00'), "MMMM d, yyyy")}</div>
            <div className="flex items-center"><MapPin className="mr-2 h-4 w-4 text-primary/70" /> {t('admin.attendanceDetail.locationLabel')}: {event.location}</div>
            <div className="flex items-center"><Users className="mr-2 h-4 w-4 text-primary/70" /> {t('admin.attendanceDetail.totalParticipants')}: {totalParticipants}</div>
          </div>
        </CardHeader>
        <CardContent>
          {processedAttendance.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground animate-scale-in">
              <Info className="h-12 w-12 mx-auto mb-2" />
              <p>{t('admin.attendanceDetail.noRecords')}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('admin.attendanceDetail.table.participant')}</TableHead>
                    <TableHead>{t('admin.attendanceDetail.table.email')}</TableHead>
                    <TableHead>{t('admin.attendanceDetail.table.firstCheckIn')}</TableHead>
                    <TableHead>{t('admin.attendanceDetail.table.lastActivity')}</TableHead>
                    <TableHead>{t('admin.attendanceDetail.table.totalDuration')}</TableHead>
                    <TableHead>{t('admin.attendanceDetail.table.statusLogs')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {processedAttendance.map(({ user, logs, totalDurationMs, firstCheckIn, lastActivity }, index) => (
                    <TableRow key={user.id} className="hover:bg-muted/20 transition-colors animate-subtle-slide-in-up" style={{animationDelay: `${index * 0.05}s`}}>
                      <TableCell className="font-medium">{user.name} {user.familyName}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{firstCheckIn ? formatDateTime(firstCheckIn, t) : t('general.na')}</TableCell>
                      <TableCell>{lastActivity ? formatDateTime(lastActivity, t) : t('general.na')}</TableCell>
                      <TableCell>{formatDuration(totalDurationMs)}</TableCell>
                      <TableCell>
                        <ul className="space-y-1 text-xs">
                          {logs.map(log => (
                            <li key={log.id} className="flex items-center">
                              {log.status === 'checked_in' ? 
                                <CheckCircle className="h-3 w-3 mr-1 text-green-500" /> : 
                                <XCircle className="h-3 w-3 mr-1 text-red-500" />}
                              {getStatusText(log.status)} {t('general.atTime')} {format(parseISO(log.timestamp), "HH:mm:ss")}
                            </li>
                          ))}
                        </ul>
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
