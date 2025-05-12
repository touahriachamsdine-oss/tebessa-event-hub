
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, BarChart3, Settings, Building, CalendarCog, ListChecks, Calendar, Bell, Percent, Info } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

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

const quickStatsData = [
  { titleKey: "admin.quickStats.totalUsers.title", value: "120", icon: Users, changeKey: "admin.quickStats.totalUsers.change" },
  { titleKey: "admin.quickStats.activeEvents.title", value: "45", icon: Calendar, changeKey: "admin.quickStats.activeEvents.change" },
  { titleKey: "admin.quickStats.pendingApprovals.title", value: "12", icon: Bell, changeKey: "admin.quickStats.pendingApprovals.change" },
  { titleKey: "admin.quickStats.avgAttendance.title", value: "78%", icon: Percent, changeKey: "admin.quickStats.avgAttendance.change" },
];

export default function AdminPage() {
  const { t } = useTranslation();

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
                <div className="text-2xl font-bold text-primary">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{t(stat.changeKey)}</p>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
