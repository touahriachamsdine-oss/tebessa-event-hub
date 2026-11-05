
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Users, ArrowLeft, UserPlus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { AppUser, Startup } from '@/types';
import { getUsers } from '@/data/users';
import { getStartupById, getStartupByName } from '@/data/startups';
import { useTranslation } from '@/hooks/useTranslation';

export default function ManageTeamPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [startup, setStartup] = useState<Startup | null>(null);
    const [teamMembers, setTeamMembers] = useState<AppUser[]>([]);
    const { toast } = useToast();
    const router = useRouter();
    const { t } = useTranslation();

    useEffect(() => {
        const loadData = async () => {
            const userStr = localStorage.getItem('loggedInUser');
            if (!userStr) {
                router.push('/auth/login');
                return;
            }

            const parsedUser: AppUser = JSON.parse(userStr);
            setCurrentUser(parsedUser);

            if (parsedUser.startupAffiliation) {
                const affiliatedStartup = await getStartupByName(parsedUser.startupAffiliation);
                if (!affiliatedStartup) {
                    setIsLoading(false);
                    return;
                }

                // Check if the current user is the founder (first student)
                const isFounder = affiliatedStartup.studentIds[0] === parsedUser.email;
                if (!isFounder) {
                    toast({ title: "Access Denied", description: "Only the startup founder can manage the team.", variant: "destructive" });
                    router.push('/profile/startup');
                    return;
                }
                
                setStartup(affiliatedStartup);

                const allUsers = await getUsers();
                const members = allUsers.filter(u => 
                    affiliatedStartup.studentIds.includes(u.email) || affiliatedStartup.teacherIds.includes(u.email)
                );
                setTeamMembers(members);
            }
            setIsLoading(false);
        };
        loadData();
    }, [router, toast]);
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    }

    if (!startup) {
        return (
            <div className="text-center py-10">
                <p>You are not affiliated with any startup or the startup was not found.</p>
                <Button asChild className="mt-4"><Link href="/profile/startup">Go Back</Link></Button>
            </div>
        );
    }
    
    return (
        <div className="max-w-4xl mx-auto py-8 animate-fade-in">
             <Button asChild variant="outline" className="mb-6">
                <Link href="/profile/startup">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Startup Profile
                </Link>
            </Button>
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Users className="h-8 w-8 text-primary"/>
                        <div>
                            <CardTitle>Team Management: {startup.name}</CardTitle>
                            <CardDescription>View and manage your team members.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="mb-4 flex justify-end">
                        <Button disabled>
                            <UserPlus className="mr-2 h-4 w-4"/>
                            Invite Member (Coming Soon)
                        </Button>
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {teamMembers.map(member => (
                                <TableRow key={member.id}>
                                    <TableCell>{member.name} {member.familyName}</TableCell>
                                    <TableCell>{member.email}</TableCell>
                                    <TableCell>{member.role}</TableCell>
                                    <TableCell className="text-right">
                                        {/* Only allow removing others, not self */}
                                        {member.email !== currentUser?.email ? (
                                            <Button variant="destructive" size="sm" disabled>
                                                <Trash2 className="mr-2 h-4 w-4"/> Remove (Soon)
                                            </Button>
                                        ) : <span className="text-xs text-muted-foreground">Founder</span>}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
