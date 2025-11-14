
"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole, type AppUser } from '@/types';
import { Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser(); // Use the hook to get auth state

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    // If Firebase is still checking the user, do nothing yet.
    if (isUserLoading) {
      return;
    }

    // If no user is logged in, redirect immediately.
    if (!user) {
      router.push('/auth/login');
      return;
    }

    // User is logged in, now verify their role from Firestore.
    const verifyAdminRole = async () => {
      const userDocRef = doc(firestore, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const userData = userDocSnap.data() as AppUser;
        if (userData.role === UserRole.ADMIN) {
          setIsAuthorized(true);
        } else {
          // User is valid but not an admin.
          router.push('/events'); // Or a dedicated "unauthorized" page
        }
      } else {
        // Logged in user has no corresponding document in Firestore.
        router.push('/auth/login');
      }
      setIsVerifying(false);
    };

    verifyAdminRole();

  }, [user, isUserLoading, firestore, router]);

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
