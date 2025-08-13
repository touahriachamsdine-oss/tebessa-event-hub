
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getOffers } from '@/data/offers';
import type { Offer, AppUser } from '@/types';
import Link from 'next/link';
import { Building, Search, Mail, Handshake, Users, Briefcase, PlusCircle, Loader2, LogIn } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import OfferCard from '@/components/connect/OfferCard';
import CreateOfferForm from '@/components/connect/CreateOfferForm';
import { Button } from '@/components/ui/button';

export default function MarketplacePage() {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { t } = useTranslation();

    useEffect(() => {
        const loadData = () => {
            const userStr = localStorage.getItem('loggedInUser');
            if (userStr) {
                // We need the full user object to pass to the form, including faculty etc.
                 const allUsersJSON = localStorage.getItem('demoUsers');
                 if (allUsersJSON) {
                    const allUsers: AppUser[] = JSON.parse(allUsersJSON);
                    const parsedUser: {email: string} = JSON.parse(userStr);
                    const fullUser = allUsers.find(u => u.email === parsedUser.email);
                    if (fullUser) {
                        setCurrentUser(fullUser);
                    } else {
                        setCurrentUser(JSON.parse(userStr));
                    }
                 } else {
                    setCurrentUser(JSON.parse(userStr));
                 }
            }
            setOffers(getOffers());
            setIsLoading(false);
        };

        loadData();
        window.addEventListener('offersUpdated', loadData);
        window.addEventListener('authChange', loadData); // Listen for login/logout
        return () => {
            window.removeEventListener('offersUpdated', loadData);
            window.removeEventListener('authChange', loadData);
        }
    }, []);

    const { requests, services } = useMemo(() => {
        const sortedOffers = offers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return {
            requests: sortedOffers.filter(o => o.type === 'request'),
            services: sortedOffers.filter(o => o.type === 'service'),
        };
    }, [offers]);
    
    const canPostOffer = !!currentUser;

    if (isLoading) {
        return (
          <div className="flex justify-center items-center min-h-[60vh]">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in">
            <Card className="shadow-xl animate-fade-in-up text-center">
                <CardHeader>
                    <Handshake className="mx-auto h-12 w-12 text-primary" />
                    <CardTitle className="text-3xl font-bold text-primary">{t('connect.title')}</CardTitle>
                    <CardDescription className="text-foreground/80 max-w-2xl mx-auto">
                        {t('connect.description')}
                    </CardDescription>
                </CardHeader>
            </Card>

            {canPostOffer && currentUser && (
                <CreateOfferForm currentUser={currentUser} />
            )}
            
            {!currentUser && (
                 <Card className="shadow-lg animate-subtle-slide-in-up text-center">
                    <CardHeader>
                        <CardTitle>{t('connect.loginPrompt.title')}</CardTitle>
                        <CardDescription>{t('connect.loginPrompt.description')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/auth/login"><LogIn className="mr-2 h-4 w-4" />{t('login')}</Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            <Tabs defaultValue="requests" className="w-full animate-subtle-slide-in-up" style={{ animationDelay: '0.2s' }}>
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="requests">
                        <Users className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>
                        {t('connect.tabs.requests')} ({requests.length})
                    </TabsTrigger>
                    <TabsTrigger value="services">
                        <Briefcase className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>
                        {t('connect.tabs.services')} ({services.length})
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="requests" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {requests.length > 0 ? (
                            requests.map((offer) => <OfferCard key={offer.id} offer={offer} currentUser={currentUser} />)
                        ) : (
                            <p className="text-muted-foreground col-span-full text-center py-8">{t('connect.noRequests')}</p>
                        )}
                    </div>
                </TabsContent>
                <TabsContent value="services" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.length > 0 ? (
                           services.map((offer) => <OfferCard key={offer.id} offer={offer} currentUser={currentUser}/>)
                        ) : (
                           <p className="text-muted-foreground col-span-full text-center py-8">{t('connect.noServices')}</p>
                        )}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
