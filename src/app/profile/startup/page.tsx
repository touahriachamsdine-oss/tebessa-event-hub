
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Trash2, PlusCircle, Building, Info, Image as ImageIcon, LogIn, Users } from "lucide-react";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AppUser, Startup } from '@/types';
import { getStartupById, updateStartup, getStartupByName } from '@/data/startups';
import { startupProfileSchema, type StartupProfileFormData } from '@/schemas/startup';
import { useTranslation } from '@/hooks/useTranslation';
import Image from 'next/image';

export default function ManageStartupPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [startup, setStartup] = useState<Startup | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const { t } = useTranslation();

  const form = useForm<StartupProfileFormData>({
    resolver: zodResolver(startupProfileSchema),
    defaultValues: {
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
    const loadData = async () => {
        const userStr = localStorage.getItem('loggedInUser');
        if (userStr) {
            const parsedUser: AppUser = JSON.parse(userStr);
            setCurrentUser(parsedUser);
            if (parsedUser.startupAffiliation) {
                const affiliatedStartup = await getStartupByName(parsedUser.startupAffiliation) || await getStartupById(parsedUser.startupId || '');
                if (affiliatedStartup) {
                    setStartup(affiliatedStartup);
                    form.reset({
                        description: affiliatedStartup.description || "",
                        website: affiliatedStartup.website || "",
                        photoUrls: Array.isArray(affiliatedStartup.photoUrls) ? affiliatedStartup.photoUrls : [],
                    });
                }
            }
        } else {
            router.push('/auth/login');
        }
        setIsLoading(false);
    }
    loadData();
  }, [router, form]);

  const onSubmit = async (values: StartupProfileFormData) => {
    if (!startup || !currentUser) return;

    // Only allow editing if user is part of the startup team
    const isTeamMember = startup.studentIds.includes(currentUser.email) || startup.teacherIds.includes(currentUser.email);
    if (!isTeamMember) {
        toast({ title: "Unauthorized", description: "You are not a member of this startup's team.", variant: "destructive"});
        return;
    }

    setIsSubmitting(true);
    try {
      const updatedData = {
        description: values.description,
        website: values.website,
        photoUrls: values.photoUrls || [],
      };
      
      const result = await updateStartup(startup.id, updatedData);
      if (result) {
        setStartup(result); 
         toast({
            title: t('profile.startup.toast.success.title'),
            description: t('profile.startup.toast.success.description', { startupName: startup.name }),
         });
      } else {
        throw new Error("Failed to update startup.");
      }
    } catch (error) {
      toast({
        title: t('profile.startup.toast.error.title'),
        description: error instanceof Error ? error.message : t('profile.startup.toast.error.description'),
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
         <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
            <Card className="w-full max-w-md text-center shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
                <CardHeader><CardTitle>{t('auth.accessDenied')}</CardTitle></CardHeader>
                <CardContent>
                    <p>{t('auth.pleaseLogin')}</p>
                    <Button asChild className="mt-4 transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out"><Link href="/auth/login">{t('login')}</Link></Button>
                </CardContent>
            </Card>
        </div>
    );
  }
  
  if (!startup) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
        <Card className="w-full max-w-lg text-center shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
          <CardHeader>
            <Building className="h-12 w-12 mx-auto text-primary mb-4" />
            <CardTitle className="text-2xl font-bold text-primary">{t('profile.startup.noAffiliation.title')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/80 mb-6">
              {currentUser.startupAffiliation 
                ? t('profile.startup.notFound.description', { startupName: currentUser.startupAffiliation })
                : t('profile.startup.noAffiliation.description')}
            </p>
            <p className="text-sm text-muted-foreground">
                {t('profile.startup.noAffiliation.adminNote')}
            </p>
            {currentUser.startupAffiliation && startup?.status === 'pending_approval' && (
                 <Alert variant="default" className="mt-4 text-left bg-primary/10 border-primary/30">
                    <Info className="h-4 w-4 !text-primary" />
                    <AlertTitle className="!text-primary">{t('profile.startup.status.pending_approval')}</AlertTitle>
                    <AlertDescription>{t('profile.startup.status.pending_approval_desc')}</AlertDescription>
                </Alert>
            )}
             {currentUser.startupAffiliation && startup?.status === 'rejected' && (
                 <Alert variant="destructive" className="mt-4 text-left">
                    <Info className="h-4 w-4" />
                    <AlertTitle>{t('profile.startup.status.rejected')}</AlertTitle>
                    <AlertDescription>{t('profile.startup.status.rejected_desc')}</AlertDescription>
                </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }


  const getStatusText = (status: Startup['status']) => {
    switch (status) {
      case 'pending_approval': return t('admin.startups.statusText.pending_approval');
      case 'approved': return t('admin.startups.statusText.approved');
      case 'rejected': return t('admin.startups.statusText.rejected');
      default: return status;
    }
  };

  const isFounder = startup.studentIds[0] === currentUser.email;

  return (
    <div className="max-w-3xl mx-auto py-8 animate-fade-in">
      <Card className="shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building className="h-8 w-8 text-primary" />
              <div>
                  <CardTitle className="text-3xl font-bold text-primary">{startup.name}</CardTitle>
                  <CardDescription className="text-foreground/80">
                      {t('profile.startup.description', { startupName: startup.name })} (Status: <span className={`font-semibold ${
                          startup.status === 'approved' ? 'text-green-600' :
                          startup.status === 'pending_approval' ? 'text-yellow-600' : 'text-red-600'
                      }`}>{getStatusText(startup.status)}</span>)
                  </CardDescription>
              </div>
            </div>
            {isFounder && (
                 <Button asChild variant="outline">
                    <Link href="/profile/startup/team">
                        <Users className="mr-2 h-4 w-4" />
                        Manage Team
                    </Link>
                </Button>
            )}
          </div>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
                {startup.status === 'rejected' && (
                    <Alert variant="destructive">
                        <Info className="h-4 w-4" />
                        <AlertTitle>{t('profile.startup.status.rejected')}</AlertTitle>
                        <AlertDescription>{t('profile.startup.status.rejected_edit_disabled')}</AlertDescription>
                    </Alert>
                )}

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.startup.label.description')}</FormLabel>
                    <FormControl>
                      <Textarea placeholder={t('profile.startup.placeholder.description')} rows={5} {...field} disabled={startup.status === 'rejected'}/>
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
                    <FormLabel>{t('profile.startup.label.website')}</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder={t('profile.startup.placeholder.website')} {...field} disabled={startup.status === 'rejected'}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div>
                <FormLabel>{t('profile.startup.label.photos')}</FormLabel>
                <div className="space-y-3 mt-1">
                  {fields.map((item, index) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <FormField
                        control={form.control}
                        name={`photoUrls.${index}`}
                        render={({ field }) => (
                          <FormItem className="flex-grow">
                            <FormControl>
                               <div className="relative">
                                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground rtl:right-3 rtl:left-auto" />
                                <Input placeholder={t('profile.startup.placeholder.photoUrl', {number: index + 1})} {...field} disabled={startup.status === 'rejected'} className="pl-10 rtl:pr-10 rtl:pl-3"/>
                               </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} disabled={startup.status === 'rejected'} className="transform hover:scale-110 hover:-translate-y-0.5 active:scale-90 transition-all duration-200 ease-in-out">
                        <Trash2 className="h-4 w-4" />
                         <span className="sr-only">{t('profile.startup.button.removePhoto')}</span>
                      </Button>
                    </div>
                  ))}
                  {fields.length < 5 && (
                    <Button type="button" variant="outline" onClick={() => append("")} disabled={startup.status === 'rejected' || fields.length >= 5} className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
                      <PlusCircle className="mr-2 h-4 w-4" /> {t('profile.startup.button.addPhotoUrl')}
                    </Button>
                  )}
                  {fields.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                        {fields.map((item, index) => form.getValues(`photoUrls.${index}`) && (
                            <div key={`preview-${item.id}`} className="relative aspect-video rounded-md overflow-hidden border animate-scale-in hover:scale-105 transition-transform duration-200 ease-in-out" style={{animationDelay: `${index * 0.1}s`}}>
                                <Image 
                                    src={form.getValues(`photoUrls.${index}`) || "https://placehold.co/200x150.png"} 
                                    alt={`${t('profile.startup.photoPreviewAltText', { startupName: startup.name, number: index + 1})}`}
                                    layout="fill"
                                    objectFit="cover"
                                    data-ai-hint="startup image"
                                    onError={(e) => { e.currentTarget.src = "https://placehold.co/200x150.png/destructive/white?text=Error"; }}
                                />
                            </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting || startup.status === 'rejected'}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('profile.startup.button.saving')}
                  </>
                ) : (
                  t('profile.startup.button.save')
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
