
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  imageUrl: string;
  imageHint?: string;
}

const initialEventsData: Event[] = [
  {
    id: "1",
    title: "Tech Innovators Meetup",
    date: "October 26, 2024",
    time: "6:00 PM - 8:00 PM",
    location: "Innovation Hub, Tebessa University",
    description: "Join us for an evening of networking and inspiring talks from local tech leaders.",
    imageUrl: "https://picsum.photos/seed/event1/400/250",
    imageHint: "technology conference"
  },
  {
    id: "2",
    title: "Startup Pitch Competition",
    date: "November 5, 2024",
    time: "2:00 PM - 5:00 PM",
    location: "Main Auditorium, City Center",
    description: "Witness the next generation of entrepreneurs pitch their groundbreaking ideas.",
    imageUrl: "https://picsum.photos/seed/event2/400/250",
    imageHint: "startup pitch"
  },
  {
    id: "3",
    title: "AI & Future Tech Workshop",
    date: "November 12, 2024",
    time: "9:00 AM - 4:00 PM",
    location: "Faculty of Sciences, Tebessa",
    description: "A full-day hands-on workshop exploring the latest advancements in AI.",
    imageUrl: "https://picsum.photos/seed/event3/400/250",
    imageHint: "AI workshop"
  },
];

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>(initialEventsData);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const handleDeleteEvent = (eventId: string) => {
    setEvents(prevEvents => prevEvents.filter(event => event.id !== eventId));
    toast({
      title: "Event Deleted",
      description: `Event (ID: ${eventId}) has been removed. (This is a demo and changes are not persisted)`,
      variant: "default"
    });
  };

  const handleEditEvent = (eventTitle: string) => {
    toast({
      title: "Edit Event",
      description: `Edit functionality for "${eventTitle}" is coming soon. For now, you can delete and re-add the event with new details.`,
    });
  };

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.date.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Event Management</h1>
          <p className="text-foreground/80">
            Add, view, edit, and delete events.
          </p>
        </div>
        {/* Add New Event button moved to CardHeader */}
      </div>

      <Card className="shadow-xl">
        <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search events..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow sm:max-w-md"
                    />
                </div>
                <Button asChild className="shadow-md hover:shadow-lg transition-shadow w-full sm:w-auto">
                  <Link href="/events/create">
                    <PlusCircle className="mr-2 h-5 w-5" /> Add New Event
                  </Link>
                </Button>
            </div>
        </CardHeader>
        <CardContent>
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>
                {events.length === 0 ? "No events have been created yet." : "No events match your search criteria."}
              </p>
               {events.length > 0 && searchTerm && (
                 <Button variant="link" onClick={() => setSearchTerm('')}>Clear search</Button>
               )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px] sm:w-[100px]">Image</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEvents.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell>
                        {event.imageUrl ? (
                           <Image
                            src={event.imageUrl}
                            alt={event.title}
                            width={80}
                            height={50}
                            className="rounded-md object-cover aspect-[16/10]"
                            data-ai-hint={event.imageHint || "event image"}
                            onError={(e) => {
                              // Fallback for broken images
                              e.currentTarget.style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                const fallback = document.createElement('div');
                                fallback.className = "w-[80px] h-[50px] flex items-center justify-center bg-muted rounded-md";
                                fallback.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-image-off h-6 w-6 text-muted-foreground"><path d="M21.44 21.44a1 1 0 0 1-1.41 0L2.59 4.03A1 1 0 0 1 4 2.59l17.41 17.41a1 1 0 0 1 0 1.44Z"/><path d="M10.5 10.5a4 4 0 1 1-5.03-5.03"/><path d="M14 14a3 3 0 0 1-4.12-.1L4.5 19.27A2 2 0 0 0 6.33 21h11.34A2 2 0 0 0 19.5 19.27l-2.88-4.32"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
                                parent.appendChild(fallback);
                              }
                            }}
                          />
                        ) : (
                          <div className="w-[80px] h-[50px] flex items-center justify-center bg-muted rounded-md" data-ai-hint="placeholder image">
                             <ImageOff className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium min-w-[150px]">{event.title}</TableCell>
                      <TableCell className="min-w-[180px]">{event.date} &bull; {event.time}</TableCell>
                      <TableCell className="min-w-[200px]">{event.location}</TableCell>
                      <TableCell className="text-right space-x-1 sm:space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditEvent(event.title)}>
                          <Edit className="h-3 w-3 sm:mr-1" /> <span className="hidden sm:inline">Edit</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                              <Trash2 className="h-3 w-3 sm:mr-1" /> <span className="hidden sm:inline">Delete</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the event &quot;{event.title}&quot;.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteEvent(event.id)}>
                                Yes, delete event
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
