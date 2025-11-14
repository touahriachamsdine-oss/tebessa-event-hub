
import type { AppUser, Startup } from '@/types';
import { UserRole } from '@/types';
import { addNotification } from './notifications'; // Import notification helper
import { getStartups, saveStartups } from './startups';

const DEFAULT_PASSWORD = "Password123!";

// This data is now just for initial seeding if localStorage is empty.
const initialSampleUsers: AppUser[] = [
  {
    id: 'firebase-uid-admin1', // Replace with actual Firebase UID after first login
    name: 'Chamseddine',
    familyName: 'Iron',
    email: 'ironchamse@gmail.com',
    role: UserRole.ADMIN,
    faculty: 'Administration',
    status: 'active',
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'firebase-uid-admin2',
    name: 'Mouhamed Salah',
    familyName: 'Soudani',
    email: 'soudani.mouhamedsalah@univ-tebessa.dz',
    role: UserRole.ADMIN,
    faculty: 'Administration',
    status: 'active',
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
  },
    {
    id: 'firebase-uid-admin3',
    name: 'Incubator',
    familyName: 'Head',
    email: 'incubator-head@admin.com',
    role: UserRole.ADMIN,
    faculty: 'Administration',
    status: 'active',
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const USERS_STORAGE_KEY = 'demoUsers';

// This is now effectively a cache/mock persistence layer.
// In a real Firestore app, these functions would interact with Firestore collections.
const getUsersFromStorage = (): AppUser[] => {
    let usersToReturn: AppUser[] = [];
    if (typeof window !== 'undefined') {
        const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
        try {
            const parsedUsers = storedUsers ? JSON.parse(storedUsers) : [];
            const userMap = new Map<string, AppUser>();

            initialSampleUsers.forEach(user => userMap.set(user.email, {...user}));
            parsedUsers.forEach((user: AppUser) => userMap.set(user.email, user));

            usersToReturn = Array.from(userMap.values());
            
        } catch (e) {
            console.error("Failed to parse or merge users from localStorage, re-initializing.", e);
            usersToReturn = [...initialSampleUsers];
        }
        // We no longer save passwords in this list. Auth is separate.
        const usersWithoutPasswords = usersToReturn.map(({ password, ...user }) => user);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersWithoutPasswords));
    } else {
        usersToReturn = [...initialSampleUsers];
    }
    const finalUsers = usersToReturn.map(({ password, ...user }) => user);
    return JSON.parse(JSON.stringify(finalUsers.map(u => ({...u, startupAffiliation: u.startupAffiliation || undefined, startupId: u.startupId || undefined }))));
}

export const getUsers = (): Promise<AppUser[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(getUsersFromStorage());
    }, 50); // Simulate async
  });
};

export const saveUsers = (updatedUsers: AppUser[]): Promise<void> => {
  return new Promise(resolve => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const usersToSave = updatedUsers.map(({ password, ...user }) => ({
          ...user,
          startupAffiliation: user.startupAffiliation || undefined,
          startupId: user.startupId || undefined,
        }));
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToSave));
        window.dispatchEvent(new CustomEvent('usersUpdated'));
      }
      resolve();
    }, 50);
  });
};

// addUser is now only for adding the user profile to the database after Firebase Auth creates the user.
export const addUserProfile = async (newUserPayload: AppUser): Promise<AppUser> => {
  const currentUsers = await getUsers();
  
  const existingUser = currentUsers.find(user => user.email === newUserPayload.email);
  if (existingUser) {
    throw new Error(`User with email ${newUserPayload.email} already exists.`);
  }

  const { password, ...userProfile } = newUserPayload; // Explicitly remove password before saving
  const updatedUsers = [...currentUsers, userProfile];
  await saveUsers(updatedUsers);

  const admins = updatedUsers.filter(u => u.role === UserRole.ADMIN);
  admins.forEach(admin => {
    addNotification(
        admin.email, 
        `New user "${userProfile.name} ${userProfile.familyName}" registered and is awaiting approval.`,
        '/admin/users'
    );
  });

  return userProfile;
};
