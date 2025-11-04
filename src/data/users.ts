
import type { AppUser, Startup } from '@/types';
import { UserRole } from '@/types';
import { addNotification } from './notifications'; // Import notification helper
import { getStartups, saveStartups } from './startups';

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
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    startupAffiliation: 'GreenTech Solutions',
    startupId: 'startup1',
    registrationNumber: '2021001',
    academicYear: 'third',
    dob: '2001-05-15',
    pob: 'Tebessa',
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
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    rank: 'Professor',
    specialization: 'Computer Science',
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
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    registrationNumber: '2022002',
    academicYear: 'second',
    dob: '2002-08-20',
    pob: 'Annaba',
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
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    startupAffiliation: 'EduInnovate',
    startupId: 'startup2',
    registrationNumber: '2020003',
    academicYear: 'third',
    dob: '2000-11-10',
    pob: 'Constantine',
  },
  {
    id: 'adminUser',
    name: 'Chamseddine',
    familyName: 'Iron',
    email: 'ironchamse@gmail.com',
    password: 'testtest',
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
    password: 'incubatorADMIN',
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
    password: 'testsodani',
    role: UserRole.ADMIN,
    faculty: 'Administration',
    status: 'active',
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const USERS_STORAGE_KEY = 'demoUsers';

const getUsersFromStorage = (): AppUser[] => {
    let usersToReturn: AppUser[] = [];
    if (typeof window !== 'undefined') {
        const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
        try {
            const parsedUsers = storedUsers ? JSON.parse(storedUsers) : [];
            const userMap = new Map<string, AppUser>();

            // Add initial users to map first to establish base
            initialSampleUsers.forEach(user => userMap.set(user.email, {...user}));
            
            // Overwrite with stored users, preserving initial users if not in storage
            parsedUsers.forEach((user: AppUser) => userMap.set(user.email, user));

            usersToReturn = Array.from(userMap.values());
            
        } catch (e) {
            console.error("Failed to parse or merge users from localStorage, re-initializing.", e);
            usersToReturn = [...initialSampleUsers];
        }
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToReturn));
    } else {
        usersToReturn = [...initialSampleUsers];
    }
    return JSON.parse(JSON.stringify(usersToReturn.map(u => ({...u, startupAffiliation: u.startupAffiliation || undefined, startupId: u.startupId || undefined }))));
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

export const addUser = async (newUserPayload: Omit<AppUser, 'id' | 'createdAt' | 'status'> & { password?: string, startupId?: string }): Promise<AppUser> => {
  const currentUsers = await getUsers();
  
  const existingUser = currentUsers.find(user => user.email === newUserPayload.email);
  if (existingUser) {
    throw new Error(`User with email ${newUserPayload.email} already exists.`);
  }

  // Handle adding user to an existing startup team
  if (newUserPayload.startupAffiliation && newUserPayload.role !== UserRole.ENTERPRISE) {
      const startups = await getStartups();
      const startupIndex = startups.findIndex(s => s.name.toLowerCase() === newUserPayload.startupAffiliation?.toLowerCase());
      
      if (startupIndex !== -1) {
          const startup = startups[startupIndex];
          if (newUserPayload.role === UserRole.STUDENT) {
              if (startup.studentIds.length >= 6) {
                  throw new Error(`Startup "${startup.name}" has reached its maximum of 6 students.`);
              }
              startup.studentIds.push(newUserPayload.email);
          } else if (newUserPayload.role === UserRole.TEACHER) {
              if (startup.teacherIds.length >= 3) {
                  throw new Error(`Startup "${startup.name}" has reached its maximum of 3 teachers.`);
              }
              startup.teacherIds.push(newUserPayload.email);
          }
          await saveStartups(startups);
          newUserPayload.startupId = startup.id;
      }
  }

  const userToAdd: AppUser = {
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7), 
    createdAt: new Date().toISOString(),
    status: 'pending_approval',
    ...newUserPayload,
  };
  const updatedUsers = [...currentUsers, userToAdd];
  await saveUsers(updatedUsers);

  // Notify all admins of the new registration
  const admins = updatedUsers.filter(u => u.role === UserRole.ADMIN);
  admins.forEach(admin => {
    addNotification(
        admin.email, 
        `New user "${userToAdd.name} ${userToAdd.familyName}" registered and is awaiting approval.`,
        '/admin/users'
    );
  });

  return userToAdd;
};
