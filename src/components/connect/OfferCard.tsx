
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from 'next/image';
import { format, parseISO } from 'date-fns';
import type { Offer, AppUser } from '@/types';
import { UserRole } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import { Building, User, Calendar, Trash2, Mail, Award, FileSignature, Users } from 'lucide-react';
import { deleteOffer } from '@/data/offers';
import { createContractFromOffer } from '@/data/contracts';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface OfferCardProps {
    offer: Offer;
    currentUser: AppUser | null;
}

export default function OfferCard({ offer, currentUser }: OfferCardProps) {
    const { t } = useTranslation();
    const { toast } = useToast();
    const router = useRouter();

    const isAuthor = currentUser?.email === offer.authorId;
    const isAdmin = currentUser?.role === UserRole.ADMIN;
    const isEnterprise = currentUser?.role === UserRole.ENTERPRISE;
    const isStudentRequest = offer.type === 'request';

    const canDelete = isAuthor || isAdmin;
    const canStartAgreement = isEnterprise && isStudentRequest && !isAuthor;

    const handleDelete = async () => {
        try {
            await deleteOffer(offer.id);
            toast({
                title: t('connect.offerDeleted.title'),
                description: t('connect.offerDeleted.description'),
            });
        } catch (error) {
            toast({
                title: t('connect.offerFailed.title'),
                description: error instanceof Error ? error.message : String(error),
                variant: 'destructive',
            });
        }
    };

    const handleStartAgreement = async () => {
        if (!currentUser) return;
        const newContract = await createContractFromOffer(offer, currentUser);
        toast({
            title: "Agreement Started",
            description: `A draft agreement for "${offer.title}" has been created. Please fill in the details.`,
        });
        router.push(`/profile/contracts/${newContract.id}`);
    };
    
    const getRoleText = (role: UserRole) => {
        const roleKey = `registerForm.userRoles.${role.toLowerCase()}`;
        const translatedRole = t(roleKey);
        return translatedRole === roleKey ? role : translatedRole;
    }
    
    const authorDisplayName = offer.type === 'service' 
        ? (offer.authorAffiliation || offer.authorName)
        : offer.authorName;

    const AuthorIcon = () => {
        switch(offer.authorRole) {
            case UserRole.ENTERPRISE: return <Building className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>;
            case UserRole.STUDENT: return <User className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>;
            case UserRole.TEACHER: return <Award className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>;
            case UserRole.ALUMNI: return <Users className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>;
            default: return <User className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>;
        }
    }


    const renderAction = () => {
        if (canStartAgreement) {
            return (
                <Button onClick={handleStartAgreement} size="sm">
                    <FileSignature className="mr-2 h-4 w-4" />
                    Start Agreement
                </Button>
            );
        }
        if (!isAuthor) {
             return (
                <Button asChild size="sm">
                    <Link href={`mailto:${offer.authorId}?subject=${encodeURIComponent(`Re: Your offer "${offer.title}"`)}`}>
                        <Mail className="mr-2 h-4 w-4" />
                        {t('contact')}
                    </Link>
                </Button>
            );
        }
        return null;
    }


    return (
        <Card className="flex flex-col shadow-lg hover:shadow-2xl hover:scale-[1.03] hover:-translate-y-1 transition-all duration-300 ease-in-out animate-scale-in">
            {offer.photoUrls && offer.photoUrls.length > 0 && (
                <div className="relative w-full h-48">
                    <Image 
                        src={offer.photoUrls[0]} 
                        alt={offer.title} 
                        layout="fill"
                        objectFit="cover"
                        className="rounded-t-2xl"
                        data-ai-hint="service example"
                        onError={(e) => { e.currentTarget.src = "https://placehold.co/600x400.png/destructive/white?text=Error"; }}
                    />
                </div>
            )}
            <CardHeader>
                <CardTitle className="text-xl text-primary">{offer.title}</CardTitle>
                <div className="flex flex-col text-xs text-muted-foreground pt-1 gap-1">
                    <Link href={`/users/${encodeURIComponent(offer.authorId)}`} className="flex items-center hover:underline">
                        <AuthorIcon />
                        <span>{authorDisplayName} ({getRoleText(offer.authorRole)})</span>
                    </Link>
                     {offer.authorFaculty && (
                        <div className="flex items-center">
                             <Award className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>
                             <span>{offer.authorFaculty}</span>
                        </div>
                     )}
                </div>
                <CardDescription className="text-foreground/80 line-clamp-4 pt-2 min-h-[90px]">
                    {offer.description}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-3">
                 <div className="text-2xl font-bold text-secondary text-center">
                    {offer.price} DZD
                </div>
            </CardContent>
            <CardFooter className="flex justify-between items-center text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{offer.createdAt && !Number.isNaN(parseISO(offer.createdAt).getTime()) ? format(parseISO(offer.createdAt), "MMM d, yyyy") : 'Just now'}</span>
                </div>
                <div className="flex items-center gap-2">
                    {renderAction()}
                    {canDelete && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                    <Trash2 className="mr-1 h-3 w-3" /> {t('delete')}
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>{t('connect.deleteConfirm.title')}</AlertDialogTitle>
                                    <AlertDialogDescription>
                                    {t('connect.deleteConfirm.description')}
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete}>{t('confirm')}</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
}
