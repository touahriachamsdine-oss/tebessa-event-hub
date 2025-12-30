
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import type { Invitation } from '@/types/invitations';
import { UserRole } from '@/types';
import { getInvitations, updateInvitationStatus } from '@/data/invitations';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, UserPlus, Mail, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Badge } from '@/components/ui/badge';
import { getStartupById, getStartups, updateStartup } from '@/data/startups';
import type { AppUser } from '@/types';

export default function TeamInvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

  const { toast } = useToast();
  const { t } = useTranslation();

  const loadInvitations = async () => {
    setIsLoading(true);
    const fetchedInvitations = await getInvitations();
    setInvitations(fetchedInvitations.filter(inv => inv.status === 'pending_admin_approval'));
    setIsLoading(false);
  };
  
  useEffect(() => {
    const userStr = localStorage.getItem('loggedInUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, []);

  useEffect(() => {
    loadInvitations();

    window.addEventListener('invitationsUpdated', loadInvitations);
    return () => {
      window.removeEventListener('invitationsUpdated', loadInvitations);
    };
  }, []);

  const handleStatusChange = async (invitationId: string, newStatus: 'approved' | 'rejected') => {
    const invitation = invitations.find(inv => inv.id === invitationId);
    if (!invitation || !currentUser) return;

    if (newStatus === 'approved') {
        const startup = await getStartupById(invitation.startupId);
        if (!startup) {
            toast({ title: "Error", description: "Startup not found.", variant: "destructive" });
            return;
        }

        const isStudent = invitation.roleToInvite === UserRole.STUDENT;
        const targetArray = isStudent ? startup.studentIds : startup.teacherIds;
        const maxLimit = isStudent ? 6 : 3;

        if (targetArray.length >= maxLimit) {
            toast({ title: "Team Full", description: `This startup already has the maximum number of ${isStudent ? 'students' : 'teachers'}.`, variant: "destructive" });
            return;
        }

        const updatedIds = [...targetArray, invitation.invitedEmail];
        
        await updateStartup(startup.id, { [isStudent ? 'studentIds' : 'teacherIds']: updatedIds }, currentUser.id);
    }
    
    await updateInvitationStatus(invitationId, newStatus);
    toast({ 
      title: `Invitation ${newStatus}`, 
      description: `The invitation for ${invitation.invitedEmail} to join ${invitation.startupName} has been ${newStatus}.`
    });
    loadInvitations(); // Re-load invitations to update the list
  };

  const getRoleText = (role: UserRole) => {
    const key = `registerForm.userRoles.${role.toLowerCase()}`;
    const translated = t(key);
    return translated === key ? role : translated;
  };
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="outline">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('admin.invitations.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <UserPlus className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">{t('admin.invitations.title')}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('admin.invitations.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {invitations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>{t('admin.invitations.noPending')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.invitations.table.startup')}</TableHead>
                  <TableHead>{t('admin.invitations.table.invitedEmail')}</TableHead>
                  <TableHead>{t('admin.invitations.table.role')}</TableHead>
                  <TableHead>{t('admin.invitations.table.invitedBy')}</TableHead>
                  <TableHead>{t('admin.invitations.table.date')}</TableHead>
                  <TableHead className="text-right">{t('admin.invitations.table.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.map(invitation => (
                  <TableRow key={invitation.id}>
                    <TableCell className="font-medium">{invitation.startupName}</TableCell>
                    <TableCell>{invitation.invitedEmail}</TableCell>
                    <TableCell><Badge variant="outline">{getRoleText(invitation.roleToInvite)}</Badge></TableCell>
                    <TableCell>{invitation.invitedBy}</TableCell>
                    <TableCell>{format(parseISO(invitation.createdAt), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-right space-x-2">
                       <Button onClick={() => handleStatusChange(invitation.id, 'approved')} size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700">
                           <CheckCircle className="mr-2 h-4 w-4"/> Approve
                       </Button>
                       <Button onClick={() => handleStatusChange(invitation.id, 'rejected')} size="sm" variant="destructive">
                           <XCircle className="mr-2 h-4 w-4"/> Reject
                       </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
