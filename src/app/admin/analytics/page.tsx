
"use client" // Required for chart components

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BarChart3, ArrowLeft, Users, Calendar, TrendingUp, Activity, UserCheck, PieChart as PieChartIcon, FileText } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Pie, Cell, LineChart, Line, PieChart as RechartsPieChart } from "recharts"; // Renamed PieChart to avoid conflict
import { useTranslation } from "@/hooks/useTranslation";
import React from "react";

const getSampleMonthlyData = (t: (key: string) => string) => [
  { month: t('month.jan'), users: 65, events: 5, attendance: 350 },
  { month: t('month.feb'), users: 59, events: 4, attendance: 320 },
  { month: t('month.mar'), users: 80, events: 7, attendance: 450 },
  { month: t('month.apr'), users: 81, events: 6, attendance: 400 },
  { month: t('month.may'), users: 56, events: 5, attendance: 300 },
  { month: t('month.jun'), users: 55, events: 8, attendance: 420 },
  { month: t('month.jul'), users: 40, events: 3, attendance: 250 },
];

const getSampleEventCategories = (t: (key: string) => string) => [
    { name: t('analytics.category.workshops'), value: 400 },
    { name: t('analytics.category.meetups'), value: 300 },
    { name: t('analytics.category.competitions'), value: 300 },
    { name: t('analytics.category.seminars'), value: 200 },
];
const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];


export default function AnalyticsHubPage() {
  const { t } = useTranslation();
  const sampleMonthlyData = React.useMemo(() => getSampleMonthlyData(t), [t]);
  const sampleEventCategories = React.useMemo(() => getSampleEventCategories(t), [t]);

  return (
    <div className="space-y-6">
      <Button asChild variant="outline" className="mb-4">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('admin.analytics.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <BarChart3 className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">{t('admin.analytics.title')}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('admin.analytics.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('admin.analytics.totalUsers')}</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">1,234</div>
                <p className="text-xs text-muted-foreground">{t('admin.analytics.totalUsersChange')}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('admin.analytics.activeEvents')}</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">12</div>
                <p className="text-xs text-muted-foreground">{t('admin.analytics.activeEventsChange')}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('admin.analytics.overallAttendanceRate')}</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">78%</div>
                <p className="text-xs text-muted-foreground">{t('admin.analytics.overallAttendanceRateDesc')}</p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t('admin.analytics.peakActivityDay')}</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{t('admin.analytics.peakActivityDayValue')}</div>
                <p className="text-xs text-muted-foreground">{t('admin.analytics.peakActivityDayDesc')}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>{t('admin.analytics.userGrowthTitle')}</CardTitle>
                <CardDescription>{t('admin.analytics.userGrowthDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sampleMonthlyData}>
                    <XAxis dataKey="month" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis yAxisId="left" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                     <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--secondary))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                    <Tooltip
                      contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          borderColor: 'hsl(var(--border))',
                          color: 'hsl(var(--foreground))' 
                      }}
                      cursor={{ fill: 'hsl(var(--muted))' }}
                     />
                    <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }} />
                    <Bar yAxisId="left" dataKey="users" fill="hsl(var(--primary))" name={t('admin.analytics.newUsers')} radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="left" dataKey="events" fill="hsl(var(--secondary))" name={t('admin.analytics.eventsCreated')} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
              <CardFooter>
                  <p className="text-xs text-muted-foreground">{t('admin.analytics.chartsPlaceholderNote')}</p>
              </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('admin.analytics.eventCategoriesTitle')}</CardTitle>
                    <CardDescription>{t('admin.analytics.eventCategoriesDesc')}</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                            <Pie
                                data={sampleEventCategories}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                fill="hsl(var(--primary))"
                                dataKey="value"
                                nameKey="name" // nameKey should point to the key in data object that holds the name
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {sampleEventCategories.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ 
                                    backgroundColor: 'hsl(var(--background))', 
                                    borderColor: 'hsl(var(--border))',
                                    color: 'hsl(var(--foreground))' 
                                }}
                            />
                            <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }}/>
                        </RechartsPieChart>
                    </ResponsiveContainer>
                </CardContent>
                 <CardFooter>
                    <p className="text-xs text-muted-foreground">{t('admin.analytics.eventCategoriesFooter')}</p>
                </CardFooter>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>{t('admin.analytics.monthlyAttendanceTitle')}</CardTitle>
              <CardDescription>{t('admin.analytics.monthlyAttendanceDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sampleMonthlyData}>
                  <XAxis dataKey="month" stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                    cursor={{ fill: 'hsl(var(--muted))' }}
                  />
                  <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }} />
                  <Line type="monotone" dataKey="attendance" stroke="hsl(var(--chart-5))" strokeWidth={2} name={t('admin.analytics.totalAttendance')} dot={{ r: 4, fill: 'hsl(var(--chart-5))' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
            <CardFooter>
                <p className="text-xs text-muted-foreground">{t('admin.analytics.illustrativeDataNote')}</p>
            </CardFooter>
          </Card>

          <Card className="mt-8 shadow-lg">
            <CardHeader className="items-center">
                <FileText className="h-12 w-12 text-primary" />
                <CardTitle className="text-xl font-semibold text-primary">{t('admin.analytics.customReportsTitle')}</CardTitle>
                <CardDescription className="text-center">{t('admin.analytics.customReportsDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-muted-foreground max-w-md mx-auto">
                    {t('admin.analytics.customReportsContent')}
                </p>
            </CardContent>
            <CardFooter className="justify-center">
                <Button variant="outline" disabled>{t('admin.analytics.exploreComingSoon')}</Button>
            </CardFooter>
        </Card>

        </CardContent>
      </Card>
    </div>
  );
}
