'use client';

import { SessionProvider, useSession } from 'next-auth/react';
import type { Session } from 'next-auth';
import { useEffect, type ReactNode } from 'react';
import { UserRole, type AppUser } from '@/types';

function getAppUser(session: Session | null): AppUser | null {
  const sessionUser = session?.user;
  if (!sessionUser) return null;
  if (sessionUser.appUser) return sessionUser.appUser;
  if (sessionUser.role !== 'admin') return null;
  return {
    id: sessionUser.id,
    name: sessionUser.name ?? '',
    familyName: '',
    email: sessionUser.email ?? '',
    role: UserRole.ADMIN,
    status: 'active',
    createdAt: new Date().toISOString()
  };
}

function LegacySessionBridge() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') return;
    const user = getAppUser(session);
    if (user) {
      localStorage.setItem('loggedInUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('loggedInUser');
    }
    window.dispatchEvent(new CustomEvent('authChange'));
  }, [session, status]);

  return null;
}

export function AppSessionProvider({
  children,
  session
}: {
  children: ReactNode;
  session?: Session | null;
}) {
  return (
    <SessionProvider session={session}>
      <LegacySessionBridge />
      {children}
    </SessionProvider>
  );
}

export function useAppSession() {
  const { data, status } = useSession();
  return {
    user: getAppUser(data),
    isUserLoading: status === 'loading',
    userError: null
  };
}
