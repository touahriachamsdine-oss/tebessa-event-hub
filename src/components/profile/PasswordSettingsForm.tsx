
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, KeyRound, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { useTranslation } from '@/hooks/useTranslation';
import type { AppUser } from '@/types';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, type ChangePasswordFormData } from '@/schemas/profile';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";

interface PasswordSettingsFormProps {
    currentUser: AppUser;
}

export default function PasswordSettingsForm({ currentUser }: PasswordSettingsFormProps) {
    const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

    const { toast } = useToast();
    const { t } = useTranslation();

    const passwordForm = useForm<ChangePasswordFormData>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmNewPassword: "",
        },
    });

    const handlePasswordSubmit = async (values: ChangePasswordFormData) => {
        if (!currentUser) return;
        setIsPasswordSubmitting(true);
        try {
            const response = await fetch(`/api/app-users/${encodeURIComponent(currentUser.id)}/password`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(values)
            });
            const result = await response.json() as { error?: string };
            if (!response.ok) {
                if (result.error === 'invalid_current_password') {
                    passwordForm.setError('currentPassword', {
                        type: 'manual',
                        message: t('profileSettings.toast.invalidCurrentPassword.description')
                    });
                    throw new Error(t('profileSettings.toast.invalidCurrentPassword.description'));
                }
                throw new Error(result.error || t('profileSettings.toast.passwordChangeFailed.description'));
            }
            toast({ title: t('profileSettings.toast.passwordChanged.title'), description: t('profileSettings.toast.passwordChanged.description') });
            passwordForm.reset();
        } catch (error) {
            toast({
                title: t('profileSettings.toast.passwordChangeFailed.title'),
                description: error instanceof Error ? error.message : t('profileSettings.toast.passwordChangeFailed.description'),
                variant: 'destructive'
            });
        } finally {
            setIsPasswordSubmitting(false);
        }
    };

    return (
        <Card className="shadow-xl animate-subtle-slide-in-up hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ease-in-out" style={{ animationDelay: '0.3s' }}>
            <CardHeader>
            <CardTitle className="text-xl text-primary flex items-center">
                <KeyRound className="mr-2 h-6 w-6 rtl:ml-2 rtl:mr-0" />
                {t('profileSettings.password.title')}
            </CardTitle>
            </CardHeader>
            <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}>
                <CardContent className="space-y-4">
                {currentUser?.email === 'ironchamse@gmail.com' && (
                    <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-start gap-2">
                        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                        <span>{t('profileSettings.password.defaultAdminWarning')}</span>
                    </div>
                )}
                <FormField
                    control={passwordForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('profileSettings.password.current')}</FormLabel>
                        <FormControl>
                        <div className="relative">
                            <Input type={showCurrentPassword ? "text" : "password"} placeholder="********" {...field} className="pr-10 rtl:pl-10 rtl:pr-3"/>
                            <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-0 rtl:right-auto" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                            {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={passwordForm.control}
                    name="newPassword"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('profileSettings.password.new')}</FormLabel>
                        <FormControl>
                        <div className="relative">
                            <Input type={showNewPassword ? "text" : "password"} placeholder={t('registerForm.placeholder.password')} {...field} className="pr-10 rtl:pl-10 rtl:pr-3"/>
                            <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-0 rtl:right-auto" onClick={() => setShowNewPassword(!showNewPassword)}>
                            {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        </FormControl>
                        <FormDescription>{t('registerForm.description.password')}</FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={passwordForm.control}
                    name="confirmNewPassword"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('profileSettings.password.confirmNew')}</FormLabel>
                        <FormControl>
                        <div className="relative">
                            <Input type={showConfirmNewPassword ? "text" : "password"} placeholder={t('registerForm.placeholder.confirmPassword')} {...field} className="pr-10 rtl:pl-10 rtl:pr-3"/>
                            <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-0 rtl:right-auto" onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}>
                            {showConfirmNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                        </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                </CardContent>
                <CardFooter>
                <Button type="submit" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isPasswordSubmitting}>
                    {isPasswordSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t('profileSettings.button.changingPassword')}</> : t('profileSettings.button.changePassword')}
                </Button>
                </CardFooter>
            </form>
            </Form>
        </Card>
    );
}
