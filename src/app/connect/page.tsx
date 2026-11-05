
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from 'next/link';
import { Handshake, MessageSquare, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

const ConnectHubPage = () => {
    const { t } = useTranslation();

    const hubSections = [
        {
            titleKey: 'connect.hub.marketplace.title',
            descriptionKey: 'connect.hub.marketplace.description',
            href: '/connect/marketplace',
            icon: Handshake
        },
        {
            titleKey: 'connect.hub.chat.title',
            descriptionKey: 'connect.hub.chat.description',
            href: '/chat',
            icon: MessageSquare
        }
    ];

    return (
        <div className="space-y-8 animate-fade-in">
             <Card className="shadow-xl animate-fade-in-up text-center">
                <CardHeader>
                    <Handshake className="mx-auto h-12 w-12 text-primary" />
                    <CardTitle className="text-3xl font-bold text-primary">{t('connect.title')}</CardTitle>
                    <CardDescription className="text-foreground/80 max-w-2xl mx-auto">
                        {t('connect.hub.description')}
                    </CardDescription>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
                {hubSections.map((section, index) => (
                     <Link href={section.href} key={section.href} className="block group">
                        <Card 
                            className="shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-2 transition-all duration-300 ease-in-out animate-subtle-slide-in-up flex flex-col items-center text-center h-full"
                             style={{ animationDelay: `${index * 0.15}s` }}
                        >
                            <CardHeader className="items-center">
                                <div className="p-4 bg-primary/10 rounded-full mb-4">
                                     <section.icon className="h-10 w-10 text-primary" />
                                </div>
                                <CardTitle className="text-2xl text-primary">{t(section.titleKey)}</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <CardDescription className="text-base text-foreground/80">
                                    {t(section.descriptionKey)}
                                </CardDescription>
                            </CardContent>
                            <CardContent>
                                <div className="flex items-center text-primary font-semibold group-hover:gap-3 transition-all duration-300">
                                    {t('connect.hub.action')} <ArrowRight className="h-5 w-5" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default ConnectHubPage;
