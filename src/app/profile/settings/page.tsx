
"use client";

import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from 'next/image';
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserCircle, KeyRound, ShieldAlert } from "lucide-react";
import { useTranslation } from '@/hooks/useTranslation';
import type { AppUser } from '@/types';
import { UserRole } from '@/types';
import { getUsers } from '@/data/users'; 
import { Separator } from '@/components/ui/separator';
import PasswordSettingsForm from '@/components/profile/PasswordSettingsForm';

export default function ProfileSettingsPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPictureSubmitting, setIsPictureSubmitting] = useState(false);
  
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

  const { toast } = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    const loadData = async () => {
      const userStr = localStorage.getItem('loggedInUser');
      if (userStr) {
        const parsedUser: AppUser = JSON.parse(userStr);
        const allUsers = await getUsers();
        const fullUserDetails = allUsers.find(u => u.email === parsedUser.email);
        setCurrentUser(fullUserDetails || parsedUser); 
      }
      const savedImage = localStorage.getItem('profilePictureUrl');
      if (savedImage) {
        setPreviewUrl(savedImage);
      }
    };
    loadData();
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: t('profileSettings.toast.fileTooLarge.title'), description: t('profileSettings.toast.fileTooLarge.description'), variant: "destructive" });
        event.target.value = "";
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        toast({ title: t('profileSettings.toast.invalidFileType.title'), description: t('profileSettings.toast.invalidFileType.description'), variant: "destructive" });
        event.target.value = "";
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setSelectedFile(null);
      setPreviewUrl(localStorage.getItem('profilePictureUrl'));
    }
  };

  const handlePictureSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile && !previewUrl) {
      toast({ title: t('profileSettings.toast.noImageSelected.title'), description: t('profileSettings.toast.noImageSelected.description'), variant: "default" });
      return;
    }
    setIsPictureSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    try {
      if (previewUrl) {
        localStorage.setItem('profilePictureUrl', previewUrl);
        window.dispatchEvent(new CustomEvent('profileUpdated'));
      }
      toast({ title: t('profileSettings.toast.profileUpdated.title'), description: t('profileSettings.toast.profileUpdated.description') });
    } catch (error) {
      toast({ title: t('profileSettings.toast.updateFailed.title'), description: error instanceof Error ? error.message : t('profileSettings.toast.updateFailed.description'), variant: "destructive" });
    } finally {
      setIsPictureSubmitting(false);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    localStorage.removeItem('profilePictureUrl');
    const fileInput = document.getElementById('profilePicture') as HTMLInputElement | null;
    if (fileInput) fileInput.value = "";
    window.dispatchEvent(new CustomEvent('profileUpdated'));
    toast({ title: t('profileSettings.toast.pictureRemoved.title'), description: t('profileSettings.toast.pictureRemoved.description') });
  };
  
  const getUserRoleText = (role?: UserRole) => {
    if (!role) return 'N/A';
    if (role === UserRole.STUDENT) return t('registerForm.userRoles.student');
    if (role === UserRole.TEACHER) return t('registerForm.userRoles.teacher');
    if (role === UserRole.LAB_STAFF) return t('registerForm.userRoles.lab_staff');
    if (role === UserRole.ALUMNI) return t('registerForm.userRoles.alumni');
    if (role === UserRole.ORGANIZER) return t('registerForm.userRoles.organizer');
    if (role === UserRole.ADMIN) return t('admin.users.role.admin');
    return role;
  };


  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8 animate-fade-in">
      <Card className="shadow-2xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary flex items-center">
            <UserCircle className="mr-3 h-8 w-8 rtl:ml-3 rtl:mr-0" />
            {t('profileSettings.title')}
          </CardTitle>
          <CardDescription className="text-foreground/80">
            {t('profileSettings.description')}
          </CardDescription>
        </CardHeader>
      </Card>

      {currentUser && (
        <Card className="shadow-xl animate-subtle-slide-in-up hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ease-in-out" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle className="text-xl text-primary">{t('profileSettings.accountInfo.title')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between"><span>{t('registerForm.label.name')}:</span> <span className="font-medium text-foreground/90">{currentUser.name} {currentUser.familyName}</span></div>
            <div className="flex justify-between"><span>{t('registerForm.label.email')}:</span> <span className="font-medium text-foreground/90">{currentUser.email}</span></div>
            <div className="flex justify-between"><span>{t('registerForm.label.role')}:</span> <span className="font-medium text-foreground/90">{getUserRoleText(currentUser.role)}</span></div>
            {currentUser.faculty && <div className="flex justify-between"><span>{t('registerForm.label.faculty')}:</span> <span className="font-medium text-foreground/90">{currentUser.faculty}</span></div>}
            {currentUser.startupAffiliation && <div className="flex justify-between"><span>{t('registerForm.label.startupAffiliation')}:</span> <span className="font-medium text-foreground/90">{currentUser.startupAffiliation}</span></div>}
          </CardContent>
        </Card>
      )}

      <Card className="shadow-xl animate-subtle-slide-in-up hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ease-in-out" style={{ animationDelay: '0.2s' }}>
        <CardHeader>
          <CardTitle className="text-xl text-primary">{t('profileSettings.picture.title')}</CardTitle>
        </CardHeader>
        <form onSubmit={handlePictureSubmit}>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="profilePicture" className="text-base font-medium block mb-2">{t('profileSettings.picture.label')}</Label>
              <div className="mt-2 flex flex-col items-center space-y-4">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-muted flex items-center justify-center border border-border shadow-inner">
                  {previewUrl ? (
                    <Image src={previewUrl} alt={t('profileSettings.picture.altPreview')} width={128} height={128} className="object-cover w-full h-full" data-ai-hint="user avatar"/>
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
                  <Button variant="link" type="button" onClick={handleRemoveImage} className="text-destructive hover:text-destructive/80 text-sm">
                    {t('profileSettings.picture.remove')}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isPictureSubmitting}>
              {isPictureSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t('profileSettings.button.savingPicture')}</> : t('profileSettings.button.savePicture')}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Separator className="my-8" />

      {currentUser && <PasswordSettingsForm currentUser={currentUser} />}

    </div>
  );
}
