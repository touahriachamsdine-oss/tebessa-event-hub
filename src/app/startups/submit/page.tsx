
"use client";

import React, { useState, useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Trash2, PlusCircle, Building, Info, Image as ImageIcon, LogIn } from "lucide-react";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AppUser, Startup } from '@/types';
import { addStartup } from '@/data/startups';
import { startupSubmissionSchema, type StartupSubmissionFormData } from '@/schemas/startup';
import { useTranslation } from '@/hooks/useTranslation';

export default function SubmitStartupPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();

  const form = useForm<StartupSubmissionFormData>({
    resolver: zodResolver(startupSubmissionSchema),
    defaultValues: {
      name: "",
      description: "",
      website: "",
      photoUrls: [],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "photoUrls",
  });

  useEffect(() => {
    const userStr = localStorage.getItem('loggedInUser');
    if (userStr) {
      const parsedUser: { email: string } = JSON.parse(userStr);
      // In a real app, you'd fetch the full user profile
      setCurrentUser(parsedUser as AppUser); 
    }
    setIsLoading(false);
  }, []);

  const onSubmit = async (values: StartupSubmissionFormData) => {
    if (!currentUser) {
      toast({ title: "Authentication Error", description: "You must be logged in to submit a startup.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      await addStartup({
        ...values,
        founderName: `${currentUser.name || 'User'} ${currentUser.familyName || ''}`.trim(),
        founderEmail: currentUser.email,
      });
      
      toast({
        title: "Startup Submitted!",
        description: `Your startup, "${values.name}", has been submitted for admin approval.`,
      });
      router.push('/profile/startup');

    } catch (error) {
      toast({
        title: "Submission Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!currentUser) {
    return (
        <Card className="w-full max-w-md mx-auto text-center shadow-xl animate-fade-in-up">
            <CardHeader>
                <CardTitle>{t('auth.accessDenied')}</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="mb-4">{t('auth.pleaseLogin')} to submit a startup.</p>
                <Button asChild><Link href="/auth/login"><LogIn className="mr-2 h-4 w-4"/>{t('login')}</Link></Button>
            </CardContent>
        </Card>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 animate-fade-in">
      <Card className="shadow-2xl animate-fade-in-up">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Building className="h-8 w-8 text-primary" />
            <div>
                <CardTitle className="text-3xl font-bold text-primary">Submit Your Startup</CardTitle>
                 <CardDescription className="text-foreground/80">
                    Tell us about your innovative project. Once submitted, it will be reviewed by an administrator.
                </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
               <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Startup Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your innovative startup's name" {...field} />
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
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe your startup's mission, goals, and what makes it unique." rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website (Optional)</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder="https://yourstartup.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div>
                <FormLabel>Photos (Optional)</FormLabel>
                <FormDescription>Add up to 5 URLs for logos, product shots, or team photos.</FormDescription>
                <div className="space-y-3 mt-2">
                  {fields.map((item, index) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <FormField
                        control={form.control}
                        name={`photoUrls.${index}`}
                        render={({ field }) => (
                          <FormItem className="flex-grow">
                            <FormControl>
                               <div className="relative">
                                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder={`Photo URL ${index + 1}`} {...field} className="pl-10"/>
                               </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {fields.length < 5 && (
                    <Button type="button" variant="outline" onClick={() => append({ value: "" })}>
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Photo URL
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting for Review...
                  </>
                ) : (
                  "Submit for Review"
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
