
"use client";

import React, { useState, useEffect, useMemo, Fragment } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Startup } from '@/types';
import { getStartups, saveStartups } from '@/data/startups';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Building, Search, CheckCircle, XCircle, Eye, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function StartupApprovalsPage() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<Startup['status'] | 'all'>('all');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const { toast } = useToast();
  const { t } = useTranslation();

  const handleFetchStartups = async () => {
    setIsLoading(true);
    const fetchedStartups = await getStartups();
    setStartups(fetchedStartups.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()));
    setIsLoading(false);
  };
  
  useEffect(() => {
    handleFetchStartups();

    window.addEventListener('startupsUpdated', handleFetchStartups);
    return () => {
      window.removeEventListener('startupsUpdated', handleFetchStartups);
    };
  }, []);
  
  const getStatusComponent = (status: Startup['status']) => {
    const statusMap = {
      approved: { text: t('admin.startups.statusText.approved'), className: 'bg-green-100 text-green-700 dark:bg-green-700/20 dark:text-green-300 border-green-500/50' },
      pending_approval: { text: t('admin.startups.statusText.pending_approval'), className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700/20 dark:text-yellow-400 border-yellow-500/50' },
      rejected: { text: t('admin.startups.statusText.rejected'), className: 'bg-red-100 text-red-700 dark:bg-red-700/20 dark:text-red-400 border-red-500/50' },
    };
    const { text, className } = statusMap[status] || { text: status, className: 'bg-gray-100 text-gray-700' };
    return <Badge variant="outline" className={className}>{text}</Badge>;
  };

  const handleStatusChange = async (startupId: string, newStatus: Startup['status']) => {
    const currentStartups = await getStartups();
    const startupToUpdate = currentStartups.find(s => s.id === startupId);
    if (!startupToUpdate) return;

    const updatedStartups = currentStartups.map(startup =>
      startup.id === startupId ? { ...startup, status: newStatus } : startup
    );
    await saveStartups(updatedStartups);
    // No need to call handleFetchStartups, as the event listener will trigger it.
    toast({ 
      title: t('admin.startups.toast.statusUpdated.title'), 
      description: t('admin.startups.toast.statusUpdated.description', { startupName: startupToUpdate.name, status: newStatus })
    });
  };

  const filteredStartups = useMemo(() => {
    return startups.filter(startup => {
      const searchMatch = startup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          startup.founderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          startup.founderEmail.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = filterStatus === 'all' || startup.status === filterStatus;
      return searchMatch && statusMatch;
    });
  }, [startups, searchTerm, filterStatus]);

  const toggleRow = (id: string) => {
    setExpandedRow(prev => (prev === id ? null : id));
  };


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

      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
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
          </div>

          <div className="border rounded-lg overflow-hidden">
            {filteredStartups.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground animate-scale-in">
                <p>
                  {startups.length === 0 ? t('admin.startups.noStartupsYet') : t('admin.startups.noStartupsMatch')}
                </p>
                {(startups.length > 0 && (searchTerm || filterStatus !== 'all')) && (
                   <Button variant="link" onClick={() => { setSearchTerm(''); setFilterStatus('all'); }}>{t('admin.startups.clearFilters')}</Button>
                )}
              </div>
            ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12"></TableHead>
                        <TableHead>{t('admin.startups.table.name')}</TableHead>
                        <TableHead>{t('admin.startups.table.founder')}</TableHead>
                        <TableHead>{t('admin.startups.table.submitted')}</TableHead>
                        <TableHead>{t('admin.startups.table.status')}</TableHead>
                        <TableHead className="text-right">{t('admin.startups.table.actions')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                {filteredStartups.map((startup) => (
                    <Fragment key={startup.id}>
                        <TableRow>
                             <TableCell>
                                <Button variant="ghost" size="icon" onClick={() => toggleRow(startup.id)} className="h-8 w-8">
                                    {expandedRow === startup.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                </Button>
                            </TableCell>
                            <TableCell className="font-medium">{startup.name}</TableCell>
                            <TableCell>{startup.founderName}</TableCell>
                            <TableCell>{format(parseISO(startup.submittedAt), "MMM d, yyyy")}</TableCell>
                            <TableCell>{getStatusComponent(startup.status)}</TableCell>
                            <TableCell className="text-right">
                                {startup.status === 'pending_approval' && (
                                    <>
                                        <Button onClick={() => handleStatusChange(startup.id, 'approved')} variant="outline" size="sm" className="mr-2"><CheckCircle className="mr-2 h-4 w-4 text-green-500" />{t('admin.startups.actions.approve')}</Button>
                                        <Button onClick={() => handleStatusChange(startup.id, 'rejected')} variant="outline" size="sm"><XCircle className="mr-2 h-4 w-4 text-red-500" />{t('admin.startups.actions.reject')}</Button>
                                    </>
                                )}
                                {startup.status === 'rejected' && (
                                    <Button onClick={() => handleStatusChange(startup.id, 'approved')} variant="outline" size="sm"><CheckCircle className="mr-2 h-4 w-4" />{t('admin.startups.actions.approve')}</Button>
                                )}
                                {startup.status === 'approved' && (
                                    <Button onClick={() => handleStatusChange(startup.id, 'rejected')} variant="outline" size="sm"><XCircle className="mr-2 h-4 w-4" />{t('admin.startups.actions.markRejected')}</Button>
                                )}
                            </TableCell>
                        </TableRow>
                        {expandedRow === startup.id && (
                            <TableRow className="bg-muted/30 hover:bg-muted/30">
                                <TableCell colSpan={6} className="p-0">
                                    <div className="p-4 space-y-4">
                                        <p><strong>{t('admin.startups.modal.description')}:</strong> {startup.description || "No description provided."}</p>
                                        {startup.website && <p><strong>{t('admin.startups.modal.website')}:</strong> <a href={startup.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{startup.website}</a></p>}
                                        
                                        {startup.photoUrls && startup.photoUrls.length > 0 && (
                                        <div>
                                            <strong>{t('admin.startups.modal.photos')}:</strong>
                                            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                                            {startup.photoUrls.map((url, index) => (
                                                <div key={index} className="relative aspect-video rounded-md overflow-hidden border hover:scale-105 transition-transform duration-200">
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
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </Fragment>
                ))}
                </TableBody>
            </Table>
            )}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
