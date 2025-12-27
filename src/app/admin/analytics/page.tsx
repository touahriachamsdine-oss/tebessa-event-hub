
"use client" // Required for chart components

import React, { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BarChart3, ArrowLeft, Users, Calendar, Building, Activity, UserCheck, PieChart as PieChartIcon, FileText, Search, Filter } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Pie, Cell, LineChart, Line, PieChart as RechartsPieChart, Funnel, FunnelChart, LabelList } from "recharts";
import { useTranslation } from "@/hooks/useTranslation";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from 'firebase/firestore';
import type { Startup, AppUser } from '@/types';
import { UserRole } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FACULTY_OPTIONS } from "@/constants";

const getSampleMonthlyData = (t: (key: string) => string) => [
  { month: t('month.jan'), users: 65, events: 5, attendance: 350 },
  { month: t('month.feb'), users: 59, events: 4, attendance: 320 },
  { month: t('month.mar'), users: 80, events: 7, attendance: 450 },
  { month: t('month.apr'), users: 81, events: 6, attendance: 400 },
  { month: t('month.may'), users: 56, events: 5, attendance: 300 },
  { month: t('month.jun'), users: 55, events: 8, attendance: 420 },
  { month: t('month.jul'), users: 40, events: 3, attendance: 250 },
];

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function AnalyticsHubPage() {
  const { t } = useTranslation();
  const firestore = useFirestore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterFaculty, setFilterFaculty] = useState('all');

  const sampleMonthlyData = React.useMemo(() => getSampleMonthlyData(t), [t]);

  const startupsCollectionRef = useMemoFirebase(() => collection(firestore, 'startups'), [firestore]);
  const usersCollectionRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);

  const { data: startups, isLoading: areStartupsLoading } = useCollection<Startup>(startupsCollectionRef);
  const { data: users, isLoading: areUsersLoading } = useCollection<AppUser>(usersCollectionRef);

  const userMap = useMemo(() => {
    if (!users) return new Map();
    return new Map(users.map(user => [user.email, user]));
  }, [users]);
  
  const processedStartups = useMemo(() => {
    if (!startups) return [];
    return startups.map(startup => {
        const founderEmail = startup.studentIds?.[0] || '';
        const founder = userMap.get(founderEmail);
        return {
            ...startup,
            founder: founder,
            studentCount: startup.studentIds?.length || 0,
            teacherCount: startup.teacherIds?.length || 0,
            faculty: founder?.faculty || 'N/A'
        };
    }).filter(startup => {
      const searchMatch = startup.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (startup.founder?.name.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                          (startup.founder?.familyName.toLowerCase() || '').includes(searchTerm.toLowerCase());
      const facultyMatch = filterFaculty === 'all' || startup.faculty === filterFaculty;
      return searchMatch && facultyMatch;
    });
  }, [startups, userMap, searchTerm, filterFaculty]);

  const totalStartups = startups?.length || 0;
  
  const userRoleDistribution = useMemo(() => {
    if (!users) return [];
    const roleCounts = users.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
    }, {} as Record<UserRole, number>);

    return Object.entries(roleCounts).map(([name, value]) => ({ name, value }));
  }, [users]);

  const startupStatusDistribution = useMemo(() => {
    if (!startups) return [];
     const statusCounts = startups.reduce((acc, startup) => {
        acc[startup.status] = (acc[startup.status] || 0) + 1;
        return acc;
    }, {} as Record<Startup['status'], number>);
    return [
        { name: 'Pending', value: statusCounts.pending_approval || 0, fill: 'hsl(var(--chart-4))' },
        { name: 'Approved', value: statusCounts.approved || 0, fill: 'hsl(var(--chart-1))' },
        { name: 'Rejected', value: statusCounts.rejected || 0, fill: 'hsl(var(--destructive))' },
    ];
  }, [startups]);

  const projectsByFaculty = useMemo(() => {
     if (!processedStartups) return [];
     const facultyCounts = processedStartups.reduce((acc, startup) => {
        const faculty = startup.faculty || 'N/A';
        acc[faculty] = (acc[faculty] || 0) + 1;
        return acc;
     }, {} as Record<string, number>);
     return Object.entries(facultyCounts).map(([name, count]) => ({ name, count }));
  }, [processedStartups]);


  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="outline" className="mb-4 transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('admin.analytics.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex items-center gap-4">
            <BarChart3 className="h-8 w-8 text-primary" />
            <div>
              <CardTitle>{t('admin.analytics.title')}</CardTitle>
              <CardDescription>
                {t('admin.analytics.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[{titleKey: 'admin.analytics.totalUsers', icon: Users, value: users?.length || 0, changeKey: 'admin.analytics.totalUsersChange'},
              {titleKey: 'admin.analytics.totalStartups', icon: Building, value: totalStartups, changeKey: 'admin.analytics.totalStartupsDesc'},
              {titleKey: 'admin.analytics.activeEvents', icon: Calendar, value: '12', changeKey: 'admin.analytics.activeEventsChange'},
              {titleKey: 'admin.analytics.overallAttendanceRate', icon: UserCheck, value: '78%', changeKey: 'admin.analytics.overallAttendanceRateDesc'},
              {titleKey: 'admin.analytics.peakActivityDay', icon: Activity, value: t('admin.analytics.peakActivityDayValue'), changeKey: 'admin.analytics.peakActivityDayDesc'}
            ].map((stat, index) => (
              <Card key={stat.titleKey} className="animate-scale-in hover:shadow-lg hover:scale-[1.03] hover:-translate-y-1 transition-all duration-300 ease-in-out" style={{animationDelay: `${index*0.1}s`}}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">{t(stat.titleKey)}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{t(stat.changeKey)}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="lg:col-span-3 animate-subtle-slide-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out" style={{animationDelay: '0.5s'}}>
            <CardHeader>
                <CardTitle>Projects Overview</CardTitle>
                <CardDescription>A list of all registered startups and their team compositions.</CardDescription>
                 <div className="flex flex-col sm:flex-row gap-4 items-center pt-4">
                    <div className="flex items-center gap-2 flex-grow">
                        <Search className="h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="Search by project or founder..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-grow"
                        />
                    </div>
                    <Select value={filterFaculty} onValueChange={setFilterFaculty}>
                        <SelectTrigger className="w-full sm:w-[220px]">
                            <SelectValue placeholder="Filter by Faculty" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Faculties</SelectItem>
                            {FACULTY_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                 </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Project Name</TableHead>
                                <TableHead>Founder</TableHead>
                                <TableHead>Faculty</TableHead>
                                <TableHead>Students</TableHead>
                                <TableHead>Teachers</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {areStartupsLoading || areUsersLoading ? (
                                <TableRow><TableCell colSpan={5} className="text-center">Loading project data...</TableCell></TableRow>
                            ) : processedStartups.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="text-center">No projects match the current filters.</TableCell></TableRow>
                            ) : (
                                processedStartups.map(startup => (
                                    <TableRow key={startup.id}>
                                        <TableCell className="font-medium">{startup.name}</TableCell>
                                        <TableCell>{startup.founder?.name ? `${startup.founder.name} ${startup.founder.familyName}` : startup.studentIds[0]}</TableCell>
                                        <TableCell>{startup.faculty}</TableCell>
                                        <TableCell>{startup.studentCount}</TableCell>
                                        <TableCell>{startup.teacherCount}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>


          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="animate-subtle-slide-in-up" style={{animationDelay: '0.4s'}}>
              <CardHeader>
                <CardTitle>User Role Distribution</CardTitle>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                        <Pie
                            data={userRoleDistribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={120}
                            fill="hsl(var(--primary))"
                            dataKey="value"
                            nameKey="name"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {userRoleDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}/>
                        <Legend />
                    </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="animate-subtle-slide-in-up" style={{animationDelay: '0.5s'}}>
                <CardHeader>
                    <CardTitle>Startup Approval Funnel</CardTitle>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <FunnelChart>
                            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}/>
                            <Funnel dataKey="value" data={startupStatusDistribution} isAnimationActive>
                                <LabelList position="right" fill="hsl(var(--foreground))" stroke="none" dataKey="name" />
                            </Funnel>
                        </FunnelChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
          </div>
          
           <Card className="animate-subtle-slide-in-up" style={{animationDelay: '0.6s'}}>
            <CardHeader>
              <CardTitle>Projects by Faculty</CardTitle>
            </CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectsByFaculty} layout="vertical">
                    <XAxis type="number" stroke="hsl(var(--foreground))" fontSize={12} />
                    <YAxis type="category" dataKey="name" stroke="hsl(var(--foreground))" fontSize={10} width={150} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}/>
                    <Legend />
                    <Bar dataKey="count" name="Projects" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="mt-8 shadow-lg animate-subtle-slide-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out" style={{animationDelay: '0.7s'}}>
            <CardHeader className="items-center">
                <FileText className="h-12 w-12 text-primary" />
                <CardTitle>{t('admin.analytics.customReportsTitle')}</CardTitle>
                <CardDescription>{t('admin.analytics.customReportsDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-muted-foreground max-w-md mx-auto">
                    {t('admin.analytics.customReportsContent')}
                </p>
            </CardContent>
            <CardFooter className="justify-center">
                <Button variant="outline" disabled className="transform hover:scale-105 active:scale-95 transition-transform">{t('admin.analytics.exploreComingSoon')}</Button>
            </CardFooter>
        </Card>

        </CardContent>
      </Card>
    </div>
  );
}

    