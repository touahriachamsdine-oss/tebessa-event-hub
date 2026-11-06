import type { DefaultSession } from 'next-auth';
import type { AppUser } from '@/types';

export type AppRole =
  | 'team'
  | 'reviewer'
  | 'admin'
  | 'member'
  | AppUser['role'];

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      teamDomain: string | null;
      appUser?: AppUser;
    } & DefaultSession['user'];
  }

  interface User {
    role?: AppRole;
    teamDomain?: string | null;
    appUser?: AppUser;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: AppRole;
    teamDomain?: string | null;
    appUser?: AppUser;
  }
}