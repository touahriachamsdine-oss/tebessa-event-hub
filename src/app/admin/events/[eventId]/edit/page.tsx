
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Loader2, Link as LinkIcon, ArrowLeft } from "lucide-react";
import React, { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useParams, useRouter } from "next/navigation";
import type { Event } from "@/types/event";
import { getEventById, getEvents, saveEvents } from "@/data/events";
import Link from "next/link";
import { eventFormSchema, type EventFormData } from "@/schemas/event";

export default function EditEventPage() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [eventNotFound, setEventNotFound] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const eventId = params.eventId as string;

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: "",
      description: "",
      date: undefined,
      time: "",
      location: "",
      capacity: undefined,
      imageUrl: "",
      imageHint: "",
    },
  });

  useEffect(() => {
    if (eventId) {
      const eventToEdit = getEventById(eventId);
      if (eventToEdit) {
        form.reset({
          ...eventToEdit,
          date: eventToEdit.date ? new Date(eventToEdit.date + 'T00:00:00') : undefined, // Ensure date is a Date object
          capacity: eventToEdit.capacity ?? undefined,
          imageUrl: eventToEdit.imageUrl ?? '',
          imageHint: eventToEdit.imageHint ?? '',
        });
        setIsLoading(false);
      } else {
        setEventNotFound(true);
        setIsLoading(false);
        toast({
          title: "Event Not Found",
          description: `Could not find event with ID: ${eventId}`,
          variant: "destructive",
        });
      }
    }
  }, [eventId, form, toast]);

  async function onSubmit(values: EventFormData) {
    setIsSubmitting(true);
    try {
      const currentEvents = getEvents();
      const eventIndex = currentEvents.findIndex(e => e.id === eventId);

      if (eventIndex === -1) {
        toast({ title: "Error", description: "Event not found for update.", variant: "destructive" });
        setIsSubmitting(false);
        return;
      }
      
      const updatedEvent: Event = {
        ...currentEvents[eventIndex],
        ...values,
        date: format(values.date, "yyyy-MM-dd"), // Format date back to YYYY-MM-DD string for storage
        capacity: values.capacity ?? undefined,
        imageUrl: values.imageUrl ?? '',
        imageHint: values.imageHint ?? '',
      };
      
      currentEvents[eventIndex] = updatedEvent;
      saveEvents(currentEvents); // Simulate saving all events

      toast({
        title: "Event Updated!",
        description: `"${values.title}" has been successfully updated.`,
      });
      router.push("/admin/events");
    } catch (error) {
      toast({
        title: "Event Update Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (eventNotFound) {
    return (
      <div className="max-w-3xl mx-auto py-8 text-center">
        <Card className="shadow-2xl">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-destructive">Event Not Found</CardTitle>
            <CardDescription className="text-foreground/80">
              The event you are trying to edit does not exist.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/admin/events">
                <ArrowLeft className="mr-2 h-4 w-4" /> Go back to Event Management
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8">
        <Button asChild variant="outline" className="mb-6">
            <Link href="/admin/events">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Event Management
            </Link>
        </Button>
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">Edit Event</CardTitle>
          <CardDescription className="text-foreground/80">
            Modify the details for &quot;{form.getValues("title")}&quot;.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Annual Tech Conference" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Provide a detailed description of your event..." rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Event Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            // disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() -1))} // Allow past dates for editing
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Event Time</FormLabel>
                      <FormControl>
                        <Input type="time" placeholder="HH:MM" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Tebessa University Auditorium" {...field} />
                    </FormControl>
                    <FormDescription>
                      Specify the venue or address.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Image URL</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="https://example.com/image.jpg" {...field} className="pl-10" />
                      </div>
                    </FormControl>
                     <FormDescription>
                      Provide a direct link to an image for the event.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageHint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image Hint (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., tech conference" {...field} />
                    </FormControl>
                    <FormDescription>
                      1-2 keywords describing the image (e.g., &apos;tech conference&apos;, &apos;music festival&apos;).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacity (Optional)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100" {...field} onChange={event => field.onChange(event.target.value === '' ? undefined : +event.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                 {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
