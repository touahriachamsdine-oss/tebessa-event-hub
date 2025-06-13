
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, BarChart3, Settings, Building, CalendarCog, ListChecks, Calendar, Bell, Percent, Info, Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import React, { useState, useEffect } from 'react';
import { getUsers } from '@/data/users';
import { getEvents } from '@/data/events';
import { getStartups } from '@/data/startups';
import { getAttendanceRecords } from '@/data/attendance';

const adminSectionsData = [
  {
    titleKey: "admin.sections.userManagement.title",
    descriptionKey: "admin.sections.userManagement.description",
    href: "/admin/users",
    icon: Users,
  },
  {
    titleKey: "admin.sections.startupApprovals.title",
    descriptionKey: "admin.sections.startupApprovals.description",
    href: "/admin/startups",
    icon: Building,
  },
  {
    titleKey: "admin.sections.eventManagement.title",
    descriptionKey: "admin.sections.eventManagement.description",
    href: "/admin/events",
    icon: CalendarCog,
  },
  {
    titleKey: "admin.sections.attendanceRecords.title",
    descriptionKey: "admin.sections.attendanceRecords.description",
    href: "/admin/attendance",
    icon: ListChecks,
  },
  {
    titleKey: "admin.sections.analyticsHub.title",
    descriptionKey: "admin.sections.analyticsHub.description",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    titleKey: "admin.sections.aboutUsManagement.title",
    descriptionKey: "admin.sections.aboutUsManagement.description",
    href: "/admin/about",
    icon: Info,
  },
  {
    titleKey: "admin.sections.systemSettings.title",
    descriptionKey: "admin.sections.systemSettings.description",
    href: "/admin/settings",
    icon: Settings,
  },
];


export default function AdminPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeEvents: 0,
    pendingApprovals: 0,
    totalCheckIns: 0,
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    const users = getUsers();
    const events = getEvents();
    const startups = getStartups();
    const attendanceRecords = getAttendanceRecords();

    const pendingUserApprovals = users.filter(u => u.status === 'pending_approval').length;
    const pendingStartupApprovals = startups.filter(s => s.status === 'pending_approval').length;
    
    const totalCheckInsCount = attendanceRecords.filter(r => r.status === 'checked_in').length;

    setStats({
      totalUsers: users.length,
      activeEvents: events.length,
      pendingApprovals: pendingUserApprovals + pendingStartupApprovals,
      totalCheckIns: totalCheckInsCount,
    });
    setIsLoadingStats(false);

    // Listen for data updates to re-fetch stats
    const handleDataUpdate = () => {
        const updatedUsers = getUsers();
        const updatedEvents = getEvents();
        const updatedStartups = getStartups();
        const updatedAttendanceRecords = getAttendanceRecords();
        const updatedPendingUserApprovals = updatedUsers.filter(u => u.status === 'pending_approval').length;
        const updatedPendingStartupApprovals = updatedStartups.filter(s => s.status === 'pending_approval').length;
        const updatedTotalCheckInsCount = updatedAttendanceRecords.filter(r => r.status === 'checked_in').length;

        setStats({
            totalUsers: updatedUsers.length,
            activeEvents: updatedEvents.length,
            pendingApprovals: updatedPendingUserApprovals + updatedPendingStartupApprovals,
            totalCheckIns: updatedTotalCheckInsCount,
        });
    };

    window.addEventListener('usersUpdated', handleDataUpdate);
    window.addEventListener('eventsUpdated', handleDataUpdate);
    window.addEventListener('startupsUpdated', handleDataUpdate);
    window.addEventListener('attendanceUpdated', handleDataUpdate);

    return () => {
        window.removeEventListener('usersUpdated', handleDataUpdate);
        window.removeEventListener('eventsUpdated', handleDataUpdate);
        window.removeEventListener('startupsUpdated', handleDataUpdate);
        window.removeEventListener('attendanceUpdated', handleDataUpdate);
    };

  }, []);

  const quickStatsData = React.useMemo(() => [
    { titleKey: "admin.quickStats.totalUsers.title", value: String(stats.totalUsers), icon: Users, changeKey: "admin.quickStats.totalUsers.change" },
    { titleKey: "admin.quickStats.activeEvents.title", value: String(stats.activeEvents), icon: Calendar, changeKey: "admin.quickStats.activeEvents.change" },
    { titleKey: "admin.quickStats.pendingApprovals.title", value: String(stats.pendingApprovals), icon: Bell, changeKey: "admin.quickStats.pendingApprovals.change" },
    { titleKey: "admin.quickStats.totalCheckIns.title", value: String(stats.totalCheckIns), icon: Percent, changeKey: "admin.quickStats.totalCheckIns.change" },
  ], [stats, t]);


  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center animate-subtle-slide-in-up">
        <h1 className="text-4xl font-bold tracking-tight text-primary">{t('admin.title')}</h1>
        <p className="mt-2 text-lg text-foreground/80">
          {t('admin.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminSectionsData.map((section, index) => (
          <Card 
            key={section.titleKey} 
            className="shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out flex flex-col animate-subtle-slide-in-up hover:scale-105 hover:-translate-y-1"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xl font-medium text-primary">{t(section.titleKey)}</CardTitle>
              <section.icon className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-foreground/70 mb-4">{t(section.descriptionKey)}</p>
            </CardContent>
            <CardContent> 
              <Button asChild variant="secondary" className="w-full transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
                <Link href={section.href}>{t('admin.goTo', { sectionName: t(section.titleKey) })}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
       <Card className="mt-12 shadow-xl animate-subtle-slide-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out" style={{ animationDelay: `${adminSectionsData.length * 0.1}s` }}>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary">{t('admin.quickOverview.title')}</CardTitle>
          <CardDescription>{t('admin.quickOverview.description')}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {quickStatsData.map((stat, index) => (
            <Card 
              key={stat.titleKey} 
              className="shadow-md hover:shadow-lg hover:border-primary/30 transition-all duration-300 ease-in-out animate-scale-in hover:scale-[1.02] hover:-translate-y-1"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t(stat.titleKey)}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoadingStats ? (
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                ) : (
                  <div className="text-2xl font-bold text-primary">{stat.value}</div>
                )}
                <p className="text-xs text-muted-foreground">{t(stat.changeKey)}</p>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
