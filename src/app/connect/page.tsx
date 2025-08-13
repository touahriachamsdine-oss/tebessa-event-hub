
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getUsers } from '@/data/users';
import type { AppUser } from '@/types';
import { UserRole } from '@/types';
import Link from 'next/link';
import { Building, Search, Mail } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export default function ConnectPage() {
    const [enterprises, setEnterprises] = useState<AppUser[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const { t } = useTranslation();

    useEffect(() => {
        const allUsers = getUsers();
        const enterpriseUsers = allUsers.filter(user => user.role === UserRole.ENTERPRISE && user.status === 'active');
        setEnterprises(enterpriseUsers);
    }, []);

    const filteredEnterprises = enterprises.filter(enterprise =>
        enterprise.startupAffiliation?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <Card className="shadow-xl animate-fade-in-up">
                <CardHeader className="text-center">
                    <Building className="mx-auto h-12 w-12 text-primary" />
                    <CardTitle className="text-3xl font-bold text-primary">Connect with Enterprises</CardTitle>
                    <CardDescription className="text-foreground/80">
                        Browse our network of registered enterprises and get help for your projects.
                    </CardDescription>
                </CardHeader>
            </Card>

            <div className="relative animate-subtle-slide-in-up" style={{ animationDelay: '0.2s' }}>
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    placeholder="Search for an enterprise by name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 text-lg h-14"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-subtle-slide-in-up" style={{ animationDelay: '0.3s' }}>
                {filteredEnterprises.length > 0 ? (
                    filteredEnterprises.map((enterprise, index) => (
                        <Card key={enterprise.id} className="flex flex-col shadow-lg hover:shadow-2xl hover:scale-[1.03] hover:-translate-y-1 transition-all duration-300 ease-in-out animate-scale-in" style={{ animationDelay: `${index * 0.05}s` }}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <Building className="h-6 w-6 text-primary/80" />
                                    {enterprise.startupAffiliation}
                                </CardTitle>
                                <CardDescription>Contact: {enterprise.name} {enterprise.familyName}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-sm text-muted-foreground line-clamp-3">
                                    A leading enterprise in its field, ready to collaborate with students and startups on innovative projects.
                                </p>
                            </CardContent>
                            <CardFooter>
                                <Button asChild className="w-full">
                                    <Link href={`/connect/${enterprise.id}`}>
                                        <Mail className="mr-2 h-4 w-4" />
                                        Initiate Contact
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))
                ) : (
                    <p className="text-muted-foreground col-span-full text-center py-8">No enterprises found matching your search.</p>
                )}
            </div>
        </div>
    );
}

