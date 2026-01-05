
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import type { AppUser } from '@/types';
import { UserRole } from '@/types';
import { getUsers, saveUsers } from '@/data/users';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Users, Search, MoreVertical, UserCog, UserCheck, UserX, Loader2, PlusCircle } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export default function UserManagementPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<UserRole | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<AppUser['status'] | 'all'>('all');

  const { toast } = useToast();
  const { t } = useTranslation();

  const handleUsersUpdate = async () => {
    const fetchedUsers = await getUsers();
    setUsers(fetchedUsers);
  };
  
  useEffect(() => {
    handleUsersUpdate();
    setIsLoading(false);

    window.addEventListener('usersUpdated', handleUsersUpdate);
    return () => {
      window.removeEventListener('usersUpdated', handleUsersUpdate);
    };
  }, []);

  const getUserRoleText = (role: UserRole) => {
    if (role === UserRole.STUDENT) return t('registerForm.userRoles.student');
    if (role === UserRole.TEACHER) return t('registerForm.userRoles.teacher');
    if (role === UserRole.LAB_STAFF) return t('registerForm.userRoles.lab_staff');
    if (role === UserRole.ALUMNI) return t('registerForm.userRoles.alumni');
    if (role === UserRole.ORGANIZER) return t('registerForm.userRoles.organizer');
    if (role === UserRole.ADMIN) return t('admin.users.role.admin');
    return role;
  };
  
  const getUserStatusText = (status: AppUser['status']) => {
    if (status === 'active') return t('admin.users.statusText.active');
    if (status === 'pending_approval') return t('admin.users.statusText.pending_approval');
    if (status === 'disabled') return t('admin.users.statusText.disabled');
    return status;
  }


  const handleRoleChange = (userId: string, newRole: UserRole) => {
    const userToUpdate = users.find(u => u.id === userId);
    if (!userToUpdate) return;

    if (newRole === UserRole.ADMIN) {
        toast({ 
          title: t('admin.users.toast.cannotChangeAdminRole.title'), 
          description: t('admin.users.toast.cannotChangeAdminRole.description'), 
          variant: "destructive"
        });
        return;
    }
    const updatedUsers = users.map(user =>
      user.id === userId ? { ...user, role: newRole } : user
    );
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    toast({ 
      title: t('admin.users.toast.roleUpdated.title'), 
      description: t('admin.users.toast.roleUpdated.description', { userName: `${userToUpdate.name} ${userToUpdate.familyName}`, role: getUserRoleText(newRole) }) 
    });
  };

  const handleStatusChange = (userId: string, newStatus: AppUser['status']) => {
    const userToUpdate = users.find(u => u.id === userId);
    if (!userToUpdate) return;

    if (userToUpdate.role === UserRole.ADMIN) {
        toast({ 
          title: t('admin.users.toast.cannotChangeAdminStatus.title'), 
          description: t('admin.users.toast.cannotChangeAdminStatus.description'), 
          variant: "destructive"
        });
        return;
    }
    const updatedUsers = users.map(user =>
      user.id === userId ? { ...user, status: newStatus } : user
    );
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
    toast({ 
      title: t('admin.users.toast.statusUpdated.title'), 
      description: t('admin.users.toast.statusUpdated.description', { userName: `${userToUpdate.name} ${userToUpdate.familyName}`, status: getUserStatusText(newStatus) }) 
    });
  };

  const filteredUsers = useMemo(() => {
    if (!Array.isArray(users)) return [];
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
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="outline" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
        <Link href="/admin">
          <ArrowLeft className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" />
          {t('admin.users.backToAdmin')}
        </Link>
      </Button>

      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-3xl font-bold text-primary">{t('admin.users.title')}</CardTitle>
                <CardDescription className="text-foreground/80">
                  {t('admin.users.description')}
                </CardDescription>
              </div>
            </div>
             <Button asChild className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
              <Link href="/admin/users/create">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New User
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex items-center gap-2 flex-grow">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('admin.users.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow"
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Select value={filterRole} onValueChange={(value) => setFilterRole(value as UserRole | 'all')}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder={t('admin.users.filterRolePlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('admin.users.role.all')}</SelectItem>
                  {Object.values(UserRole).map(role => (
                    <SelectItem key={role} value={role}>{getUserRoleText(role)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as AppUser['status'] | 'all')}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder={t('admin.users.filterStatusPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('admin.users.status.all')}</SelectItem>
                  <SelectItem value="active">{t('admin.users.status.active')}</SelectItem>
                  <SelectItem value="pending_approval">{t('admin.users.status.pending')}</SelectItem>
                  <SelectItem value="disabled">{t('admin.users.status.disabled')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground animate-scale-in">
              <p>
                {users.length === 0 ? t('admin.users.noUsersYet') : t('admin.users.noUsersMatch')}
              </p>
              {(users.length > 0 && (searchTerm || filterRole !== 'all' || filterStatus !== 'all')) && (
                <Button variant="link" onClick={() => { setSearchTerm(''); setFilterRole('all'); setFilterStatus('all'); }}>{t('admin.users.clearFilters')}</Button>
              )}
            </div>
          ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin.users.table.fullName')}</TableHead>
                  <TableHead>{t('admin.users.table.email')}</TableHead>
                  <TableHead>{t('admin.users.table.role')}</TableHead>
                  <TableHead>{t('admin.users.table.status')}</TableHead>
                  <TableHead>{t('admin.users.table.faculty')}</TableHead>
                  <TableHead>{t('admin.users.table.joined')}</TableHead>
                  <TableHead className="text-right">{t('admin.users.table.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user, index) => (
                  <TableRow key={user.id} className="hover:bg-muted/20 transition-colors animate-subtle-slide-in-up" style={{animationDelay: `${index * 0.05}s`}}>
                    <TableCell className="font-medium">{user.name} {user.familyName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                       {user.role === UserRole.ADMIN ? (
                         <span className="font-semibold text-primary">{getUserRoleText(user.role)}</span>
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
                                .filter(r => r !== UserRole.ADMIN) 
                                .map(role => (
                              <SelectItem key={role} value={role} className="text-xs">{getUserRoleText(role)}</SelectItem>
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
                        {getUserStatusText(user.status)}
                      </span>
                    </TableCell>
                    <TableCell>{user.faculty}</TableCell>
                    <TableCell>{format(parseISO(user.createdAt), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-right">
                       {user.role !== UserRole.ADMIN && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 transform hover:scale-110 hover:-translate-y-0.5 active:scale-90 transition-all duration-200 ease-in-out">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {user.status === 'pending_approval' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'active')}>
                                <UserCheck className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.users.actions.approve')}
                              </DropdownMenuItem>
                            )}
                            {user.status === 'active' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'disabled')} className="text-destructive focus:text-destructive">
                                <UserX className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.users.actions.disable')}
                              </DropdownMenuItem>
                            )}
                            {user.status === 'disabled' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'active')}>
                                <UserCheck className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.users.actions.enable')}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem disabled>
                              <UserCog className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('admin.users.actions.viewDetailsSoon')}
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
