
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Settings, ArrowLeft, Loader2, Bell, Users, Palette } from "lucide-react";

export default function SystemSettingsPage() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock state for settings
  const [settings, setSettings] = useState({
    siteName: "Tebessa College Incubator",
    defaultEventCapacity: 100,
    allowPublicSubmissions: true,
    notificationEmail: "admin@tebessaincubator.dz", // Updated domain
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
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Settings saved (simulated):", settings);
    toast({
      title: "Settings Saved",
      description: "System settings have been updated (simulated).",
    });
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <Button asChild variant="outline">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Admin Panel
        </Link>
      </Button>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Settings className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">System Settings</CardTitle>
              <CardDescription className="text-foreground/80">
                Configure global application parameters and behaviors.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-8 pt-6">
            {/* General Settings */}
            <div className="space-y-4 border p-4 rounded-lg">
              <h3 className="text-lg font-medium text-primary flex items-center"><Palette className="mr-2 h-5 w-5" /> General</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input id="siteName" name="siteName" value={settings.siteName} onChange={handleChange} />
                </div>
                <div>
                  <Label htmlFor="themeColor">Theme Color (Primary)</Label>
                  <Select name="themeColor" value={settings.themeColor} onValueChange={(value) => handleSelectChange("themeColor", value)}>
                    <SelectTrigger id="themeColor">
                      <SelectValue placeholder="Select theme color"/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="purple">Purple (Default)</SelectItem>
                      <SelectItem value="blue">Blue</SelectItem>
                      <SelectItem value="green">Green</SelectItem>
                       <SelectItem value="orange">Orange</SelectItem>
                    </SelectContent>
                  </Select>
                   <p className="text-xs text-muted-foreground mt-1">Note: Actual theme change requires CSS variable updates. This is a demo.</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="maintenanceMode" name="maintenanceMode" checked={settings.maintenanceMode} onCheckedChange={(checked) => handleSwitchChange("maintenanceMode", checked)} />
                <Label htmlFor="maintenanceMode">Enable Maintenance Mode</Label>
              </div>
            </div>

            {/* Event Settings */}
            <div className="space-y-4 border p-4 rounded-lg">
              <h3 className="text-lg font-medium text-primary flex items-center"><Users className="mr-2 h-5 w-5" /> Event & User Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                  <Label htmlFor="defaultEventCapacity">Default Event Capacity</Label>
                  <Input id="defaultEventCapacity" name="defaultEventCapacity" type="number" value={settings.defaultEventCapacity} onChange={handleChange} />
                </div>
                 <div>
                  <Label htmlFor="timezone">System Timezone</Label>
                   <Select name="timezone" value={settings.timezone} onValueChange={(value) => handleSelectChange("timezone", value)}>
                    <SelectTrigger id="timezone">
                      <SelectValue placeholder="Select timezone"/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Algiers">Africa/Algiers (GMT+1)</SelectItem>
                      <SelectItem value="Europe/Paris">Europe/Paris (GMT+2)</SelectItem>
                      <SelectItem value="America/New_York">America/New York (GMT-4)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Switch id="allowPublicSubmissions" name="allowPublicSubmissions" checked={settings.allowPublicSubmissions} onCheckedChange={(checked) => handleSwitchChange("allowPublicSubmissions", checked)} />
                <Label htmlFor="allowPublicSubmissions">Allow Public Event Submissions</Label>
              </div>
            </div>
            
            {/* Notification Settings */}
            <div className="space-y-4 border p-4 rounded-lg">
               <h3 className="text-lg font-medium text-primary flex items-center"><Bell className="mr-2 h-5 w-5" /> Notification Settings</h3>
               <div>
                  <Label htmlFor="notificationEmail">System Notification Email</Label>
                  <Input id="notificationEmail" name="notificationEmail" type="email" value={settings.notificationEmail} onChange={handleChange} />
                  <p className="text-xs text-muted-foreground mt-1">Email address used for sending system notifications (e.g., event reminders, password resets).</p>
               </div>
            </div>

             <p className="text-sm text-muted-foreground text-center">More settings categories (e.g., API Integrations, Security) would appear here in a full application.</p>

          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full md:w-auto" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving Settings...
                </>
              ) : (
                "Save Settings"
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
