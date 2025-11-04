
import type { Startup } from '@/types';
import { getUsers, saveUsers } from './users';

const initialSampleStartups: Startup[] = [
  {
    id: 'startup1',
    name: 'GreenTech Solutions',
    founderName: 'Aisha Khadraoui',
    founderEmail: 'aisha.k@example.com',
    description: 'Developing sustainable agricultural technology for arid climates. Our mission is to combat desertification through innovative irrigation and soil enrichment techniques.',
    website: 'https://greentech.example.com',
    photoUrls: ['https://placehold.co/600x400/2ecc71/ffffff?text=GreenTech', 'https://placehold.co/600x400/27ae60/ffffff?text=Solutions'],
    status: 'approved',
    submittedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'startup2',
    name: 'EduInnovate',
    founderName: 'Ahmed Cherif',
    founderEmail: 'ahmed.c@example.com',
    description: 'AI-powered platform for personalized learning paths. We aim to revolutionize education by adapting to each student\'s unique learning style and pace.',
    website: 'https://eduinnovate.example.com',
    photoUrls: ['https://placehold.co/600x400/3498db/ffffff?text=EduInnovate'],
    status: 'pending_approval',
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'startup3',
    name: 'LocalCraft Marketplace',
    founderName: 'Sara Bennani',
    founderEmail: 'sara.b@example.com',
    description: 'Connecting local artisans with a wider market through an e-commerce platform. Empowering local economies and preserving traditional crafts.',
    photoUrls: ['https://placehold.co/600x400/e67e22/ffffff?text=LocalCraft'],
    status: 'pending_approval',
    submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
   {
    id: 'startup4',
    name: 'HealthAI Diagnostics',
    founderName: 'Omar Fares',
    founderEmail: 'omar.f@example.com',
    description: 'Using AI for early detection of common diseases from medical imaging. Our goal is to make healthcare more accessible and proactive.',
    website: 'https://healthai.example.dev',
    photoUrls: ['https://placehold.co/600x400/e74c3c/ffffff?text=HealthAI'],
    status: 'rejected',
    submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const STARTUPS_STORAGE_KEY = 'demoStartups';

export const getStartups = (): Promise<Startup[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const storedStartups = localStorage.getItem(STARTUPS_STORAGE_KEY);
        if (storedStartups) {
          try {
            const startups: Startup[] = JSON.parse(storedStartups);
            resolve(startups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] })));
          } catch (e) {
            console.error("Failed to parse startups from localStorage", e);
            const initialData = initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }));
            localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(initialData));
            resolve(JSON.parse(JSON.stringify(initialData)));
          }
        } else {
          const initialData = initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }));
          localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(initialData));
          resolve(JSON.parse(JSON.stringify(initialData)));
        }
      } else {
        resolve(JSON.parse(JSON.stringify(initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] })))));
      }
    }, 50);
  });
};

export const saveStartups = (updatedStartups: Startup[]): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        const startupsToSave = updatedStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : []}));
        localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(startupsToSave));
        window.dispatchEvent(new CustomEvent('startupsUpdated'));
      }
      console.log("Startups saved (simulated):", updatedStartups);
      resolve();
    }, 50);
  });
};

export const addStartup = async (
  startupData: Pick<Startup, 'name' | 'description' | 'founderName' | 'founderEmail' | 'website' | 'photoUrls'>
): Promise<Startup> => {
  const currentStartups = await getStartups();
  const newStartup: Startup = {
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7),
    name: startupData.name,
    founderName: startupData.founderName,
    founderEmail: startupData.founderEmail,
    description: startupData.description || '',
    website: startupData.website || '',
    photoUrls: startupData.photoUrls || [],
    status: 'pending_approval',
    submittedAt: new Date().toISOString(),
  };
  const updatedStartups = [...currentStartups, newStartup];
  await saveStartups(updatedStartups);

  const users = await getUsers();
  const userIndex = users.findIndex(u => u.email === newStartup.founderEmail);
  if (userIndex !== -1) {
    users[userIndex].startupId = newStartup.id;
    users[userIndex].startupAffiliation = newStartup.name;
    await saveUsers(users);
  }
  
  return newStartup;
};

export const getStartupById = async (id: string): Promise<Startup | undefined> => {
  const startups = await getStartups();
  const startup = startups.find(s => s.id === id);
  if (startup) {
    return {...startup, photoUrls: Array.isArray(startup.photoUrls) ? startup.photoUrls : []};
  }
  return undefined;
};

export const getStartupByName = async (name: string): Promise<Startup | undefined> => {
  const startups = await getStartups();
  const startup = startups.find(s => s.name.toLowerCase() === name.toLowerCase());
   if (startup) {
    return {...startup, photoUrls: Array.isArray(startup.photoUrls) ? startup.photoUrls : []};
  }
  return undefined;
};

export const updateStartup = async (startupId: string, updatedDetails: Partial<Pick<Startup, 'description' | 'website' | 'photoUrls' | 'name'>>): Promise<Startup | undefined> => {
  const startups = await getStartups();
  const startupIndex = startups.findIndex(s => s.id === startupId);
  if (startupIndex === -1) {
    return undefined;
  }
  
  const originalStartup = startups[startupIndex];
  const newPhotoUrls = Array.isArray(updatedDetails.photoUrls) ? updatedDetails.photoUrls : (originalStartup.photoUrls || []);

  startups[startupIndex] = {
    ...originalStartup,
    ...updatedDetails,
    photoUrls: newPhotoUrls,
  };

  if (updatedDetails.name && updatedDetails.name !== originalStartup.name) {
    const users = await getUsers();
    const userIndex = users.findIndex(u => u.startupId === startupId && u.email === originalStartup.founderEmail);
    if (userIndex !== -1) {
        users[userIndex].startupAffiliation = updatedDetails.name;
        await saveUsers(users);
    }
  }

  await saveStartups(startups);
  return startups[startupIndex];
};
