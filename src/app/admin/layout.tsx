
"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@/types';
import { Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

interface LoggedInUser {
  email: string;
  role: UserRole;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    let user: LoggedInUser | null = null;
    try {
      const userStr = localStorage.getItem('loggedInUser');
      if (userStr) {
        user = JSON.parse(userStr);
      }
    } catch (e) {
      console.error("Failed to parse loggedInUser from localStorage", e);
    }

    if (user && user.role === UserRole.ADMIN) {
      setIsAuthorized(true);
    } else {
      router.push('/auth/login');
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen animate-fade-in">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg text-foreground/80">{t('loadingAdminArea') || 'Loading Admin Area...'}</p>
      </div>
    );
  }

  if (!isAuthorized) {
    // This case should ideally be handled by the redirect,
    // but as a fallback, or if redirect hasn't completed.
    return (
       <div className="flex flex-col items-center justify-center min-h-screen animate-fade-in">
        <p className="mt-4 text-lg text-destructive">{t('unauthorizedAccess') || 'Unauthorized. Redirecting...'}</p>
      </div>
    );
  }

  return <div className="animate-fade-in">{children}</div>;
}
