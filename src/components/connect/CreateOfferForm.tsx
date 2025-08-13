
"use client";

import React, { useState } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2, Briefcase, HelpCircle, ImageIcon } from "lucide-react";
import { offerFormSchema, type OfferFormData } from '@/schemas/offer';
import { createOffer } from '@/data/offers';
import type { AppUser, OfferType } from '@/types';
import { UserRole } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

interface CreateOfferFormProps {
    currentUser: AppUser;
}

export default function CreateOfferForm({ currentUser }: CreateOfferFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    const { t } = useTranslation();

    const isEnterprise = currentUser.role === UserRole.ENTERPRISE;
    const offerType: OfferType = isEnterprise ? 'service' : 'request';

    const form = useForm<OfferFormData>({
        resolver: zodResolver(offerFormSchema),
        defaultValues: {
            title: "",
            description: "",
            price: undefined,
            photoUrls: [],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "photoUrls",
    });

    const onSubmit = async (values: OfferFormData) => {
        setIsSubmitting(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            createOffer(values, currentUser, offerType);
            toast({
                title: t('connect.offerCreated.title'),
                description: t('connect.offerCreated.description'),
            });
            form.reset();
        } catch (error) {
            toast({
                title: t('connect.offerFailed.title'),
                description: String(error),
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="shadow-lg animate-subtle-slide-in-up hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 ease-in-out">
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-xl">
                    {isEnterprise ? <Briefcase className="h-6 w-6 text-primary" /> : <HelpCircle className="h-6 w-6 text-primary" />}
                    {isEnterprise ? t('connect.createService.title') : t('connect.createRequest.title')}
                </CardTitle>
                <CardDescription>
                    {isEnterprise ? t('connect.createService.description') : t('connect.createRequest.description')}
                </CardDescription>
            </CardHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent className="space-y-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t('connect.form.title.label')}</FormLabel>
                                    <FormControl>
                                        <Input placeholder={isEnterprise ? t('connect.form.title.placeholderService') : t('connect.form.title.placeholderRequest')} {...field} />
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
                                    <FormLabel>{t('connect.form.description.label')}</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder={t('connect.form.description.placeholder')} rows={4} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{isEnterprise ? t('connect.form.price.labelService') : t('connect.form.price.labelRequest')}</FormLabel>
                                    <FormControl>
                                        <Input type="number" placeholder="e.g., 15000" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         {isEnterprise && (
                             <div>
                                <FormLabel>{t('connect.form.photos.label')}</FormLabel>
                                <div className="space-y-2 mt-1">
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
                                                        <Input placeholder={t('profile.startup.placeholder.photoUrl', {number: index + 1})} {...field} className="pl-10 rtl:pr-10 rtl:pl-3"/>
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                            )}
                                        />
                                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} className="transform hover:scale-110 hover:-translate-y-0.5 active:scale-90 transition-all duration-200 ease-in-out">
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">{t('profile.startup.button.removePhoto')}</span>
                                        </Button>
                                        </div>
                                    ))}
                                    {fields.length < 3 && (
                                        <Button type="button" variant="outline" onClick={() => append("")} disabled={fields.length >= 3} className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
                                            <PlusCircle className="mr-2 h-4 w-4" /> {t('connect.form.photos.add')}
                                        </Button>
                                    )}
                                </div>
                             </div>
                         )}
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {t('connect.form.submitting')}
                                </>
                            ) : (
                                <>
                                 <PlusCircle className="mr-2 h-4 w-4" />
                                 {t('connect.form.submit')}
                                </>
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Form>
        </Card>
    );
}
