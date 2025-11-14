
import type { AppUser, Startup } from '@/types';
import { UserRole } from '@/types';
import { addNotification } from './notifications'; // Import notification helper
import { getStartups, saveStartups } from './startups';

const DEFAULT_PASSWORD = "Password123!";

// This data is now just for initial seeding if localStorage is empty.
const initialSampleUsers: AppUser[] = [
  {
    id: 'firebase-uid-admin1', // This will be replaced by actual Firebase UID on first login
    name: 'Chamseddine',
    familyName: 'Iron',
    email: 'ironchamse@gmail.com',
    password: DEFAULT_PASSWORD, // Included for initial sign-in simulation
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
    password: DEFAULT_PASSWORD,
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
    password: DEFAULT_PASSWORD,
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
        
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToReturn));
        return JSON.parse(JSON.stringify(usersToReturn));
    }
    
    return JSON.parse(JSON.stringify(initialSampleUsers));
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
        const usersToSave = updatedUsers.map(user => ({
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

// This function simulates finding a user in our "database" by email
export const findUserByEmail = async (email: string): Promise<AppUser | undefined> => {
    const users = await getUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
};

// addUser is now only for adding the user profile to the database after Firebase Auth creates the user.
export const addUserProfile = async (newUserPayload: Omit<AppUser, 'password'>): Promise<AppUser> => {
  const currentUsers = await getUsers();
  
  const existingUser = currentUsers.find(user => user.email === newUserPayload.email);
  if (existingUser) {
    throw new Error(`User with email ${newUserPayload.email} already exists.`);
  }

  const updatedUsers = [...currentUsers, newUserPayload];
  await saveUsers(updatedUsers);

  const admins = updatedUsers.filter(u => u.role === UserRole.ADMIN);
  admins.forEach(admin => {
    addNotification(
        admin.email, 
        `New user "${newUserPayload.name} ${newUserPayload.familyName}" registered and is awaiting approval.`,
        '/admin/users'
    );
  });

  return newUserPayload;
};
