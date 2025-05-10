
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
    startupId: 'startup1',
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
    startupId: 'startup2',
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
  let usersToReturn: AppUser[];

  if (typeof window !== 'undefined') {
    const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (storedUsers) {
      try {
        const parsedUsers = JSON.parse(storedUsers) as AppUser[];
        
        // Merge stored users with initial sample users to ensure all fields are present,
        // especially `startupAffiliation` and `startupId` for existing users in localStorage.
        usersToReturn = initialSampleUsers.map(initialUser => {
          const storedUser = parsedUsers.find(su => su.email === initialUser.email);
          if (storedUser) {
            // User exists in localStorage, merge: localStorage takes precedence for most fields,
            // but ensure critical fields like password and potentially startupId from initial data are considered if missing.
            return {
              ...initialUser, // provides defaults (like password, role if not stored properly)
              ...storedUser,  // overrides with what's actually stored (e.g. changed status, name)
              // Ensure startupAffiliation and startupId are correctly sourced
              startupAffiliation: storedUser.hasOwnProperty('startupAffiliation') ? storedUser.startupAffiliation : initialUser.startupAffiliation,
              startupId: storedUser.hasOwnProperty('startupId') ? storedUser.startupId : initialUser.startupId,
            };
          }
          return initialUser; // User not in localStorage, use initial version
        });

        // Add users from localStorage that are not in initialSampleUsers (e.g., newly registered)
        parsedUsers.forEach(storedUser => {
          if (!usersToReturn.find(u => u.email === storedUser.email)) {
            usersToReturn.push(storedUser);
          }
        });
        
        // Admin re-seeding logic for passwords if necessary
        const currentAdminsInStorage = usersToReturn.filter(u => u.role === UserRole.ADMIN);
        let adminDataModified = false;
        initialSampleUsers.filter(iu => iu.role === UserRole.ADMIN).forEach(initialAdmin => {
            const adminInCurrentData = currentAdminsInStorage.find(ca => ca.email === initialAdmin.email);
            if (adminInCurrentData) {
                if (!adminInCurrentData.password && initialAdmin.password) {
                    adminInCurrentData.password = initialAdmin.password;
                    adminDataModified = true;
                }
            } else {
                // This case should be rare if merge above is correct, but as a safeguard
                usersToReturn.push(initialAdmin);
                adminDataModified = true;
            }
        });

        if(adminDataModified) {
            console.warn("Admin user data updated/merged from initial samples.");
            saveUsers(usersToReturn); // Persist merged data
        }

      } catch (e) {
        console.error("Failed to parse or merge users from localStorage, re-initializing.", e);
        usersToReturn = [...initialSampleUsers];
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToReturn));
      }
    } else {
      // If no stored users, initialize with sample users
      usersToReturn = [...initialSampleUsers];
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToReturn));
    }
  } else {
    // Fallback for server-side rendering or if window is not defined
    usersToReturn = [...initialSampleUsers];
  }
  // Return a deep copy, ensuring startupAffiliation is undefined if falsy (e.g. empty string)
  return JSON.parse(JSON.stringify(usersToReturn.map(u => ({...u, startupAffiliation: u.startupAffiliation || undefined, startupId: u.startupId || undefined }))));
};


export const saveUsers = (updatedUsers: AppUser[]): void => {
  if (typeof window !== 'undefined') {
    // Before saving, ensure startupAffiliation is consistently handled (e.g., undefined if empty)
    const usersToSave = updatedUsers.map(user => ({
      ...user,
      startupAffiliation: user.startupAffiliation || undefined,
      startupId: user.startupId || undefined,
    }));
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToSave));
    window.dispatchEvent(new CustomEvent('usersUpdated'));
  }
  // console.log("Users saved (simulated):", updatedUsers);
};

export const addUser = (newUserPayload: Omit<AppUser, 'id' | 'createdAt' | 'status'> & { password?: string }): AppUser => {
  const currentUsers = getUsers();
  
  // Check if user already exists
  const existingUser = currentUsers.find(user => user.email === newUserPayload.email);
  if (existingUser) {
    // Handle existing user case, e.g., throw error or return existing user
    console.warn(`User with email ${newUserPayload.email} already exists.`);
    // For now, let's prevent adding a duplicate and return the existing one or throw.
    // Depending on desired behavior, you might update the existing user or simply disallow.
    // throw new Error(`User with email ${newUserPayload.email} already exists.`);
    return existingUser; // Or handle as an update if appropriate
  }

  const userToAdd: AppUser = {
    ...newUserPayload,
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7), 
    createdAt: new Date().toISOString(),
    status: 'pending_approval', 
    // startupAffiliation and startupId are directly from newUserPayload
    startupAffiliation: newUserPayload.startupAffiliation || undefined,
    startupId: newUserPayload.startupId || undefined,
  };
  const updatedUsers = [...currentUsers, userToAdd];
  saveUsers(updatedUsers);
  return userToAdd;
};
