
import type { AppUser } from '@/types';
import { UserRole } from '@/types';

const initialSampleUsers: AppUser[] = [
  {
    id: 'user1',
    name: 'Aisha',
    familyName: 'Khadraoui',
    email: 'aisha.k@example.com',
    role: UserRole.STUDENT,
    faculty: 'كلية العلوم الدقيقة و علوم الطبيعة و الحياة',
    status: 'active',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
    startupAffiliation: 'GreenTech Solutions',
  },
  {
    id: 'user2',
    name: 'Youssef',
    familyName: 'Brahimi',
    email: 'youssef.b@example.com',
    role: UserRole.TEACHER,
    faculty: 'معهد العلوم و تكنلوجيا',
    status: 'active',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
  },
  {
    id: 'user3',
    name: 'Fatima',
    familyName: 'Zohra',
    email: 'fatima.z@example.com',
    role: UserRole.STUDENT,
    faculty: 'كلية الاداب و اللغات',
    status: 'pending_approval',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
  },
  {
    id: 'user4',
    name: 'Ahmed',
    familyName: 'Cherif',
    email: 'ahmed.c@example.com',
    role: UserRole.STUDENT,
    faculty: 'كلية الحقوق',
    status: 'disabled',
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days ago
    startupAffiliation: 'EduInnovate',
  },
  {
    id: 'adminUser',
    name: 'Chamseddine',
    familyName: 'Iron',
    email: 'ironchamse@gmail.com',
    role: UserRole.ADMIN,
    faculty: 'Administration',
    status: 'active',
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'adminUser2',
    name: 'Mouhamed Salah',
    familyName: 'Soudani',
    email: 'soudani.mouhamedsalah@univ-tebessa.dz',
    role: UserRole.ADMIN,
    faculty: 'Administration',
    status: 'active',
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'adminUser3',
    name: 'Test',
    familyName: 'Admin',
    email: 'testadmin@example.com',
    role: UserRole.ADMIN,
    faculty: 'Administration',
    status: 'active',
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const USERS_STORAGE_KEY = 'demoUsers';

export const getUsers = (): AppUser[] => {
  if (typeof window !== 'undefined') {
    const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (storedUsers) {
      try {
        return JSON.parse(storedUsers);
      } catch (e) {
        console.error("Failed to parse users from localStorage", e);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialSampleUsers));
        return JSON.parse(JSON.stringify(initialSampleUsers));
      }
    } else {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialSampleUsers));
      return JSON.parse(JSON.stringify(initialSampleUsers));
    }
  }
  return JSON.parse(JSON.stringify(initialSampleUsers));
};

export const saveUsers = (updatedUsers: AppUser[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    window.dispatchEvent(new CustomEvent('usersUpdated'));
  }
  console.log("Users saved (simulated):", updatedUsers);
};

export const addUser = (newUser: Omit<AppUser, 'id' | 'createdAt' | 'status'>): AppUser => {
  const currentUsers = getUsers();
  const userToAdd: AppUser = {
    ...newUser,
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7), // Generate a unique ID
    createdAt: new Date().toISOString(),
    status: 'pending_approval', // Default status for new registrations
  };
  const updatedUsers = [...currentUsers, userToAdd];
  saveUsers(updatedUsers);
  return userToAdd;
};
```