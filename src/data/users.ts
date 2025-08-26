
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
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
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
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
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
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days ago
    startupAffiliation: 'EduInnovate',
    startupId: 'startup2',
    registrationNumber: '2020003',
    academicYear: 'third', // Assuming third year or alumni
    dob: '2000-11-10',
    pob: 'Constantine',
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
        
        usersToReturn = initialSampleUsers.map(initialUser => {
          const storedUser = parsedUsers.find(su => su.email === initialUser.email);
          if (storedUser) {
            return {
              ...initialUser,
              ...storedUser,
              startupAffiliation: storedUser.hasOwnProperty('startupAffiliation') ? storedUser.startupAffiliation : initialUser.startupAffiliation,
              startupId: storedUser.hasOwnProperty('startupId') ? storedUser.startupId : initialUser.startupId,
            };
          }
          return initialUser;
        });

        parsedUsers.forEach(storedUser => {
          if (!usersToReturn.find(u => u.email === storedUser.email)) {
            usersToReturn.push(storedUser);
          }
        });
        
        let adminDataModified = false;
        initialSampleUsers.filter(iu => iu.role === UserRole.ADMIN).forEach(initialAdmin => {
            const adminInCurrentData = usersToReturn.find(ca => ca.email === initialAdmin.email);
            if (adminInCurrentData) {
                if (!adminInCurrentData.password && initialAdmin.password) {
                    adminInCurrentData.password = initialAdmin.password;
                    adminDataModified = true;
                }
            } else {
                usersToReturn.push(initialAdmin);
                adminDataModified = true;
            }
        });

        if(adminDataModified) {
            console.warn("Admin user data updated/merged from initial samples.");
            saveUsers(usersToReturn);
        }

      } catch (e) {
        console.error("Failed to parse or merge users from localStorage, re-initializing.", e);
        usersToReturn = [...initialSampleUsers];
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToReturn));
      }
    } else {
      usersToReturn = [...initialSampleUsers];
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToReturn));
    }
  } else {
    usersToReturn = [...initialSampleUsers];
  }

  return JSON.parse(JSON.stringify(usersToReturn.map(u => ({...u, startupAffiliation: u.startupAffiliation || undefined, startupId: u.startupId || undefined }))));
};


export const saveUsers = (updatedUsers: AppUser[]): void => {
  if (typeof window !== 'undefined') {
    const usersToSave = updatedUsers.map(user => ({
      ...user,
      startupAffiliation: user.startupAffiliation || undefined,
      startupId: user.startupId || undefined,
    }));
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersToSave));
    window.dispatchEvent(new CustomEvent('usersUpdated'));
  }
};

export const addUser = (newUserPayload: Omit<AppUser, 'id' | 'createdAt' | 'status'> & { password?: string }): AppUser => {
  const currentUsers = getUsers();
  
  const existingUser = currentUsers.find(user => user.email === newUserPayload.email);
  if (existingUser) {
    console.warn(`User with email ${newUserPayload.email} already exists.`);
    return existingUser;
  }

  const userToAdd: AppUser = {
    ...newUserPayload,
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7), 
    createdAt: new Date().toISOString(),
    status: 'pending_approval', 
    startupAffiliation: newUserPayload.startupAffiliation || undefined,
    startupId: newUserPayload.startupId || undefined,
  };
  const updatedUsers = [...currentUsers, userToAdd];
  saveUsers(updatedUsers);
  return userToAdd;
};
