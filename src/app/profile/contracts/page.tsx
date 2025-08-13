
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Eye, Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import type { AppUser, Contract, ContractStatus } from '@/types';
import { getContracts } from '@/data/contracts';
import { format } from 'date-fns';

export default function ContractsPage() {
    const { t } = useTranslation();
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [contracts, setContracts] = useState<Contract[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const userStr = localStorage.getItem('loggedInUser');
        if (userStr) {
            const user: AppUser = JSON.parse(userStr);
            setCurrentUser(user);
            const allContracts = getContracts();
            const userContracts = allContracts.filter(c => c.studentId === user.email || c.enterpriseId === user.email);
            setContracts(userContracts.sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()));
        }
        setIsLoading(false);
    }, []);

    const getStatusText = (status: ContractStatus) => {
        const key = `profile.contracts.status.${status}`;
        const translated = t(key);
        return translated === key ? status.replace(/_/g, ' ') : translated;
    };

    if (isLoading) {
        return (
          <div className="flex justify-center items-center min-h-[60vh]">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        );
    }
    
    if (!currentUser) {
        return (
             <Card>
                <CardHeader><CardTitle>Access Denied</CardTitle></CardHeader>
                <CardContent><p>Please log in to view your contracts.</p><Button asChild className="mt-4"><Link href="/auth/login">Login</Link></Button></CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <Card className="shadow-xl">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <FileText className="h-10 w-10 text-primary" />
                        <div>
                            <CardTitle className="text-3xl font-bold text-primary">{t('profile.contracts.title')}</CardTitle>
                            <CardDescription>{t('profile.contracts.description')}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {contracts.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <p>{t('profile.contracts.noContracts')}</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t('profile.contracts.table.title')}</TableHead>
                                    <TableHead>{t('profile.contracts.table.otherParty')}</TableHead>
                                    <TableHead>{t('profile.contracts.table.status')}</TableHead>
                                    <TableHead>{t('profile.contracts.table.lastUpdated')}</TableHead>
                                    <TableHead className="text-right">{t('profile.contracts.table.actions')}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {contracts.map(contract => {
                                    const otherParty = currentUser.role === 'Enterprise' ? contract.studentName : contract.enterpriseName;
                                    return (
                                    <TableRow key={contract.id}>
                                        <TableCell className="font-medium">{contract.title}</TableCell>
                                        <TableCell>{otherParty}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                contract.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                contract.status === 'active' ? 'bg-blue-100 text-blue-700' :
                                                contract.status.includes('pending') ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-gray-100 text-gray-700'
                                            }`}>
                                                {getStatusText(contract.status)}
                                            </span>
                                        </TableCell>
                                        <TableCell>{format(new Date(contract.updatedAt), "MMM d, yyyy")}</TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild variant="outline" size="sm">
                                                <Link href={`/profile/contracts/${contract.id}`}>
                                                    <Eye className="mr-2 h-4 w-4" /> View
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )})}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
