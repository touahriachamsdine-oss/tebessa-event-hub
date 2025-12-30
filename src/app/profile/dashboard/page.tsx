
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader2, LayoutDashboard, Calendar, Building, FileText, ArrowRight, Bell } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import type { AppUser, Registration, Event, Startup, Contract } from '@/types';
import { getRegistrationsForUser } from '@/data/registrations';
import { getEvents } from '@/data/events';
import { getStartupById } from '@/data/startups';
import { getContractsForUser } from '@/data/contracts';
import { format } from 'date-fns';

export default function DashboardPage() {
    const { t } = useTranslation();
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [userEvents, setUserEvents] = useState<Event[]>([]);
    const [userStartup, setUserStartup] = useState<Startup | null>(null);
    const [userContracts, setUserContracts] = useState<Contract[]>([]);

    useEffect(() => {
        const loadData = async () => {
            const userStr = localStorage.getItem('loggedInUser');
            if (!userStr) {
                setIsLoading(false);
                return;
            }

            const allUsersStr = localStorage.getItem('demoUsers');
            const allUsers = allUsersStr ? JSON.parse(allUsersStr) : [];
            const parsedUser: {email: string} = JSON.parse(userStr);
            const fullUser = allUsers.find((u: AppUser) => u.email === parsedUser.email);
            
            if (!fullUser) {
                 setIsLoading(false);
                 return;
            }
            setCurrentUser(fullUser);

            // Fetch user specific data
            const [registrations, allEvents] = await Promise.all([getRegistrationsForUser(fullUser.email), getEvents()]);
            const registeredEventIds = registrations.map(r => r.eventId);
            const upcomingEvents = allEvents
                .filter(e => registeredEventIds.includes(e.id))
                .filter(e => new Date(e.date) >= new Date())
                .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .slice(0, 3);
            
            setUserEvents(upcomingEvents);

            if (fullUser.startupId) {
                const startup = await getStartupById(fullUser.startupId);
                setUserStartup(startup || null);
            }

            const contracts = await getContractsForUser(fullUser.email);
            setUserContracts(contracts.slice(0, 3));
            
            setIsLoading(false);
        };
        loadData();
    }, []);

    const getStatusComponent = (status: Startup['status']) => {
        const statusMap = {
          approved: { text: t('admin.startups.statusText.approved'), className: 'bg-green-100 text-green-700' },
          pending_approval: { text: t('admin.startups.statusText.pending_approval'), className: 'bg-yellow-100 text-yellow-700' },
          rejected: { text: t('admin.startups.statusText.rejected'), className: 'bg-red-100 text-red-700' },
        };
        const { text, className } = statusMap[status] || { text: status, className: 'bg-gray-100 text-gray-700' };
        return <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${className}`}>{text}</span>;
    };


    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
    }

    if (!currentUser) {
        return (
            <Card className="text-center">
                <CardHeader><CardTitle>Access Denied</CardTitle></CardHeader>
                <CardContent><p>Please log in to view your dashboard.</p><Button asChild className="mt-4"><Link href="/auth/login">Login</Link></Button></CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <Card className="shadow-xl text-center md:text-left">
                <CardHeader className="md:flex-row md:items-center md:gap-6">
                    <LayoutDashboard className="h-12 w-12 text-primary mx-auto md:mx-0" />
                    <div>
                        <CardTitle className="text-3xl font-bold text-primary">Welcome, {currentUser.name}!</CardTitle>
                        <CardDescription>{t('profile.dashboard.description')}</CardDescription>
                    </div>
                </CardHeader>
            </Card>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="shadow-lg animate-subtle-slide-in-up" style={{ animationDelay: '0.1s' }}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Calendar className="h-6 w-6 text-primary"/> My Upcoming Events</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {userEvents.length > 0 ? (
                            <ul className="space-y-3">
                                {userEvents.map(event => (
                                    <li key={event.id} className="flex justify-between items-center p-2 rounded-md hover:bg-muted/50">
                                        <div>
                                            <p className="font-semibold text-foreground/90">{event.title}</p>
                                            <p className="text-sm text-muted-foreground">{format(new Date(event.date + 'T00:00:00'), "MMMM d, yyyy")}</p>
                                        </div>
                                        <Button asChild variant="ghost" size="sm">
                                            <Link href={`/events/${event.id}`}><ArrowRight/></Link>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center text-muted-foreground py-6">
                                <Bell className="mx-auto h-8 w-8 mb-2" />
                                <p>You have no upcoming registered events.</p>
                                <Button variant="link" asChild><Link href="/events">Explore Events</Link></Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                 <Card className="shadow-lg animate-subtle-slide-in-up" style={{ animationDelay: '0.2s' }}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Building className="h-6 w-6 text-primary"/> My Startup</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {userStartup ? (
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold text-xl text-foreground/90">{userStartup.name}</p>
                                    {getStatusComponent(userStartup.status)}
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2">{userStartup.description}</p>
                            </div>
                        ) : (
                            <div className="text-center text-muted-foreground py-6">
                                <p>You are not affiliated with any startup.</p>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter>
                        {userStartup && (
                             <Button asChild className="w-full">
                                <Link href="/profile/startup">Manage Startup Profile</Link>
                            </Button>
                        )}
                    </CardFooter>
                </Card>

                 <Card className="lg:col-span-2 shadow-lg animate-subtle-slide-in-up" style={{ animationDelay: '0.3s' }}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileText className="h-6 w-6 text-primary"/> My Recent Contracts</CardTitle>
                    </CardHeader>
                    <CardContent>
                       {userContracts.length > 0 ? (
                             <ul className="space-y-3">
                                {userContracts.map(contract => (
                                    <li key={contract.id} className="flex justify-between items-center p-2 rounded-md hover:bg-muted/50">
                                        <div>
                                            <p className="font-semibold text-foreground/90">{contract.title}</p>
                                            <p className="text-sm text-muted-foreground">With: {currentUser.role === 'Student' ? contract.enterpriseName : contract.studentName}</p>
                                        </div>
                                         <Button asChild variant="ghost" size="sm">
                                            <Link href={`/profile/contracts/${contract.id}`}><ArrowRight/></Link>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                             <div className="text-center text-muted-foreground py-6">
                                <p>You have no active or recent contracts.</p>
                                <Button variant="link" asChild><Link href="/connect/marketplace">Explore Marketplace</Link></Button>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter>
                         <Button asChild className="w-full" variant="outline">
                            <Link href="/profile/contracts">View All Contracts</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
