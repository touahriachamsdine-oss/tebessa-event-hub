
import type { AppUser } from '@/types';
import { UserRole } from '@/types';

// Default password for demo purposes. In a real app, this would be handled securely.
const DEFAULT_PASSWORD = "Password123!";

const initialSampleUsers: AppUser[] = [
  {
    id: 'user1',
    name: 'Aisha',
    familyName: 'Khadraoui',
    email: 'aisha.k@example.com',
    password: DEFAULT_PASSWORD,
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
    password: DEFAULT_PASSWORD,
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
    password: DEFAULT_PASSWORD,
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
    password: DEFAULT_PASSWORD,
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
    password: 'testtest', // Specific password for this admin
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
    password: 'incubatorADMIN', // Specific password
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
    password: 'testsodani', // Specific password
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
        const users = JSON.parse(storedUsers) as AppUser[];
        // Check if admin users might have stale data (e.g., missing passwords)
        const admins = users.filter(u => u.role === UserRole.ADMIN);
        const initialAdmins = initialSampleUsers.filter(u => u.role === UserRole.ADMIN);

        // If there are admins in stored data and any of them are missing a password,
        // or if the number of admins doesn't match initial data (could indicate partial/old data),
        // it's safer to re-seed.
        const shouldReseed = admins.length > 0 && 
                             (admins.some(a => a.password === undefined) || 
                              admins.length !== initialAdmins.length ||
                              !admins.every(storedAdmin => 
                                initialAdmins.find(initAdmin => initAdmin.email === storedAdmin.email && initAdmin.password !== undefined)
                              )
                             );

        if (shouldReseed) {
          console.warn("Admin user data in localStorage might be stale or incomplete. Re-seeding from initialSampleUsers.");
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialSampleUsers));
          return JSON.parse(JSON.stringify(initialSampleUsers));
        }
        return users;
      } catch (e) {
        console.error("Failed to parse users from localStorage, re-initializing.", e);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialSampleUsers));
        return JSON.parse(JSON.stringify(initialSampleUsers));
      }
    } else {
      // If no stored users, initialize with sample users
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialSampleUsers));
      return JSON.parse(JSON.stringify(initialSampleUsers));
    }
  }
  // Fallback for server-side rendering or if window is not defined
  return JSON.parse(JSON.stringify(initialSampleUsers));
};

export const saveUsers = (updatedUsers: AppUser[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    window.dispatchEvent(new CustomEvent('usersUpdated'));
  }
  console.log("Users saved (simulated):", updatedUsers);
};

export const addUser = (newUser: Omit<AppUser, 'id' | 'createdAt' | 'status'> & { password?: string }): AppUser => {
  const currentUsers = getUsers();
  const userToAdd: AppUser = {
    ...newUser,
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7), 
    createdAt: new Date().toISOString(),
    status: 'pending_approval', 
  };
  const updatedUsers = [...currentUsers, userToAdd];
  saveUsers(updatedUsers);
  return userToAdd;
};
