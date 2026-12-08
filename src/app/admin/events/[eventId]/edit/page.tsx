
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
import { format, parseISO } from "date-fns";
import { CalendarIcon, Loader2, Link as LinkIcon, ArrowLeft, Paperclip, BookOpen } from "lucide-react";
import React, { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useParams, useRouter, notFound } from "next/navigation";
import type { Event, EventCategory } from "@/types/event";
import Link from "next/link";
import { eventFormSchema, type EventFormData } from "@/schemas/event";
import { useTranslation } from "@/hooks/useTranslation";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { useNeonDoc } from "@/hooks/use-neon-doc";
import { updateDocument } from "@/lib/neon-client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const DEFAULT_EVENT_IMAGE_URL = "https://placehold.co/800x600.png";
const DEFAULT_EVENT_IMAGE_HINT = "startup illustration";

const eventCategories: { value: EventCategory, labelKey: string }[] = [
    { value: 'workshop', labelKey: 'analytics.category.workshops'},
    { value: 'meetup', labelKey: 'analytics.category.meetups'},
    { value: 'competition', labelKey: 'analytics.category.competitions'},
    { value: 'seminar', labelKey: 'analytics.category.seminars'},
    { value: 'other', labelKey: 'lab.inventory.category.other'},
];

export default function EditEventPage() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const eventId = params.eventId as string;
  const { t } = useTranslation();
  const { data: eventToEdit, isLoading, error } = useNeonDoc<Event>('events', eventId);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: "",
      description: "",
      date: undefined,
      time: "",
      location: "",
      category: undefined,
      capacity: undefined,
      imageUrl: "",
      imageHint: "",
      materialsUrl: "",
    },
  });

  useEffect(() => {
    if (eventToEdit) {
      form.reset({
        ...eventToEdit,
        date: eventToEdit.date ? parseISO(eventToEdit.date) : undefined,
        capacity: eventToEdit.capacity ?? undefined,
        imageUrl: eventToEdit.imageUrl?.includes("placehold.co") ? "" : (eventToEdit.imageUrl || ""),
        imageHint: eventToEdit.imageHint || (eventToEdit.imageUrl ? DEFAULT_EVENT_IMAGE_HINT : ""),
        materialsUrl: eventToEdit.materialsUrl || "",
      });
    }
  }, [eventToEdit, form]);
  

  async function onSubmit(values: EventFormData) {
    setIsSubmitting(true);
    if (!eventId) {
        toast({ title: "Error", description: "Database connection not found.", variant: "destructive"});
        setIsSubmitting(false);
        return;
    }

    try {
      const updatedEventData = {
        ...values,
        date: format(values.date, "yyyy-MM-dd"), 
        capacity: values.capacity ?? null,
        imageUrl: values.imageUrl || DEFAULT_EVENT_IMAGE_URL,
        imageHint: values.imageHint || (values.imageUrl ? DEFAULT_EVENT_IMAGE_HINT : ""),
      };
      
      await updateDocument('events', eventId, updatedEventData);

      toast({
        title: t('eventForm.toast.eventUpdated.title'),
        description: t('eventForm.toast.eventUpdated.description', { eventTitle: values.title }),
      });
      router.push("/admin/events");
    } catch (error) {
      toast({
        title: t('eventForm.toast.eventUpdateFailed.title'),
        description: error instanceof Error ? error.message : t('eventForm.toast.eventUpdateFailed.description'),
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

  if (!eventToEdit && !isLoading) {
     notFound();
  }

  return (
    <div className="max-w-3xl mx-auto py-8 animate-fade-in">
        <Button asChild variant="outline" className="mb-6 transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
            <Link href="/admin/events">
                <ArrowLeft className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
                {t('eventForm.backToAdminEvents')}
            </Link>
        </Button>
      <Card className="shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">{t('eventForm.edit.title')}</CardTitle>
          <CardDescription className="text-foreground/80">
            {t('eventForm.edit.descriptionPrefix')} &quot;{form.getValues("title")}&quot;.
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
                    <FormLabel>{t('eventForm.label.title')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('eventForm.placeholder.title')} {...field} />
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
                    <FormLabel>{t('eventForm.label.description')}</FormLabel>
                    <FormControl>
                      <Textarea placeholder={t('eventForm.placeholder.description')} rows={5} {...field} />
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
                      <FormLabel>{t('eventForm.label.date')}</FormLabel>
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
                              <CalendarIcon className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
                              {field.value ? format(field.value, "PPP") : <span>{t('eventForm.placeholder.date')}</span>}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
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
                      <FormLabel>{t('eventForm.label.time')}</FormLabel>
                      <FormControl>
                        <Input type="time" placeholder={t('eventForm.placeholder.time')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
               <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>{t('lab.inventory.form.category')}</FormLabel>
                         <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder={t('lab.inventory.placeholder.category')} />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {eventCategories.map(cat => (
                                    <SelectItem key={cat.value} value={cat.value}>{t(cat.labelKey)}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('eventForm.label.location')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('eventForm.placeholder.location')} {...field} />
                    </FormControl>
                    <FormDescription>
                      {t('eventForm.description.location')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="materialsUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('eventForm.label.materialsUrl')}</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Paperclip className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground rtl:right-3 rtl:left-auto" />
                        <Input placeholder={t('eventForm.placeholder.materialsUrl')} {...field} className="pl-10 rtl:pr-10 rtl:pl-3" />
                      </div>
                    </FormControl>
                     <FormDescription>
                      {t('eventForm.description.materialsUrl')}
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
                    <FormLabel>{t('eventForm.label.imageUrl')}</FormLabel>
                    <div className="space-y-3">
                      <ImageUploadField value={field.value} onChange={(url) => field.onChange(url)} />
                      <p className="text-sm text-muted-foreground">{t('eventForm.upload.orUrl')}</p>
                      <FormControl>
                        <div className="relative">
                          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground rtl:right-3 rtl:left-auto" />
                          <Input placeholder={t('eventForm.placeholder.imageUrl')} {...field} className="pl-10 rtl:pr-10 rtl:pl-3" />
                        </div>
                      </FormControl>
                    </div>
                     <FormDescription>
                      {t('eventForm.description.imageUrl')}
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
                    <FormLabel>{t('eventForm.label.imageHint')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('eventForm.placeholder.imageHint')} {...field} />
                    </FormControl>
                    <FormDescription>
                     {t('eventForm.description.imageHint')}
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
                    <FormLabel>{t('eventForm.label.capacity')}</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder={t('eventForm.placeholder.capacity')} {...field} onChange={event => field.onChange(event.target.value === '' ? undefined : +event.target.value)} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting}>
                 {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin rtl:ml-2 rtl:mr-0" />
                    {t('eventForm.button.savingChanges')}
                  </>
                ) : (
                  t('eventForm.button.saveChanges')
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
