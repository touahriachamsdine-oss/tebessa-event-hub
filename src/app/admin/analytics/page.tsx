
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BarChart as BarChartIcon, ArrowLeft, Users, Calendar, Building, Activity, UserCheck, FileText, Search } from "lucide-react";
import { Bar, XAxis, YAxis, Tooltip, Legend, Pie, Cell, Line, ResponsiveContainer, BarChart, LineChart, PieChart as RechartsPieChart } from "recharts";
import { useTranslation } from "@/hooks/useTranslation";
import { useFirestore, useCollection, useUser } from "@/firebase";
import { collection, query, where } from 'firebase/firestore';
import type { Startup, AppUser as AppUserType } from '@/types';
import { UserRole } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FACULTY_OPTIONS } from "@/constants";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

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

export default function AnalyticsHubPage() {
  const { t } = useTranslation();
  const firestore = useFirestore();
  const { user: authUser } = useUser();
  const [currentUser, setCurrentUser] = useState<AppUserType | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterFaculty, setFilterFaculty] = useState('all');

  const sampleMonthlyData = React.useMemo(() => getSampleMonthlyData(t), [t]);
  const sampleEventCategories = React.useMemo(() => getSampleEventCategories(t), [t]);
  
  useEffect(() => {
    const loadUser = async () => {
      if (authUser && firestore) {
        const userDoc = await import('firebase/firestore').then(m => m.doc(firestore, 'users', authUser.uid));
        const userSnap = await import('firebase/firestore').then(m => m.getDoc(userDoc));
        if (userSnap.exists()) {
          setCurrentUser({ id: userSnap.id, ...userSnap.data() } as AppUserType);
        }
      }
    };
    loadUser();
  }, [authUser, firestore]);

  const usersQuery = useMemo(() => {
    if (!firestore || !currentUser) return null;
    const canViewAll = [UserRole.ADMIN, UserRole.COLLEGE_HEADMASTER, UserRole.COLLEGE_VICE_HEADMASTER].includes(currentUser.role);
    if (canViewAll) {
        return collection(firestore, 'users');
    }
    if ([UserRole.FACULTY_HEADMASTER, UserRole.FACULTY_VICE_HEADMASTER].includes(currentUser.role) && currentUser.faculty) {
        return query(collection(firestore, 'users'), where('faculty', '==', currentUser.faculty));
    }
    return null; // Return null if not authorized or data is missing
  }, [firestore, currentUser]);

  const { data: users, isLoading: areUsersLoading } = useCollection<AppUserType>(usersQuery);

  const startupsQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'startups');
  }, [firestore]);
  
  const { data: startups, isLoading: areStartupsLoading } = useCollection<Startup>(startupsQuery);
  
  const processedStartups = useMemo(() => {
    if (areStartupsLoading || !startups) return [];

    let facultyFilteredStartups = startups;
    const canViewAll = currentUser && [UserRole.ADMIN, UserRole.COLLEGE_HEADMASTER, UserRole.COLLEGE_VICE_HEADMASTER].includes(currentUser.role);
    
    if (!canViewAll && currentUser?.faculty && [UserRole.FACULTY_HEADMASTER, UserRole.FACULTY_VICE_HEADMASTER].includes(currentUser.role)) {
        facultyFilteredStartups = startups.filter(startup => startup.department.includes(currentUser.faculty!)); // Simple check if faculty name is in department string
    }

    return facultyFilteredStartups.map(startup => {
        return {
            ...startup,
            studentCount: startup.studentIds?.length || 0,
            teacherCount: startup.teacherIds?.length || 0,
            faculty: startup.department || 'N/A' // Assuming department holds faculty info
        };
    }).filter(startup => {
      const searchMatch = startup.name.toLowerCase().includes(searchTerm.toLowerCase());
      const facultyMatch = filterFaculty === 'all' || startup.faculty === filterFaculty;
      return searchMatch && facultyMatch;
    });
  }, [startups, searchTerm, filterFaculty, areStartupsLoading, currentUser]);

  const totalStartups = processedStartups?.length || 0;
  
  const userRoleDistribution = useMemo(() => {
    if (!users) return [];
    const roleCounts = users.reduce((acc, user) => {
        const role = user.role || 'Unknown';
        acc[role] = (acc[role] || 0) + 1;
        return acc;
    }, {} as Record<UserRole | 'Unknown', number>);

    return Object.entries(roleCounts).map(([name, value]) => ({ name, value }));
  }, [users]);

  const projectsByFaculty = useMemo(() => {
     if (!processedStartups) return [];
     const facultyCounts = processedStartups.reduce((acc, startup) => {
        const faculty = startup.faculty || 'N/A';
        acc[faculty] = (acc[faculty] || 0) + 1;
        return acc;
     }, {} as Record<string, number>);
     return Object.entries(facultyCounts).map(([name, count]) => ({ name, count }));
  }, [processedStartups]);

  if (!firestore || !currentUser) {
    return <div>Loading...</div>;
  }
  
  const canViewAllAnalytics = [UserRole.ADMIN, UserRole.COLLEGE_HEADMASTER, UserRole.COLLEGE_VICE_HEADMASTER].includes(currentUser.role);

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
            <BarChartIcon className="h-8 w-8 text-primary" />
            <div>
              <CardTitle>{t('admin.analytics.title')}</CardTitle>
              <CardDescription>
                {currentUser.role === UserRole.ADMIN ? t('admin.analytics.description') : `Analytics for ${currentUser.faculty}`}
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
                    {canViewAllAnalytics && (
                        <Select value={filterFaculty} onValueChange={setFilterFaculty}>
                            <SelectTrigger className="w-full sm:w-[220px]">
                                <SelectValue placeholder="Filter by Faculty" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Faculties</SelectItem>
                                {FACULTY_OPTIONS.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    )}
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
                                        <TableCell>{(startup.studentIds && startup.studentIds.length > 0 ? startup.studentIds[0] : 'N/A')}</TableCell>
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

        {canViewAllAnalytics ? (
            <>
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
                        <CardTitle>Event Categories</CardTitle>
                        <CardDescription>{t('admin.analytics.eventCategoriesDesc')}</CardDescription>
                      </CardHeader>
                      <CardContent className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                                <Pie data={sampleEventCategories} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="hsl(var(--primary))" dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                    {sampleEventCategories.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}/>
                                <Legend/>
                            </RechartsPieChart>
                        </ResponsiveContainer>
                      </CardContent>
                      <CardFooter>
                         <p className="text-xs text-muted-foreground">{t('admin.analytics.eventCategoriesFooter')}</p>
                      </CardFooter>
                    </Card>
                </div>

                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>{t('admin.analytics.userGrowthTitle')}</CardTitle>
                        <CardDescription>{t('admin.analytics.userGrowthDesc')}</CardHeader>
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
                        <p className="text-xs text-muted-foreground">{t('admin.analytics.illustrativeDataNote')}</p>
                    </CardFooter>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle>{t('admin.analytics.monthlyAttendanceTitle')}</CardTitle>
                        <CardDescription>{t('admin.analytics.monthlyAttendanceDesc')}</CardHeader>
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
                        <CardDescription>{t('admin.analytics.customReportsDesc')}</CardHeader>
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
            </>
        ) : (
             <Card className="lg:col-span-3">
                <CardHeader>
                    <CardTitle>Faculty Projects</CardTitle>
                    <CardDescription>
                        A list of projects associated with your faculty.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {/* The table of projects is already filtered above, so it will correctly show faculty-specific projects. */}
                </CardContent>
             </Card>
        )}
      </CardContent>
    </Card>
  </div>
  );
}


    