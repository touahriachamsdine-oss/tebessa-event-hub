
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import type { Startup } from '@/types';
import { getStartups, saveStartups } from '@/data/startups';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Building, Search, MoreVertical, CheckCircle, XCircle, AlertTriangle, Eye, Loader2 } from 'lucide-react';

export default function StartupApprovalsPage() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<Startup['status'] | 'all'>('all');
  const [selectedStartup, setSelectedStartup] = useState<Startup | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    setStartups(getStartups());
    setIsLoading(false);

    const handleStartupsUpdated = () => {
      setStartups(getStartups());
    };
    window.addEventListener('startupsUpdated', handleStartupsUpdated);
    return () => {
      window.removeEventListener('startupsUpdated', handleStartupsUpdated);
    };
  }, []);

  const handleStatusChange = (startupId: string, newStatus: Startup['status']) => {
    const updatedStartups = startups.map(startup =>
      startup.id === startupId ? { ...startup, status: newStatus } : startup
    );
    setStartups(updatedStartups);
    saveStartups(updatedStartups);
    toast({ title: "Startup Status Updated", description: `Status for startup ${startupId} changed to ${newStatus}.` });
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
    <div className="space-y-6">
      <Button asChild variant="outline">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Admin Panel
        </Link>
      </Button>

      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Building className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">Startup Approvals</CardTitle>
              <CardDescription className="text-foreground/80">
                Review and manage startup affiliation requests.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex items-center gap-2 flex-grow">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by name or founder..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow"
              />
            </div>
            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as Startup['status'] | 'all')}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending_approval">Pending Approval</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredStartups.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>
                {startups.length === 0 ? "No startups submitted yet." : "No startups match your search criteria."}
              </p>
              {(startups.length > 0 && (searchTerm || filterStatus !== 'all')) && (
                 <Button variant="link" onClick={() => { setSearchTerm(''); setFilterStatus('all'); }}>Clear filters</Button>
              )}
            </div>
          ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Startup Name</TableHead>
                  <TableHead>Founder</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStartups.map((startup) => (
                  <TableRow key={startup.id}>
                    <TableCell className="font-medium">{startup.name}</TableCell>
                    <TableCell>{startup.founderName} ({startup.founderEmail})</TableCell>
                    <TableCell>{format(parseISO(startup.submittedAt), "MMM d, yyyy")}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        startup.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100' :
                        startup.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100' :
                        'bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100'
                      }`}>
                        {startup.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openDetailsModal(startup)}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                          </DropdownMenuItem>
                          {startup.status === 'pending_approval' && (
                            <>
                              <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'approved')} className="text-green-600 focus:text-green-700">
                                <CheckCircle className="mr-2 h-4 w-4" /> Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'rejected')} className="text-destructive focus:text-destructive">
                                <XCircle className="mr-2 h-4 w-4" /> Reject
                              </DropdownMenuItem>
                            </>
                          )}
                           {startup.status === 'rejected' && (
                             <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'approved')} className="text-green-600 focus:text-green-700">
                                <CheckCircle className="mr-2 h-4 w-4" /> Approve
                              </DropdownMenuItem>
                           )}
                           {startup.status === 'approved' && (
                             <DropdownMenuItem onClick={() => handleStatusChange(startup.id, 'rejected')} className="text-destructive focus:text-destructive">
                                <XCircle className="mr-2 h-4 w-4" /> Mark as Rejected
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
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{selectedStartup.name}</AlertDialogTitle>
              <AlertDialogDescription className="space-y-2">
                <p><strong>Founder:</strong> {selectedStartup.founderName} ({selectedStartup.founderEmail})</p>
                <p><strong>Submitted:</strong> {format(parseISO(selectedStartup.submittedAt), "MMMM d, yyyy 'at' HH:mm")}</p>
                <p><strong>Status:</strong> <span className={`font-medium ${
                  selectedStartup.status === 'approved' ? 'text-green-600' :
                  selectedStartup.status === 'pending_approval' ? 'text-yellow-600' : 'text-red-600'
                }`}>{selectedStartup.status.replace('_', ' ')}</span></p>
                <p><strong>Description:</strong> {selectedStartup.description}</p>
                {selectedStartup.website && <p><strong>Website:</strong> <a href={selectedStartup.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{selectedStartup.website}</a></p>}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setIsModalOpen(false)}>Close</AlertDialogCancel>
              {selectedStartup.status === 'pending_approval' && (
                <>
                  <AlertDialogAction
                    onClick={() => {
                      handleStatusChange(selectedStartup.id, 'approved');
                      setIsModalOpen(false);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Approve
                  </AlertDialogAction>
                  <AlertDialogAction
                    onClick={() => {
                      handleStatusChange(selectedStartup.id, 'rejected');
                      setIsModalOpen(false);
                    }}
                     className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                  >
                    Reject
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
