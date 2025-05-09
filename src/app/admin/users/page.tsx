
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
import type { AppUser } from '@/types';
import { UserRole } from '@/types';
import { getUsers, saveUsers } from '@/data/users';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Users, Search, MoreVertical, CheckCircle, XCircle, AlertTriangle, UserCog, UserCheck, UserX, Loader2 } from 'lucide-react';

export default function UserManagementPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<UserRole | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<AppUser['status'] | 'all'>('all');

  const { toast } = useToast();

  useEffect(() => {
    setUsers(getUsers());
    setIsLoading(false);

    const handleUsersUpdated = () => {
      setUsers(getUsers());
    };
    window.addEventListener('usersUpdated', handleUsersUpdated);
    return () => {
      window.removeEventListener('usersUpdated', handleUsersUpdated);
    };
  }, []);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    if (newRole === UserRole.ADMIN) {
        toast({ title: "Action Not Allowed", description: "Cannot change role to Admin.", variant: "destructive"});
        return;
    }
    const updatedUsers = users.map(user =>
      user.id === userId ? { ...user, role: newRole } : user
    );
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    toast({ title: "User Role Updated", description: `Role for user ${userId} changed to ${newRole}.` });
  };

  const handleStatusChange = (userId: string, newStatus: AppUser['status']) => {
    const userToUpdate = users.find(u => u.id === userId);
    if (userToUpdate && userToUpdate.role === UserRole.ADMIN) {
        toast({ title: "Action Not Allowed", description: "Cannot change status of an Admin user.", variant: "destructive"});
        return;
    }
    const updatedUsers = users.map(user =>
      user.id === userId ? { ...user, status: newStatus } : user
    );
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    toast({ title: "User Status Updated", description: `Status for user ${userId} changed to ${newStatus}.` });
  };

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const searchMatch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.familyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const roleMatch = filterRole === 'all' || user.role === filterRole;
      const statusMatch = filterStatus === 'all' || user.status === filterStatus;
      return searchMatch && roleMatch && statusMatch;
    });
  }, [users, searchTerm, filterRole, filterStatus]);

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
            <Users className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">User Management</CardTitle>
              <CardDescription className="text-foreground/80">
                View, manage roles, and approve/disable user accounts.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex items-center gap-2 flex-grow">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow"
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Select value={filterRole} onValueChange={(value) => setFilterRole(value as UserRole | 'all')}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {Object.values(UserRole).map(role => (
                    <SelectItem key={role} value={role}>{role}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as AppUser['status'] | 'all')}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending_approval">Pending Approval</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>
                {users.length === 0 ? "No users found." : "No users match your search criteria."}
              </p>
              {(users.length > 0 && (searchTerm || filterRole !== 'all' || filterStatus !== 'all')) && (
                <Button variant="link" onClick={() => { setSearchTerm(''); setFilterRole('all'); setFilterStatus('all'); }}>Clear filters</Button>
              )}
            </div>
          ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Faculty</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name} {user.familyName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                       {user.role === UserRole.ADMIN ? (
                         <span className="font-semibold text-primary">{user.role}</span>
                       ) : (
                        <Select 
                          value={user.role} 
                          onValueChange={(newRole) => handleRoleChange(user.id, newRole as UserRole)}
                          disabled={user.role === UserRole.ADMIN}
                        >
                          <SelectTrigger className="w-[120px] h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.values(UserRole)
                                .filter(r => r !== UserRole.ADMIN) // Prevent changing to Admin
                                .map(role => (
                              <SelectItem key={role} value={role} className="text-xs">{role}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                       )}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-700 dark:text-green-100' :
                        user.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-yellow-100' :
                        'bg-red-100 text-red-700 dark:bg-red-700 dark:text-red-100'
                      }`}>
                        {user.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>{user.faculty}</TableCell>
                    <TableCell>{format(parseISO(user.createdAt), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-right">
                       {user.role !== UserRole.ADMIN && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {user.status === 'pending_approval' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'active')}>
                                <UserCheck className="mr-2 h-4 w-4" /> Approve User
                              </DropdownMenuItem>
                            )}
                            {user.status === 'active' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'disabled')} className="text-destructive focus:text-destructive">
                                <UserX className="mr-2 h-4 w-4" /> Disable User
                              </DropdownMenuItem>
                            )}
                            {user.status === 'disabled' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'active')}>
                                <UserCheck className="mr-2 h-4 w-4" /> Enable User
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem disabled>
                              <UserCog className="mr-2 h-4 w-4" /> View Details (soon)
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                       )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
