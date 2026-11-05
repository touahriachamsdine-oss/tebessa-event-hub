
"use client";

import React, { useState, useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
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
import { Loader2, Info, PlusCircle, Trash2, ArrowLeft, ImageIcon } from "lucide-react";
import Link from 'next/link';
import { getAboutUsContent, saveAboutUsContent } from '@/data/about';
import type { AboutUsContent } from '@/types';
import { aboutUsFormSchema, type AboutUsFormData } from '@/schemas/about';
import { useTranslation } from '@/hooks/useTranslation';
import Image from 'next/image';

export default function ManageAboutUsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<AboutUsFormData>({
    resolver: zodResolver(aboutUsFormSchema),
    defaultValues: {
      description: "",
      imageUrls: [],
      imageHints: [],
      imageDescriptions: [],
    },
  });

  const { fields: imageUrlFields, append: appendImageUrl, remove: removeImageUrl } = useFieldArray({
    control: form.control,
    name: "imageUrls",
  });
   const { fields: imageHintFields, append: appendImageHint, remove: removeImageHint } = useFieldArray({ // Keep for consistency, though not directly iterated
    control: form.control,
    name: "imageHints",
  });
  const { fields: imageDescriptionFields, append: appendImageDescription, remove: removeImageDescription } = useFieldArray({ // Keep for consistency
    control: form.control,
    name: "imageDescriptions",
  });


  useEffect(() => {
    async function loadContent() {
      const currentContent = await getAboutUsContent();
      form.reset({
        description: currentContent.description,
        imageUrls: currentContent.imageUrls,
        imageHints: currentContent.imageHints || currentContent.imageUrls.map(() => ""),
        imageDescriptions: currentContent.imageDescriptions || currentContent.imageUrls.map(() => ""),
      });
      setIsLoading(false);
    }
    loadContent();
  }, [form]);

  const onSubmit = async (values: AboutUsFormData) => {
    setIsSubmitting(true);
    try {
      const contentToSave: AboutUsContent = {
        description: values.description,
        imageUrls: values.imageUrls,
        imageHints: values.imageHints,
        imageDescriptions: values.imageDescriptions,
      };
      await saveAboutUsContent(contentToSave);
      toast({
        title: t('admin.about.toast.success.title'),
        description: t('admin.about.toast.success.description'),
      });
    } catch (error) {
      toast({
        title: t('admin.about.toast.error.title'),
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleAddField = () => {
    // The schema has max(5)
    if (imageUrlFields.length < 5) {
      appendImageUrl("");
      appendImageHint("");
      appendImageDescription("");
    }
  };

  const handleRemoveField = (index: number) => {
    // The schema has min(1) for imageUrls array
    if (imageUrlFields.length > 1) {
      removeImageUrl(index);
      removeImageHint(index);
      removeImageDescription(index);
    } else {
      toast({
        title: t('admin.about.toast.error.title'),
        description: "At least one image set is required.", // Consider adding a specific translation key
        variant: "destructive",
      });
    }
  };


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 animate-fade-in">
      <Button asChild variant="outline" className="mb-6 transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
          {t('admin.about.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Info className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">{t('admin.about.title')}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('admin.about.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('admin.about.label.overallDescription')}</FormLabel>
                    <FormControl>
                      <Textarea placeholder={t('admin.about.placeholder.overallDescription')} rows={8} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div>
                <FormLabel>{t('admin.about.label.imagesSection')}</FormLabel>
                <FormDescription>{t('admin.about.description.imagesSection')}</FormDescription>
                <div className="space-y-4 mt-2">
                  {imageUrlFields.map((item, index) => (
                    <div key={item.id} className="space-y-3 p-4 border rounded-lg shadow-sm animate-subtle-slide-in-up hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-in-out" style={{animationDelay: `${index * 0.1}s`}}>
                      <div className="flex items-end gap-2">
                         <FormField
                          control={form.control}
                          name={`imageUrls.${index}`}
                          render={({ field }) => (
                            <FormItem className="flex-grow">
                              <FormLabel className="text-sm">{t('admin.about.label.imageUrl', { number: index + 1})}</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground rtl:right-3 rtl:left-auto" />
                                  <Input placeholder={t('admin.about.placeholder.imageUrl')} {...field} className="pl-10 rtl:pr-10 rtl:pl-3"/>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="button" 
                          variant="destructive" 
                          size="icon" 
                          onClick={() => handleRemoveField(index)} 
                          className="shrink-0 transform hover:scale-110 hover:-translate-y-0.5 active:scale-90 transition-all duration-200 ease-in-out"
                          disabled={imageUrlFields.length <= 1} // Disable if only one item left
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">{t('admin.about.button.removeImage')}</span>
                        </Button>
                      </div>
                      <FormField
                        control={form.control}
                        name={`imageHints.${index}`}
                        render={({ field }) => (
                            <FormItem className="flex-grow">
                               <FormLabel className="text-sm">{t('admin.about.label.imageHint', { number: index + 1})}</FormLabel>
                               <FormControl>
                                   <Input placeholder={t('admin.about.placeholder.imageHint')} {...field} />
                               </FormControl>
                               <FormMessage />
                            </FormItem>
                        )}
                      />
                       <FormField
                        control={form.control}
                        name={`imageDescriptions.${index}`}
                        render={({ field }) => (
                            <FormItem className="flex-grow">
                               <FormLabel className="text-sm">{t('admin.about.label.imageDescription', { number: index + 1})}</FormLabel>
                               <FormControl>
                                   <Textarea placeholder={t('admin.about.placeholder.imageDescription')} {...field} rows={3} />
                               </FormControl>
                               <FormMessage />
                            </FormItem>
                        )}
                      />
                      {form.watch(`imageUrls.${index}`) && ( // Use watch to reactively update preview
                        <div className="mt-2">
                           <Image 
                            src={form.getValues(`imageUrls.${index}`) || "https://placehold.co/200x150.png"}
                            alt={t('admin.about.imagePreviewAlt', {number: index + 1})}
                            width={200}
                            height={150}
                            className="rounded-md object-cover aspect-video border"
                            data-ai-hint={form.getValues(`imageHints.${index}`) || "office image"}
                            onError={(e) => { e.currentTarget.src = "https://placehold.co/200x150.png/destructive/white?text=Error"; }}
                           />
                        </div>
                      )}
                    </div>
                  ))}
                  {imageUrlFields.length < 5 && (
                    <Button type="button" variant="outline" onClick={handleAddField} className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
                      <PlusCircle className="mr-2 h-4 w-4" /> {t('admin.about.button.addImage')}
                    </Button>
                  )}
                </div>
                {/* Display root-level errors for arrays if any, e.g. from refine */}
                {form.formState.errors.imageUrls?.root && <FormMessage>{form.formState.errors.imageUrls.root.message}</FormMessage>}
                 {form.formState.errors.imageHints?.root && <FormMessage>{form.formState.errors.imageHints.root.message}</FormMessage>}
                 {form.formState.errors.imageDescriptions?.root && <FormMessage>{form.formState.errors.imageDescriptions.root.message}</FormMessage>}
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('admin.about.button.saving')}
                  </>
                ) : (
                  t('admin.about.button.save')
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
