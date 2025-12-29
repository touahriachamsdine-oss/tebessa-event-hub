

"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Startup, ProjectType } from '@/types';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Building, Search, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc } from 'firebase/firestore';

export default function StartupApprovalsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();

  const startupsCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'startups');
  }, [firestore]);

  const { data: startups, isLoading } = useCollection<Startup>(startupsCollectionRef);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<Startup['status'] | 'all'>('all');
  const [filterProjectType, setFilterProjectType] = useState<ProjectType | 'all'>('all');

  const handleStatusChange = async (startupId: string, newStatus: Startup['status']) => {
    if (!firestore) return;
    const startupDocRef = doc(firestore, 'startups', startupId);
    try {
      await updateDoc(startupDocRef, { status: newStatus });
      const startupToUpdate = startups?.find(s => s.id === startupId);
      toast({
        title: t('admin.startups.toast.statusUpdated.title'),
        description: t('admin.startups.toast.statusUpdated.description', { startupName: startupToUpdate?.name || startupId, status: newStatus })
      });
    } catch (error) {
      console.error("Error updating startup status:", error);
      toast({ title: "Error", description: "Failed to update startup status.", variant: "destructive" });
    }
  };

  const getStatusComponent = (status: Startup['status']) => {
    const statusMap = {
      approved: { text: t('admin.startups.statusText.approved'), className: 'bg-green-100 text-green-700 dark:bg-green-700/20 dark:text-green-300 border-green-500/50' },
      pending_approval: { text: t('admin.startups.statusText.pending_approval'), className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700/20 dark:text-yellow-400 border-yellow-500/50' },
      rejected: { text: t('admin.startups.statusText.rejected'), className: 'bg-red-100 text-red-700 dark:bg-red-700/20 dark:text-red-400 border-red-500/50' },
    };
    const { text, className } = statusMap[status] || { text: status, className: 'bg-gray-100 text-gray-700' };
    return <Badge variant="outline" className={className}>{text}</Badge>;
  };
  
  const getProjectTypeComponent = (projectType: ProjectType) => {
    const typeMap = {
      startup: { text: 'Startup', className: 'bg-blue-100 text-blue-700 dark:bg-blue-700/20 dark:text-blue-400 border-blue-500/50' },
      classic: { text: 'Classic', className: 'bg-purple-100 text-purple-700 dark:bg-purple-700/20 dark:text-purple-400 border-purple-500/50' },
    };
     const { text, className } = typeMap[projectType] || { text: projectType, className: 'bg-gray-100 text-gray-700' };
    return <Badge variant="outline" className={className}>{text}</Badge>;
  }

  const filteredStartups = useMemo(() => {
    if (!startups) return [];
    return startups
      .filter(startup => {
        const founderEmail = (startup.studentIds && startup.studentIds.length > 0) ? startup.studentIds[0] : '';
        const searchMatch = startup.name.toLowerCase().includes(searchTerm.toLowerCase()) || founderEmail.toLowerCase().includes(searchTerm.toLowerCase());
        const statusMatch = filterStatus === 'all' || startup.status === filterStatus;
        const projectTypeMatch = filterProjectType === 'all' || startup.projectType === filterProjectType;
        return searchMatch && statusMatch && projectTypeMatch;
      })
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }, [startups, searchTerm, filterStatus, filterProjectType]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="outline" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
          {t('admin.startups.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-xl animate-fade-in-up">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Building className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">{t('admin.startups.title')}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('admin.startups.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex items-center gap-2 flex-grow">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('admin.startups.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow"
              />
            </div>
            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as Startup['status'] | 'all')}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder={t('admin.startups.filterStatusPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('admin.startups.status.all')}</SelectItem>
                <SelectItem value="pending_approval">{t('admin.startups.status.pending')}</SelectItem>
                <SelectItem value="approved">{t('admin.startups.status.approved')}</SelectItem>
                <SelectItem value="rejected">{t('admin.startups.status.rejected')}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterProjectType} onValueChange={(value) => setFilterProjectType(value as ProjectType | 'all')}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="startup">Startup</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
          {filteredStartups.length === 0 ? (
              <Card className="text-center py-12 text-muted-foreground animate-scale-in">
                <CardContent>
                  <p>
                    {startups && startups.length === 0 ? t('admin.startups.noStartupsYet') : t('admin.startups.noStartupsMatch')}
                  </p>
                  {(startups && startups.length > 0 && (searchTerm || filterStatus !== 'all')) && (
                     <Button variant="link" onClick={() => { setSearchTerm(''); setFilterStatus('all'); }}>{t('admin.startups.clearFilters')}</Button>
                  )}
                </CardContent>
              </Card>
            ) : (
                filteredStartups.map((startup) => (
                    <Card key={startup.id} className="shadow-lg animate-subtle-slide-in-up hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 ease-in-out">
                       <CardHeader className="flex flex-col sm:flex-row justify-between items-start gap-2">
                          <div>
                            <CardTitle className="flex items-center gap-3">{startup.name} {getProjectTypeComponent(startup.projectType)}</CardTitle>
                            <CardDescription>
                              {t('admin.startups.modal.founder')}: {startup.studentIds[0]}
                            </CardDescription>
                            <CardDescription>
                               {t('admin.startups.modal.submitted')}: {format(parseISO(startup.submittedAt), "MMMM d, yyyy 'at' HH:mm")}
                            </CardDescription>
                             <CardDescription>
                               Department: {startup.department}
                            </CardDescription>
                          </div>
                          {getStatusComponent(startup.status)}
                       </CardHeader>
                       <CardContent className="space-y-4">
                          <p className="text-sm text-foreground/90 p-3 bg-muted/50 rounded-md whitespace-pre-wrap">
                            <strong>{t('admin.startups.modal.description')}:</strong> {startup.description || "No description provided."}
                          </p>
                          {startup.website && <p className="text-sm"><strong>{t('admin.startups.modal.website')}:</strong> <a href={startup.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{startup.website}</a></p>}
                          
                          {startup.photoUrls && startup.photoUrls.length > 0 && (
                          <div>
                              <strong className="text-sm font-medium">{t('admin.startups.modal.photos')}:</strong>
                              <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                              {startup.photoUrls.map((url, index) => (
                                  <div key={index} className="relative aspect-video rounded-md overflow-hidden border">
                                  <Image 
                                      src={url || "https://placehold.co/200x150.png"}
                                      alt={`${t('admin.startups.modal.photoAlt', { startupName: startup.name, number: index + 1})}`} 
                                      layout="fill"
                                      objectFit="cover"
                                      data-ai-hint="startup photo"
                                      onError={(e) => { e.currentTarget.src = "https://placehold.co/200x150.png/destructive/white?text=Error"; }}
                                  />
                                  </div>
                              ))}
                              </div>
                          </div>
                          )}
                       </CardContent>
                       <CardFooter className="flex justify-end gap-2">
                          {startup.status === 'pending_approval' && (
                              <>
                                  <Button onClick={() => handleStatusChange(startup.id, 'approved')}><CheckCircle className="mr-2 h-4 w-4" />{t('admin.startups.actions.approve')}</Button>
                                  <Button onClick={() => handleStatusChange(startup.id, 'rejected')} variant="destructive"><XCircle className="mr-2 h-4 w-4" />{t('admin.startups.actions.reject')}</Button>
                              </>
                          )}
                           {startup.status === 'rejected' && (
                                <Button onClick={() => handleStatusChange(startup.id, 'approved')}><CheckCircle className="mr-2 h-4 w-4" />{t('admin.startups.actions.approve')}</Button>
                           )}
                           {startup.status === 'approved' && (
                                <Button onClick={() => handleStatusChange(startup.id, 'rejected')} variant="destructive"><XCircle className="mr-2 h-4 w-4" />{t('admin.startups.actions.markRejected')}</Button>
                           )}
                       </CardFooter>
                    </Card>
                ))
            )}
      </div>
    </div>
  );
}
