
"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@/types';
import { Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useAppSession } from '@/providers/app-session-provider';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const { user, isUserLoading } = useAppSession();

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    if (isUserLoading) {
      return;
    }

    if (!user) {
      router.push('/auth/login');
      return;
    }
    if (user.role === UserRole.ADMIN) {
      setIsAuthorized(true);
    } else {
      router.push('/events');
    }
    setIsVerifying(false);
  }, [user, isUserLoading, router]);

  if (isVerifying || isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen animate-fade-in">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg text-foreground/80">{t('loadingAdminArea') || 'Verifying Access...'}</p>
      </div>
    );
  }

  if (!isAuthorized) {
    // This case is a fallback while redirecting.
    return (
       <div className="flex flex-col items-center justify-center min-h-screen animate-fade-in">
        <p className="mt-4 text-lg text-destructive">{t('unauthorizedAccess') || 'Unauthorized. Redirecting...'}</p>
      </div>
    );
  }

  return <div className="animate-fade-in">{children}</div>;
}
