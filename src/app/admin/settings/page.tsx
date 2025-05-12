
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
// import { Textarea } from "@/components/ui/textarea"; // Not used currently
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Settings, ArrowLeft, Loader2, Bell, Users, Palette } from "lucide-react";
import { useTranslation } from '@/hooks/useTranslation';

export default function SystemSettingsPage() {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [settings, setSettings] = useState({
    siteName: "Tebessa College Incubator",
    defaultEventCapacity: 100,
    allowPublicSubmissions: true,
    notificationEmail: "admin@tebessaincubator.dz",
    maintenanceMode: false,
    timezone: "Africa/Algiers",
    themeColor: "purple",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox' && e.target instanceof HTMLInputElement) {
      setSettings(prev => ({ ...prev, [name]: e.target.checked }));
    } else {
      setSettings(prev => ({ ...prev, [name]: type === 'number' ? parseInt(value) : value }));
    }
  };

  const handleSwitchChange = (name: keyof typeof settings, checked: boolean) => {
    setSettings(prev => ({ ...prev, [name]: checked }));
  };
  
  const handleSelectChange = (name: keyof typeof settings, value: string) => {
     setSettings(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Settings saved (simulated):", settings);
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
          <ArrowLeft className="mr-2 h-4 w-4" />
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
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.1s'}}>
              <h3 className="text-lg font-medium text-primary flex items-center"><Palette className="mr-2 h-5 w-5" /> {t('admin.settings.general.title')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siteName">{t('admin.settings.general.siteName')}</Label>
                  <Input id="siteName" name="siteName" value={settings.siteName} onChange={handleChange} />
                </div>
                <div>
                  <Label htmlFor="themeColor">{t('admin.settings.general.themeColor')}</Label>
                  <Select name="themeColor" value={settings.themeColor} onValueChange={(value) => handleSelectChange("themeColor", value)}>
                    <SelectTrigger id="themeColor">
                      <SelectValue placeholder={t('admin.settings.general.selectTheme')}/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="purple">{t('admin.settings.general.theme.purple')}</SelectItem>
                      <SelectItem value="blue">{t('admin.settings.general.theme.blue')}</SelectItem>
                      <SelectItem value="green">{t('admin.settings.general.theme.green')}</SelectItem>
                       <SelectItem value="orange">{t('admin.settings.general.theme.orange')}</SelectItem>
                    </SelectContent>
                  </Select>
                   <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.general.themeDisclaimer')}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="maintenanceMode" name="maintenanceMode" checked={settings.maintenanceMode} onCheckedChange={(checked) => handleSwitchChange("maintenanceMode", checked)} />
                <Label htmlFor="maintenanceMode">{t('admin.settings.general.maintenanceMode')}</Label>
              </div>
            </div>

            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.2s'}}>
              <h3 className="text-lg font-medium text-primary flex items-center"><Users className="mr-2 h-5 w-5" /> {t('admin.settings.eventUser.title')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                  <Label htmlFor="defaultEventCapacity">{t('admin.settings.eventUser.defaultCapacity')}</Label>
                  <Input id="defaultEventCapacity" name="defaultEventCapacity" type="number" value={settings.defaultEventCapacity} onChange={handleChange} />
                </div>
                 <div>
                  <Label htmlFor="timezone">{t('admin.settings.eventUser.timezone')}</Label>
                   <Select name="timezone" value={settings.timezone} onValueChange={(value) => handleSelectChange("timezone", value)}>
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
                <Switch id="allowPublicSubmissions" name="allowPublicSubmissions" checked={settings.allowPublicSubmissions} onCheckedChange={(checked) => handleSwitchChange("allowPublicSubmissions", checked)} />
                <Label htmlFor="allowPublicSubmissions">{t('admin.settings.eventUser.allowPublicSubmissions')}</Label>
              </div>
            </div>
            
            <div className="space-y-4 border p-4 rounded-lg animate-subtle-slide-in-up" style={{animationDelay: '0.3s'}}>
               <h3 className="text-lg font-medium text-primary flex items-center"><Bell className="mr-2 h-5 w-5" /> {t('admin.settings.notifications.title')}</h3>
               <div>
                  <Label htmlFor="notificationEmail">{t('admin.settings.notifications.email')}</Label>
                  <Input id="notificationEmail" name="notificationEmail" type="email" value={settings.notificationEmail} onChange={handleChange} />
                  <p className="text-xs text-muted-foreground mt-1">{t('admin.settings.notifications.emailHint')}</p>
               </div>
            </div>

             <p className="text-sm text-muted-foreground text-center">{t('admin.settings.moreSettingsHint')}</p>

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
