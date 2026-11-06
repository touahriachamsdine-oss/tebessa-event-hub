
"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, FileSignature, ArrowLeft, User, Building, Info, CheckCircle, ShieldX } from "lucide-react";
import Link from 'next/link';
import { useToast } from "@/hooks/use-toast";
import type { AppUser, Contract, ContractStatus } from '@/types';
import { getContractById, updateContract } from '@/data/contracts';
import { useTranslation } from '@/hooks/useTranslation';
import { format } from 'date-fns';

export default function ContractDetailPage() {
    const params = useParams();
    const router = useRouter();
    const contractId = params.contractId as string;
    
    const { t } = useTranslation();
    const { toast } = useToast();

    const [contract, setContract] = useState<Contract | null>(null);
    const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state for enterprise
    const [details, setDetails] = useState('');
    const [price, setPrice] = useState<number | string>('');

    useEffect(() => {
        async function loadContract() {
            try {
                const userStr = localStorage.getItem('loggedInUser');
                if (userStr && contractId) {
                    const user: AppUser = JSON.parse(userStr);
                    setCurrentUser(user);
                    const fetchedContract = await getContractById(contractId);
                    if (fetchedContract) {
                        setContract(fetchedContract);
                        setDetails(fetchedContract.contractDetails || '');
                        setPrice(fetchedContract.price || '');
                    }
                }
            } catch (error) {
                console.error('Failed to load contract', error);
                toast({ title: 'Unable to load contract', description: String(error), variant: 'destructive' });
            } finally {
                setIsLoading(false);
            }
        }
        void loadContract();
    }, [contractId, toast]);

    const handleEnterpriseSubmit = async () => {
        if (!contract) return;
        setIsSubmitting(true);
        try {
            await updateContract(contract.id, {
                contractDetails: details,
                price: Number(price),
                status: 'pending_student_acceptance'
            });
            toast({ title: "Contract Updated", description: "The contract details have been sent to the student for approval." });
            setContract(prev => prev ? {...prev, status: 'pending_student_acceptance', contractDetails: details, price: Number(price)} : null);
        } catch (error) {
            toast({ title: 'Unable to update contract', description: String(error), variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStudentAgreement = async () => {
        if (!contract) return;
        setIsSubmitting(true);
        try {
            await updateContract(contract.id, {
                status: 'active',
                studentAgreedAt: new Date().toISOString()
            });
            toast({ title: "Contract Accepted!", description: "The agreement is now active." });
            setContract(prev => prev ? {...prev, status: 'active'} : null);
        } catch (error) {
            toast({ title: 'Unable to update contract', description: String(error), variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePaymentConfirmation = async () => {
        if (!contract || !currentUser) return;
        setIsSubmitting(true);
        
        const isStudent = currentUser.email === contract.studentId;
        const updates: Partial<Contract> = {};

        if (isStudent) {
            updates.studentPaymentConfirmedAt = new Date().toISOString();
        } else {
            updates.enterprisePaymentConfirmedAt = new Date().toISOString();
        }

        const updatedContract = { ...contract, ...updates };

        // If both have confirmed, the contract is complete.
        if (updatedContract.studentPaymentConfirmedAt && updatedContract.enterprisePaymentConfirmedAt) {
            updates.status = 'completed';
        }
        
        try {
            await updateContract(contract.id, updates);
            setContract(prev => prev ? {...prev, ...updates} : null);
            toast({ title: "Payment Confirmed", description: "Your payment confirmation has been recorded." });
        } catch (error) {
            toast({ title: 'Unable to update contract', description: String(error), variant: 'destructive' });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const getStatusText = (status: ContractStatus) => {
        const key = `profile.contracts.status.${status}`;
        const translated = t(key);
        return translated === key ? status.replace(/_/g, ' ') : translated;
    };

    const renderStatusAlert = () => {
        if (!contract) return null;
        const status = contract.status;
        let alertVariant: "default" | "destructive" = "default";
        let alertTitle = getStatusText(status);
        let alertDescription = t(`profile.contracts.status_desc.${status}`);

        if (status === 'rejected' || status === 'cancelled') alertVariant = 'destructive';

        return (
             <Alert variant={alertVariant} className="mb-6">
                <Info className="h-4 w-4" />
                <AlertTitle>{alertTitle}</AlertTitle>
                <AlertDescription>{alertDescription}</AlertDescription>
            </Alert>
        )
    }

    if (isLoading) return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    if (!contract || !currentUser) return <div>Contract not found or user not logged in.</div>;
    
    const isStudent = currentUser.email === contract.studentId;
    const isEnterprise = currentUser.email === contract.enterpriseId;
    
    return (
        <div className="max-w-4xl mx-auto py-8 space-y-6">
             <Button asChild variant="outline" onClick={() => router.back()}>
                <Link href="/profile/contracts"><ArrowLeft className="mr-2 h-4 w-4" /> {t('profile.contracts.backToList')}</Link>
            </Button>
            
            <Card className="shadow-2xl">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <FileSignature className="h-8 w-8 text-primary" />
                        <div>
                        <CardTitle className="text-3xl font-bold text-primary">{contract.title}</CardTitle>
                        <CardDescription className="text-foreground/80">
                            {t('profile.contracts.detail.between')} {contract.studentName} & {contract.enterpriseName}
                        </CardDescription>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-6">
                    {renderStatusAlert()}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <h4 className="font-semibold flex items-center gap-2"><User /> Student's Request</h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap p-3 bg-muted/50 rounded-md min-h-[100px]">{contract.requestDetails}</p>
                            <p className="text-sm"><strong>Proposed Budget:</strong> {contract.price} DZD</p>
                        </div>
                        <div className="space-y-2">
                             <h4 className="font-semibold flex items-center gap-2"><Building /> Enterprise's Offer</h4>
                            {contract.status === 'pending_enterprise_fill' && isEnterprise ? (
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="contractDetails">Contract Details</Label>
                                        <Textarea id="contractDetails" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Define the scope of work, deliverables, and timeline..." rows={5}/>
                                    </div>
                                    <div>
                                        <Label htmlFor="price">Final Price (DZD)</Label>
                                        <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g., 20000" />
                                    </div>
                                    <Button onClick={handleEnterpriseSubmit} disabled={isSubmitting}>
                                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                                        Submit Offer to Student
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <p className="text-sm text-muted-foreground whitespace-pre-wrap p-3 bg-muted/50 rounded-md min-h-[100px]">
                                        {contract.contractDetails || "Waiting for enterprise to provide details..."}
                                    </p>
                                    <p className="text-sm"><strong>Final Price:</strong> {contract.price ? `${contract.price} DZD` : "Pending"}</p>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="space-y-4 pt-4 border-t">
                        <h4 className="font-semibold">Agreement Status</h4>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                               {contract.studentAgreedAt ? <CheckCircle className="h-5 w-5 text-green-500" /> : <ShieldX className="h-5 w-5 text-muted-foreground" />}
                               <span>Student Accepted ({contract.studentAgreedAt ? format(new Date(contract.studentAgreedAt), "MMM d, yyyy") : "Pending"})</span>
                            </div>
                             <div className="flex items-center gap-2">
                               {contract.enterpriseAgreedAt ? <CheckCircle className="h-5 w-5 text-green-500" /> : <ShieldX className="h-5 w-5 text-muted-foreground" />}
                               <span>Enterprise Accepted ({contract.enterpriseAgreedAt ? format(new Date(contract.enterpriseAgreedAt), "MMM d, yyyy") : "Pending"})</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <h4 className="font-semibold">Payment Confirmation</h4>
                         <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                {contract.studentPaymentConfirmedAt ? <CheckCircle className="h-5 w-5 text-green-500" /> : <ShieldX className="h-5 w-5 text-muted-foreground" />}
                                <span>Student Confirmed</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {contract.enterprisePaymentConfirmedAt ? <CheckCircle className="h-5 w-5 text-green-500" /> : <ShieldX className="h-5 w-5 text-muted-foreground" />}
                                <span>Enterprise Confirmed</span>
                            </div>
                         </div>
                    </div>
                    
                </CardContent>
                <CardFooter>
                    {contract.status === 'pending_student_acceptance' && isStudent && (
                        <Button onClick={handleStudentAgreement} disabled={isSubmitting}>
                             {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                            Accept Agreement
                        </Button>
                    )}
                    {contract.status === 'active' && (
                        <Button onClick={handlePaymentConfirmation} disabled={isSubmitting || (isStudent ? !!contract.studentPaymentConfirmedAt : !!contract.enterprisePaymentConfirmedAt)}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                            Confirm Payment Made/Received
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    )
}
