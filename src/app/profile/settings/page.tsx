
"use client";

import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from 'next/image';
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserCircle } from "lucide-react";
import { useTranslation } from '@/hooks/useTranslation';

export default function ProfileSettingsPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    const savedImage = localStorage.getItem('profilePictureUrl');
    if (savedImage) {
      setPreviewUrl(savedImage);
    }
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      // Basic file validation (optional)
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: t('profileSettings.toast.fileTooLarge.title'),
          description: t('profileSettings.toast.fileTooLarge.description'),
          variant: "destructive",
        });
        event.target.value = ""; // Clear the input
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        toast({
          title: t('profileSettings.toast.invalidFileType.title'),
          description: t('profileSettings.toast.invalidFileType.description'),
          variant: "destructive",
        });
        event.target.value = ""; // Clear the input
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedFile(null);
      // Revert to saved image or null if selection is cleared
      const savedImage = localStorage.getItem('profilePictureUrl');
      setPreviewUrl(savedImage); 
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile && !previewUrl) { 
      toast({
        title: t('profileSettings.toast.noImageSelected.title'),
        description: t('profileSettings.toast.noImageSelected.description'),
        variant: "default", 
      });
      return;
    }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
    try {
      if (previewUrl) { 
        localStorage.setItem('profilePictureUrl', previewUrl);
        window.dispatchEvent(new CustomEvent('profileUpdated'));
      }
      toast({
        title: t('profileSettings.toast.profileUpdated.title'),
        description: t('profileSettings.toast.profileUpdated.description'),
      });
    } catch (error) {
      toast({
        title: t('profileSettings.toast.updateFailed.title'),
        description: error instanceof Error ? error.message : t('profileSettings.toast.updateFailed.description'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    localStorage.removeItem('profilePictureUrl');
    if (document.getElementById('profilePicture') as HTMLInputElement) {
      (document.getElementById('profilePicture') as HTMLInputElement).value = "";
    }
    window.dispatchEvent(new CustomEvent('profileUpdated')); // Notify header
    toast({
      title: t('profileSettings.toast.pictureRemoved.title'),
      description: t('profileSettings.toast.pictureRemoved.description'),
    });
  };


  return (
    <div className="max-w-2xl mx-auto py-8 animate-fade-in">
      <Card className="shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">{t('profileSettings.title')}</CardTitle>
          <CardDescription className="text-foreground/80">
            {t('profileSettings.description')}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="profilePicture" className="text-lg font-medium block mb-2">{t('profileSettings.picture.label')}</Label>
              <div className="mt-2 flex flex-col items-center space-y-4">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-muted flex items-center justify-center border border-border">
                  {previewUrl ? (
                    <Image src={previewUrl} alt="Profile preview" width={128} height={128} className="object-cover w-full h-full" data-ai-hint="user avatar"/>
                  ) : (
                    <UserCircle className="w-24 h-24 text-muted-foreground" />
                  )}
                </div>
                <Input
                  id="profilePicture"
                  type="file"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleFileChange}
                  className="max-w-xs file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                />
                <p className="text-xs text-muted-foreground">{t('profileSettings.picture.uploadHint')}</p>
                {previewUrl && (
                  <Button variant="link" type="button" onClick={handleRemoveImage} className="text-destructive hover:text-destructive/80">
                    {t('profileSettings.picture.remove')}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('profileSettings.button.saving')}
                </>
              ) : (
                t('profileSettings.button.save')
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
