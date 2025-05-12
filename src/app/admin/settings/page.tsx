
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Settings, ArrowLeft, Loader2, Bell, Users, Palette, Globe, Shield, Mail } from "lucide-react";
import { useTranslation } from '@/hooks/useTranslation';

export default function SystemSettingsPage() {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [globalThemeSettings, setGlobalThemeSettings] = useState({
    siteName: "Tebessa College Incubator",
    defaultEventCapacity: 100,
    allowPublicSubmissions: true,
    notificationEmail: "admin@tebessaincubator.dz",
    maintenanceMode: false,
    timezone: "Africa/Algiers",
    globalThemeColor: "purple",
    defaultLanguage: "en",
    // Security Settings
    cspDirectives: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://picsum.photos https://img.freepik.com https://api.qrserver.com https://as1.ftcdn.net https://as2.ftcdn.net https://t4.ftcdn.net; font-src 'self'; connect-src 'self';",
    rateLimitRequests: 5,
    rateLimitWindowMinutes: 15,
    // Email Settings
    smtpHost: "",
    smtpPort: 587,
    smtpUsername: "",
    smtpPassword: "",
    smtpSecure: true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox' && e.target instanceof HTMLInputElement) { // This condition seems unlikely for current setup but kept for robustness
      setGlobalThemeSettings(prev => ({ ...prev, [name]: e.target.checked }));
    } else {
      setGlobalThemeSettings(prev => ({ ...prev, [name]: type === 'number' ? parseInt(value, 10) : value }));
    }
  };

  const handleSwitchChange = (name: keyof typeof globalThemeSettings, checked: boolean) => {
    setGlobalThemeSettings(prev => ({ ...prev, [name]: checked }));
  };
  
  const handleSelectChange = (name: keyof typeof globalThemeSettings, value: string) => {
     setGlobalThemeSettings(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); 
    
    console.log("Global settings saved (simulated):", globalThemeSettings);
    
    toast({
      title: t('admin.settings.toast.saved.title'),
      description: t('admin.settings.toast.saved.description'),
    });
    setIsSubmitting(false);
  };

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
                  <Input id="siteName" name="siteName" value={globalThemeSettings.siteName} onChange={handleChange} />
                </div>
                <div>
                  <Label htmlFor="globalThemeColor">{t('admin.settings.general.globalThemeColor')}</Label>
                  <Select name="globalThemeColor" value={globalThemeSettings.globalThemeColor} onValueChange={(value) => handleSelectChange("globalThemeColor", value)}>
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
                    <Select name="defaultLanguage" value={globalThemeSettings.defaultLanguage} onValueChange={(value) => handleSelectChange("defaultLanguage", value)}>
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
                   <Select name="timezone" value={globalThemeSettings.timezone} onValueChange={(value) => handleSelectChange("timezone", value)}>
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
                <Switch id="maintenanceMode" name="maintenanceMode" checked={globalThemeSettings.maintenanceMode} onCheckedChange={(checked) => handleSwitchChange("maintenanceMode", checked)} />
                <Label htmlFor="maintenanceMode">{t('admin.settings.general.maintenanceMode')}</Label>
              </div>
            </div>

            {/* Event & User Settings */}
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.2s'}}>
              <h3 className="text-lg font-medium text-primary flex items-center"><Users className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.settings.eventUser.title')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                  <Label htmlFor="defaultEventCapacity">{t('admin.settings.eventUser.defaultCapacity')}</Label>
                  <Input id="defaultEventCapacity" name="defaultEventCapacity" type="number" value={globalThemeSettings.defaultEventCapacity} onChange={handleChange} />
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="allowPublicSubmissions" name="allowPublicSubmissions" checked={globalThemeSettings.allowPublicSubmissions} onCheckedChange={(checked) => handleSwitchChange("allowPublicSubmissions", checked)} />
                <Label htmlFor="allowPublicSubmissions">{t('admin.settings.eventUser.allowPublicSubmissions')}</Label>
              </div>
            </div>

            {/* Security Settings */}
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.3s'}}>
              <h3 className="text-lg font-medium text-primary flex items-center"><Shield className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.settings.security.title')}</h3>
              <div>
                <Label htmlFor="cspDirectives">{t('admin.settings.security.cspLabel')}</Label>
                <Textarea id="cspDirectives" name="cspDirectives" value={globalThemeSettings.cspDirectives} onChange={handleChange} rows={5} placeholder="default-src 'self'; ..." />
                <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.security.cspDescription')}</p>
              </div>
              <div>
                <h4 className="text-md font-medium text-foreground/90">{t('admin.settings.security.rateLimitingTitle')}</h4>
                 <p className="text-xs text-muted-foreground mb-2">{t('admin.settings.security.rateLimitingDescription')}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rateLimitRequests">{t('admin.settings.security.maxAttemptsLabel')}</Label>
                    <Input id="rateLimitRequests" name="rateLimitRequests" type="number" value={globalThemeSettings.rateLimitRequests} onChange={handleChange} placeholder="5" />
                  </div>
                  <div>
                    <Label htmlFor="rateLimitWindowMinutes">{t('admin.settings.security.windowMinutesLabel')}</Label>
                    <Input id="rateLimitWindowMinutes" name="rateLimitWindowMinutes" type="number" value={globalThemeSettings.rateLimitWindowMinutes} onChange={handleChange} placeholder="15" />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Email Settings */}
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.4s'}}>
               <h3 className="text-lg font-medium text-primary flex items-center"><Mail className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" /> {t('admin.settings.email.title')}</h3>
               <div>
                  <Label htmlFor="notificationEmail">{t('admin.settings.notifications.email')}</Label>
                  <Input id="notificationEmail" name="notificationEmail" type="email" value={globalThemeSettings.notificationEmail} onChange={handleChange} />
                  <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.notifications.emailHint')}</p>
               </div>
               <div>
                <h4 className="text-md font-medium text-foreground/90">{t('admin.settings.email.smtpConfigTitle')}</h4>
                <p className="text-xs text-muted-foreground mb-2">{t('admin.settings.email.smtpConfigDescription')}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="smtpHost">{t('admin.settings.email.smtpHostLabel')}</Label>
                    <Input id="smtpHost" name="smtpHost" value={globalThemeSettings.smtpHost} onChange={handleChange} placeholder="smtp.example.com" />
                  </div>
                  <div>
                    <Label htmlFor="smtpPort">{t('admin.settings.email.smtpPortLabel')}</Label>
                    <Input id="smtpPort" name="smtpPort" type="number" value={globalThemeSettings.smtpPort} onChange={handleChange} placeholder="587" />
                  </div>
                  <div>
                    <Label htmlFor="smtpUsername">{t('admin.settings.email.smtpUsernameLabel')}</Label>
                    <Input id="smtpUsername" name="smtpUsername" value={globalThemeSettings.smtpUsername} onChange={handleChange} placeholder="user@example.com" />
                  </div>
                  <div>
                    <Label htmlFor="smtpPassword">{t('admin.settings.email.smtpPasswordLabel')}</Label>
                    <Input id="smtpPassword" name="smtpPassword" type="password" value={globalThemeSettings.smtpPassword} onChange={handleChange} placeholder="********" />
                  </div>
                </div>
                <div className="flex items-center space-x-2 pt-3">
                  <Switch id="smtpSecure" name="smtpSecure" checked={globalThemeSettings.smtpSecure} onCheckedChange={(checked) => handleSwitchChange("smtpSecure", checked)} />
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

