
"use client";

import React, { useState, useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Trash2, PlusCircle, Building, LogIn, Users, User, BookOpen } from "lucide-react";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AppUser } from '@/types';
import { addStartup } from '@/data/startups';
import { startupSubmissionSchema, type StartupSubmissionFormData } from '@/schemas/startup';
import { useTranslation } from '@/hooks/useTranslation';
import { FACULTY_OPTIONS } from '@/constants';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function SubmitStartupPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    const userStr = localStorage.getItem('loggedInUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr) as AppUser);
    }
    setIsLoading(false);
  }, []);

  const form = useForm<StartupSubmissionFormData>({
    resolver: zodResolver(startupSubmissionSchema),
    defaultValues: {
      name: "",
      description: "",
      department: "",
      projectType: "startup",
      studentIds: [],
      teacherIds: [currentUser?.email || ""],
    },
  });

  const studentIds = useWatch({ control: form.control, name: 'studentIds' });
  const teacherIds = useWatch({ control: form.control, name: 'teacherIds' });
  const appendStudent = () => form.setValue('studentIds', [...form.getValues('studentIds'), '']);
  const removeStudent = (index: number) => form.setValue(
    'studentIds',
    form.getValues('studentIds').filter((_, itemIndex) => itemIndex !== index),
  );
  const appendTeacher = () => form.setValue('teacherIds', [...form.getValues('teacherIds'), '']);
  const removeTeacher = (index: number) => form.setValue(
    'teacherIds',
    form.getValues('teacherIds').filter((_, itemIndex) => itemIndex !== index),
  );

  useEffect(() => {
    if (currentUser && form.getValues('teacherIds').length === 0) {
      form.setValue('teacherIds', [currentUser.email]);
    }
  }, [currentUser, form]);

  const onSubmit = async (values: StartupSubmissionFormData) => {
    if (!currentUser) {
      toast({ title: "Authentication Error", description: "You must be logged in.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      await addStartup(values);
      
      toast({
        title: "Project Submitted!",
        description: `Your project, "${values.name}", has been submitted for admin approval.`,
      });
      router.push('/profile/dashboard');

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
                <p className="mb-4">{t('auth.pleaseLogin')} to submit a project.</p>
                <Button asChild><Link href="/auth/login"><LogIn className="mr-2 h-4 w-4"/>{t('login')}</Link></Button>
            </CardContent>
        </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 animate-fade-in">
      <Card className="shadow-2xl animate-fade-in-up">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Building className="h-8 w-8 text-primary" />
            <div>
                <CardTitle className="text-3xl font-bold text-primary">Submit Your Project</CardTitle>
                 <CardDescription className="text-foreground/80">
                    Tell us about your innovative project. Once submitted, it will be reviewed by an administrator.
                </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-8">
               <div className="space-y-4 p-4 border rounded-lg">
                  <h3 className="text-lg font-medium text-primary flex items-center"><BookOpen className="mr-2 h-5 w-5" /> Project Details</h3>
                  <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Project Name</FormLabel><FormControl><Input placeholder="Your innovative project's name" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Describe your project's mission and goals." rows={5} {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="department" render={({ field }) => (<FormItem><FormLabel>Department</FormLabel><FormControl><Input placeholder="e.g., Computer Science" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="projectType" render={({ field }) => (
                    <FormItem className="space-y-3"><FormLabel>Project Type</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                          <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="startup" /></FormControl><FormLabel className="font-normal">Startup</FormLabel></FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="classic" /></FormControl><FormLabel className="font-normal">Classic</FormLabel></FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
               </div>

               <div className="space-y-4 p-4 border rounded-lg">
                  <h3 className="text-lg font-medium text-primary flex items-center"><User className="mr-2 h-5 w-5" /> Responsible Professors</h3>
                  {teacherIds.map((_, index) => (
                    <div key={index} className="flex items-center gap-2">
                       <FormField control={form.control} name={`teacherIds.${index}`} render={({ field }) => (
                          <FormItem className="flex-grow"><FormLabel className="sr-only">Professor Email</FormLabel><FormControl><Input placeholder="professor@email.com" {...field} disabled={index === 0} /></FormControl><FormMessage /></FormItem>
                       )} />
                       {index > 0 && <Button type="button" variant="destructive" size="icon" onClick={() => removeTeacher(index)}><Trash2 className="h-4 w-4" /></Button>}
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={appendTeacher}><PlusCircle className="mr-2 h-4 w-4" /> Add Professor</Button>
               </div>

               <div className="space-y-4 p-4 border rounded-lg">
                  <h3 className="text-lg font-medium text-primary flex items-center"><Users className="mr-2 h-5 w-5" /> Student Team</h3>
                  <FormDescription>Add between 1 and 6 students to your team.</FormDescription>
                   {studentIds.map((_, index) => (
                    <div key={index} className="flex items-center gap-2">
                       <FormField control={form.control} name={`studentIds.${index}`} render={({ field }) => (
                          <FormItem className="flex-grow"><FormLabel className="sr-only">Student Email</FormLabel><FormControl><Input placeholder="student@email.com" {...field} /></FormControl><FormMessage /></FormItem>
                       )} />
                       <Button type="button" variant="destructive" size="icon" onClick={() => removeStudent(index)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                   <Button type="button" variant="outline" size="sm" onClick={appendStudent} disabled={studentIds.length >= 6}><PlusCircle className="mr-2 h-4 w-4" /> Add Student</Button>
                   <FormMessage>{form.formState.errors.studentIds?.root?.message}</FormMessage>
               </div>

            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting for Review...</> : "Submit Project for Review"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
