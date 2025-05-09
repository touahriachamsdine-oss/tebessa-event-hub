
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams, notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, ListChecks, User, Clock, CalendarDays, MapPin, CheckCircle, XCircle, Info } from 'lucide-react';
import type { Event } from '@/types/event';
import type { AppUser, AttendanceRecord, AttendanceStatus } from '@/types';
import { getEventById } from '@/data/events';
import { getAttendanceRecords } from '@/data/attendance';
import { getUsers } from '@/data/users';
import { format, parseISO } from 'date-fns';

interface ProcessedAttendanceEntry {
  user: AppUser | { id: string, name: string, familyName: string, email: string };
  logs: AttendanceRecord[];
  totalDurationMs: number;
  firstCheckIn?: string;
  lastActivity?: string;
}

const formatDateTime = (isoString: string): string => {
  try {
    return format(parseISO(isoString), "MMM d, yyyy 'at' HH:mm:ss");
  } catch (e) {
    return "Invalid Date";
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

  const [event, setEvent] = useState<Event | null>(null);
  const [processedAttendance, setProcessedAttendance] = useState<ProcessedAttendanceEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const allUsers = useMemo(() => getUsers(), []); // Fetch all users once

  useEffect(() => {
    if (!eventId) return;

    const eventData = getEventById(eventId);
    if (!eventData) {
      // This will be caught by the check after useEffect, leading to notFound()
      setIsLoading(false);
      return;
    }
    setEvent(eventData);

    const attendanceRecords = getAttendanceRecords().filter(record => record.eventId === eventId);
    
    const userAttendanceMap = new Map<string, AttendanceRecord[]>();
    attendanceRecords.forEach(record => {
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

      // If the last log is a check_in, it means the user is currently checked in or forgot to check out.
      // For simplicity, we don't calculate ongoing duration here.
      
      const userDetail = allUsers.find(u => u.email === userId) || { id: userId, name: 'Unknown', familyName: 'User', email: userId };
      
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
  }, [eventId, allUsers]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Clock className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!event) {
    notFound(); // Trigger 404 if event not found after loading
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="outline">
        <Link href="/admin/attendance">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Event List
        </Link>
      </Button>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-4 mb-2">
             <ListChecks className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl md:text-3xl font-bold text-primary">Attendance: {event.title}</CardTitle>
              <CardDescription className="text-foreground/80">
                Detailed logs for participants of this event.
              </CardDescription>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
            <div className="flex items-center"><CalendarDays className="mr-2 h-4 w-4 text-primary/70" /> Date: {format(parseISO(event.date + 'T00:00:00'), "MMMM d, yyyy")}</div>
            <div className="flex items-center"><MapPin className="mr-2 h-4 w-4 text-primary/70" /> Location: {event.location}</div>
          </div>
        </CardHeader>
        <CardContent>
          {processedAttendance.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Info className="h-12 w-12 mx-auto mb-2" />
              <p>No attendance records found for this event.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Participant</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>First Check-In</TableHead>
                    <TableHead>Last Activity</TableHead>
                    <TableHead>Total Duration</TableHead>
                    <TableHead>Status Logs</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {processedAttendance.map(({ user, logs, totalDurationMs, firstCheckIn, lastActivity }) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name} {user.familyName}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{firstCheckIn ? formatDateTime(firstCheckIn) : 'N/A'}</TableCell>
                      <TableCell>{lastActivity ? formatDateTime(lastActivity) : 'N/A'}</TableCell>
                      <TableCell>{formatDuration(totalDurationMs)}</TableCell>
                      <TableCell>
                        <ul className="space-y-1 text-xs">
                          {logs.map(log => (
                            <li key={log.id} className="flex items-center">
                              {log.status === 'checked_in' ? 
                                <CheckCircle className="h-3 w-3 mr-1 text-green-500" /> : 
                                <XCircle className="h-3 w-3 mr-1 text-red-500" />}
                              {log.status.replace('_', ' ')} at {format(parseISO(log.timestamp), "HH:mm:ss")}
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

// Fallback for event not found if dynamic route not matched by file system
export async function generateStaticParams() {
  // In a real app, you might pre-render paths for popular events
  // For this demo, we don't pre-render any specific event attendance pages
  return [];
}

