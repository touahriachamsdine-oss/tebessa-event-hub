
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Settings, ArrowLeft, Loader2, Bell, Users, Palette, Globe, Shield, Mail, Info } from "lucide-react";
import { useTranslation } from '@/hooks/useTranslation';
import type { SystemSettings } from '@/types/settings';
import { defaultSystemSettings } from '@/types/settings';
import { getSystemSettings, saveSystemSettings } from '@/data/settings';
// Removed direct import of emailService, as it's configured via saveSystemSettings

export default function SystemSettingsPage() {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [appSettings, setAppSettings] = useState<SystemSettings>(defaultSystemSettings);

  useEffect(() => {
    setAppSettings(getSystemSettings());
    setIsLoading(false);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    let processedValue: string | number | boolean = value;
    if (type === 'number') {
      processedValue = value === '' ? '' : parseInt(value, 10); 
      if (isNaN(processedValue as number) && value !== '') {
        // Keep it as an empty string if parsing fails and input is not empty,
        // allowing form validation to catch it if it's required or invalid.
        // Or set to a default/previous valid value if preferred.
        // For this demo, if it's not empty and not a number, it might become NaN when passed to parseInt
        // but the schema validation for Zod should catch non-numeric inputs if the schema expects a number.
        // For controlled components, best to handle what `parseInt` returns.
        // If value is empty string, `parseInt('')` is NaN. If `0`, it's `0`.
        // We want to allow empty string for optional number fields to clear them.
        // The schema should coerce empty strings to undefined for optional numbers if needed.
        processedValue = value === '' ? undefined : parseInt(value, 10);
      }
    }
    
    setAppSettings(prev => ({ 
      ...prev, 
      [name]: processedValue 
    }));
  };
  
  const handleSwitchChange = (name: keyof SystemSettings, checked: boolean) => {
    setAppSettings(prev => ({ ...prev, [name]: checked }));
  };
  
  const handleSelectChange = (name: keyof SystemSettings, value: string) => {
     setAppSettings(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Ensure numeric fields that might be empty strings are converted to numbers or undefined
    const settingsToSave: SystemSettings = {
      ...appSettings,
      defaultEventCapacity: appSettings.defaultEventCapacity === undefined || appSettings.defaultEventCapacity === null || (typeof appSettings.defaultEventCapacity === 'string' && appSettings.defaultEventCapacity.trim() === '') ? defaultSystemSettings.defaultEventCapacity : Number(appSettings.defaultEventCapacity),
      rateLimitRequests: appSettings.rateLimitRequests === undefined || appSettings.rateLimitRequests === null || (typeof appSettings.rateLimitRequests === 'string' && appSettings.rateLimitRequests.trim() === '') ? defaultSystemSettings.rateLimitRequests : Number(appSettings.rateLimitRequests),
      rateLimitWindowMinutes: appSettings.rateLimitWindowMinutes === undefined || appSettings.rateLimitWindowMinutes === null || (typeof appSettings.rateLimitWindowMinutes === 'string' && appSettings.rateLimitWindowMinutes.trim() === '') ? defaultSystemSettings.rateLimitWindowMinutes : Number(appSettings.rateLimitWindowMinutes),
      smtpPort: appSettings.smtpPort === undefined || appSettings.smtpPort === null || (typeof appSettings.smtpPort === 'string' && appSettings.smtpPort.trim() === '') ? defaultSystemSettings.smtpPort : Number(appSettings.smtpPort),
    };
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000)); 
    
    saveSystemSettings(settingsToSave);
    
    toast({
      title: t('admin.settings.toast.saved.title'),
      description: t('admin.settings.toast.saved.description'),
    });
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="outline" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
          {t('admin.settings.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Settings className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">{t('admin.settings.title')}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('admin.settings.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-8 pt-6">
            {/* General Settings */}
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.1s'}}>
              <h3 className="text-lg font-medium text-primary flex items-center"><Palette className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.settings.general.title')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siteName">{t('admin.settings.general.siteName')}</Label>
                  <Input id="siteName" name="siteName" value={appSettings.siteName} onChange={handleChange} />
                </div>
                <div>
                  <Label htmlFor="globalThemeColor">{t('admin.settings.general.globalThemeColor')}</Label>
                  <Select name="globalThemeColor" value={appSettings.globalThemeColor} onValueChange={(value) => handleSelectChange("globalThemeColor", value)}>
                    <SelectTrigger id="globalThemeColor">
                      <SelectValue placeholder={t('admin.settings.general.selectTheme')}/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="purple">{t('admin.settings.general.theme.purple')}</SelectItem>
                      <SelectItem value="blue">{t('admin.settings.general.theme.blue')}</SelectItem>
                      <SelectItem value="green">{t('admin.settings.general.theme.green')}</SelectItem>
                       <SelectItem value="orange">{t('admin.settings.general.theme.orange')}</SelectItem>
                    </SelectContent>
                  </Select>
                   <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.general.globalThemeDisclaimer')}</p>
                </div>
              </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                    <Label htmlFor="defaultLanguage">{t('admin.settings.general.defaultLanguage')}</Label>
                    <Select name="defaultLanguage" value={appSettings.defaultLanguage} onValueChange={(value) => handleSelectChange("defaultLanguage", value)}>
                        <SelectTrigger id="defaultLanguage">
                        <SelectValue placeholder={t('admin.settings.general.selectLanguage')}/>
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value="en">{t('english')}</SelectItem>
                        <SelectItem value="ar">{t('arabic')}</SelectItem>
                        </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.general.defaultLanguageDisclaimer')}</p>
                </div>
                 <div>
                  <Label htmlFor="timezone">{t('admin.settings.eventUser.timezone')}</Label>
                   <Select name="timezone" value={appSettings.timezone} onValueChange={(value) => handleSelectChange("timezone", value)}>
                    <SelectTrigger id="timezone">
                      <SelectValue placeholder={t('admin.settings.eventUser.selectTimezone')}/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Algiers">{t('admin.settings.eventUser.tz.algiers')}</SelectItem>
                      <SelectItem value="Europe/Paris">{t('admin.settings.eventUser.tz.paris')}</SelectItem>
                      <SelectItem value="America/New_York">{t('admin.settings.eventUser.tz.newYork')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="maintenanceMode" name="maintenanceMode" checked={appSettings.maintenanceMode} onCheckedChange={(checked) => handleSwitchChange("maintenanceMode", checked)} />
                <Label htmlFor="maintenanceMode">{t('admin.settings.general.maintenanceMode')}</Label>
              </div>
            </div>

            {/* Event & User Settings */}
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.2s'}}>
              <h3 className="text-lg font-medium text-primary flex items-center"><Users className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.settings.eventUser.title')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                  <Label htmlFor="defaultEventCapacity">{t('admin.settings.eventUser.defaultCapacity')}</Label>
                  <Input id="defaultEventCapacity" name="defaultEventCapacity" type="number" value={appSettings.defaultEventCapacity || ''} onChange={handleChange} />
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="allowPublicSubmissions" name="allowPublicSubmissions" checked={appSettings.allowPublicSubmissions} onCheckedChange={(checked) => handleSwitchChange("allowPublicSubmissions", checked)} />
                <Label htmlFor="allowPublicSubmissions">{t('admin.settings.eventUser.allowPublicSubmissions')}</Label>
              </div>
            </div>

            {/* Security Settings */}
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.3s'}}>
              <h3 className="text-lg font-medium text-primary flex items-center"><Shield className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.settings.security.title')}</h3>
              <div>
                <Label htmlFor="cspDirectives">{t('admin.settings.security.cspLabel')}</Label>
                <Textarea id="cspDirectives" name="cspDirectives" value={appSettings.cspDirectives} onChange={handleChange} rows={5} placeholder="default-src 'self'; ..." />
                <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.security.cspDescription')}</p>
              </div>
              <div>
                <h4 className="text-md font-medium text-foreground/90">{t('admin.settings.security.rateLimitingTitle')}</h4>
                 <p className="text-xs text-muted-foreground mb-2">{t('admin.settings.security.rateLimitingDescription')}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rateLimitRequests">{t('admin.settings.security.maxAttemptsLabel')}</Label>
                    <Input id="rateLimitRequests" name="rateLimitRequests" type="number" value={appSettings.rateLimitRequests || ''} onChange={handleChange} placeholder="5" />
                  </div>
                  <div>
                    <Label htmlFor="rateLimitWindowMinutes">{t('admin.settings.security.windowMinutesLabel')}</Label>
                    <Input id="rateLimitWindowMinutes" name="rateLimitWindowMinutes" type="number" value={appSettings.rateLimitWindowMinutes || ''} onChange={handleChange} placeholder="15" />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Email Settings */}
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.4s'}}>
               <h3 className="text-lg font-medium text-primary flex items-center"><Mail className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.settings.email.title')}</h3>
               <Alert variant="default" className="bg-primary/5 border-primary/20">
                 <Info className="h-4 w-4 !text-primary" />
                 <AlertTitle className="!text-primary">{t('admin.settings.email.smtpSecurityWarningTitle')}</AlertTitle>
                 <AlertDescription>{t('admin.settings.email.smtpSecurityWarningDescription')}</AlertDescription>
               </Alert>
               <div>
                  <Label htmlFor="notificationEmail">{t('admin.settings.notifications.email')}</Label>
                  <Input id="notificationEmail" name="notificationEmail" type="email" value={appSettings.notificationEmail} onChange={handleChange} />
                  <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.notifications.emailHint')}</p>
               </div>
               <div>
                <h4 className="text-md font-medium text-foreground/90">{t('admin.settings.email.smtpConfigTitle')}</h4>
                <p className="text-xs text-muted-foreground mb-2">{t('admin.settings.email.smtpConfigDescription')}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="smtpHost">{t('admin.settings.email.smtpHostLabel')}</Label>
                    <Input id="smtpHost" name="smtpHost" value={appSettings.smtpHost} onChange={handleChange} placeholder="smtp.example.com" />
                  </div>
                  <div>
                    <Label htmlFor="smtpPort">{t('admin.settings.email.smtpPortLabel')}</Label>
                    <Input id="smtpPort" name="smtpPort" type="number" value={appSettings.smtpPort || ''} onChange={handleChange} placeholder="587" />
                  </div>
                  <div>
                    <Label htmlFor="smtpUsername">{t('admin.settings.email.smtpUsernameLabel')}</Label>
                    <Input id="smtpUsername" name="smtpUsername" value={appSettings.smtpUsername} onChange={handleChange} placeholder="user@example.com" />
                  </div>
                  <div>
                    <Label htmlFor="smtpPassword">{t('admin.settings.email.smtpPasswordLabel')}</Label>
                    <Input id="smtpPassword" name="smtpPassword" type="password" value={appSettings.smtpPassword || ''} onChange={handleChange} placeholder="********" />
                  </div>
                </div>
                <div className="flex items-center space-x-2 pt-3">
                  <Switch id="smtpSecure" name="smtpSecure" checked={appSettings.smtpSecure} onCheckedChange={(checked) => handleSwitchChange("smtpSecure", checked)} />
                  <Label htmlFor="smtpSecure">{t('admin.settings.email.smtpSecureLabel')}</Label>
                </div>
               </div>
               <div className='pt-2'>
                 <Label>{t('admin.settings.email.emailTemplatesTitle')}</Label>
                 <Button variant="outline" disabled className="w-full md:w-auto mt-1 transform hover:scale-105 active:scale-95 transition-transform">
                    {t('admin.settings.email.customizeTemplatesButton')}
                 </Button>
                 <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.email.customizeTemplatesDescription')}</p>
               </div>
            </div>

             <p className="text-sm text-muted-foreground text-center pt-4">{t('admin.settings.moreSettingsHint')}</p>

          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full md:w-auto transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('admin.settings.button.saving')}
                </>
              ) : (
                t('admin.settings.button.save')
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
