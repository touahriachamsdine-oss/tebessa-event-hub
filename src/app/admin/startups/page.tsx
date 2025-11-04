
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import type { Startup } from '@/types';
import { getStartups, saveStartups } from '@/data/startups';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Building, Search, MoreVertical, CheckCircle, XCircle, Eye, Loader2, Image as ImageIcon } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import Image from 'next/image'; // For displaying images

export default function StartupApprovalsPage() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<Startup['status'] | 'all'>('all');
  const [selectedStartup, setSelectedStartup] = useState<Startup | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { toast } = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    const fetchStartups = async () => {
      const fetchedStartups = await getStartups();
      setStartups(fetchedStartups);
      setIsLoading(false);
    };

    fetchStartups();

    const handleStartupsUpdated = async () => {
      const updatedStartups = await getStartups();
      setStartups(updatedStartups);
    };
    window.addEventListener('startupsUpdated', handleStartupsUpdated);
    return () => {
      window.removeEventListener('startupsUpdated', handleStartupsUpdated);
    };
  }, []);

  const getStatusText = (status: Startup['status']) => {
    switch (status) {
      case 'pending_approval': return t('admin.startups.statusText.pending_approval');
      case 'approved': return t('admin.startups.statusText.approved');
      case 'rejected': return t('admin.startups.statusText.rejected');
      default: return status;
    }
  };

  const handleStatusChange = async (startupId: string, newStatus: Startup['status']) => {
    const currentStartups = await getStartups();
    const startupToUpdate = currentStartups.find(s => s.id === startupId);
    if (!startupToUpdate) return;

    const updatedStartups = currentStartups.map(startup =>
      startup.id === startupId ? { ...startup, status: newStatus } : startup
    );
    await saveStartups(updatedStartups);
    setStartups(updatedStartups); // update local state
    toast({ 
      title: t('admin.startups.toast.statusUpdated.title'), 
      description: t('admin.startups.toast.statusUpdated.description', { startupName: startupToUpdate.name, status: getStatusText(newStatus) })
    });
  };

  const filteredStartups = useMemo(() => {
    if (!Array.isArray(startups)) return [];
    return startups.filter(startup => {
      const searchMatch = startup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          startup.founderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          startup.founderEmail.toLowerCase().includes(searchTerm.toLowerCase());
      const statusMatch = filterStatus === 'all' || startup.status === filterStatus;
      return searchMatch && statusMatch;
    });
  }, [startups, searchTerm, filterStatus, t]);

  const openDetailsModal = (startup: Startup) => {
    setSelectedStartup(startup);
    setIsModalOpen(true);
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
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.startups.table.name')}</TableHead>
                  <TableHead>{t('admin.startups.table.founder')}</TableHead>
                  <TableHead>{t('admin.startups.table.submitted')}</TableHead>
                  <TableHead>{t('admin.startups.table.status')}</TableHead>
                  <TableHead className="text-right">{t('admin.startups.table.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStartups.map((startup, index) => (
                  <TableRow key={startup.id} className="hover:bg-muted/20 transition-colors animate-subtle-slide-in-up" style={{animationDelay: `${index * 0.05}s`}}>
                    <TableCell className="font-medium">{startup.name}</TableCell>
                    <TableCell>{startup.founderName} ({startup.founderEmail})</TableCell>
                    <TableCell>{format(parseISO(startup.submittedAt), "MMM d, yyyy")}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        startup.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100' :
                        startup.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100' :
                        'bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100'
                      }`}>
                        {getStatusText(startup.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 transform hover:scale-110 hover:-translate-y-0.5 active:scale-90 transition-all duration-200 ease-in-out">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openDetailsModal(startup)}>
                            <Eye className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.startups.actions.viewDetails')}
                          </DropdownMenuItem>
                          {startup.status === 'pending_approval' && (
                            <>
                              <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'approved')} className="text-green-600 focus:text-green-700">
                                <CheckCircle className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.startups.actions.approve')}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'rejected')} className="text-destructive focus:text-destructive">
                                <XCircle className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.startups.actions.reject')}
                              </DropdownMenuItem>
                            </>
                          )}
                           {startup.status === 'rejected' && (
                             <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'approved')} className="text-green-600 focus:text-green-700">
                                <CheckCircle className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.startups.actions.approve')}
                              </DropdownMenuItem>
                           )}
                           {startup.status === 'approved' && (
                             <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'rejected')} className="text-destructive focus:text-destructive">
                                <XCircle className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.startups.actions.markRejected')}
                              </DropdownMenuItem>
                           )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}
        </CardContent>
      </Card>

      {selectedStartup && (
        <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <AlertDialogContent className="max-w-lg">
            <AlertDialogHeader>
              <AlertDialogTitle>{selectedStartup.name}</AlertDialogTitle>
              <AlertDialogDescription className="space-y-3 text-sm max-h-[60vh] overflow-y-auto pr-2">
                <p><strong>{t('admin.startups.modal.founder')}:</strong> {selectedStartup.founderName} ({selectedStartup.founderEmail})</p>
                <p><strong>{t('admin.startups.modal.submitted')}:</strong> {format(parseISO(selectedStartup.submittedAt), "MMMM d, yyyy 'at' HH:mm")}</p>
                <p><strong>{t('admin.startups.modal.status')}:</strong> <span className={`font-medium ${
                  selectedStartup.status === 'approved' ? 'text-green-600' :
                  selectedStartup.status === 'pending_approval' ? 'text-yellow-600' : 'text-red-600'
                }`}>{getStatusText(selectedStartup.status)}</span></p>
                <p><strong>{t('admin.startups.modal.description')}:</strong> {selectedStartup.description}</p>
                {selectedStartup.website && <p><strong>{t('admin.startups.modal.website')}:</strong> <a href={selectedStartup.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{selectedStartup.website}</a></p>}
                {selectedStartup.photoUrls && selectedStartup.photoUrls.length > 0 && (
                  <div>
                    <strong>{t('admin.startups.modal.photos')}:</strong>
                    <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                      {selectedStartup.photoUrls.map((url, index) => (
                        <div key={index} className="relative aspect-video rounded-md overflow-hidden border hover:scale-105 transition-transform duration-200">
                          <Image 
                            src={url || "https://placehold.co/200x150.png"} // Fallback
                            alt={`${t('admin.startups.modal.photoAlt', { startupName: selectedStartup.name, number: index + 1})}`} 
                            layout="fill"
                            objectFit="cover"
                            data-ai-hint="startup photo"
                            onError={(e) => { e.currentTarget.src = "https://placehold.co/200x150.png/destructive/white?text=Error"; }} // Generic fallback
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                 {(!selectedStartup.photoUrls || selectedStartup.photoUrls.length === 0) && (
                    <p><strong>{t('admin.startups.modal.photos')}:</strong> {t('admin.startups.modal.noPhotos')}</p>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setIsModalOpen(false)}>{t('admin.startups.modal.close')}</AlertDialogCancel>
              {selectedStartup.status === 'pending_approval' && (
                <>
                  <AlertDialogAction
                    onClick={() => {
                      handleStatusChange(selectedStartup.id, 'approved');
                      setIsModalOpen(false);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white transform hover:scale-105 active:scale-95 transition-all duration-200 ease-in-out"
                  >
                    {t('admin.startups.modal.approve')}
                  </AlertDialogAction>
                  <AlertDialogAction
                    onClick={() => {
                      handleStatusChange(selectedStartup.id, 'rejected');
                      setIsModalOpen(false);
                    }}
                     className="bg-destructive hover:bg-destructive/90 text-destructive-foreground transform hover:scale-105 active:scale-95 transition-all duration-200 ease-in-out"
                  >
                    {t('admin.startups.modal.reject')}
                  </AlertDialogAction>
                </>
              )}
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

    