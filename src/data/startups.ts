
import type { Startup } from '@/types';
import { getUsers, saveUsers } from './users'; // To update user's startupId

const initialSampleStartups: Startup[] = [
  {
    id: 'startup1',
    name: 'GreenTech Solutions',
    founderName: 'Aisha Khadraoui',
    founderEmail: 'aisha.k@example.com',
    description: 'Developing sustainable agricultural technology for arid climates.',
    website: 'https://greentech.example.com',
    photoUrls: ['https://picsum.photos/seed/greentech1/600/400', 'https://picsum.photos/seed/greentech2/600/400'],
    status: 'approved',
    submittedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
  },
  {
    id: 'startup2',
    name: 'EduInnovate',
    founderName: 'Ahmed Cherif',
    founderEmail: 'ahmed.c@example.com',
    description: 'AI-powered platform for personalized learning paths.',
    website: 'https://eduinnovate.example.com',
    photoUrls: ['https://picsum.photos/seed/eduinnovate/600/400'],
    status: 'pending_approval',
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
  },
  {
    id: 'startup3',
    name: 'LocalCraft Marketplace',
    founderName: 'Sara Bennani',
    founderEmail: 'sara.b@example.com',
    description: 'Connecting local artisans with a wider market through an e-commerce platform.',
    photoUrls: [],
    status: 'pending_approval',
    submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
  },
   {
    id: 'startup4',
    name: 'HealthAI Diagnostics',
    founderName: 'Omar Fares',
    founderEmail: 'omar.f@example.com',
    description: 'Using AI for early detection of common diseases from medical imaging.',
    website: 'https://healthai.example.dev',
    photoUrls: ['https://picsum.photos/seed/healthai/600/400'],
    status: 'rejected',
    submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
  },
];

const STARTUPS_STORAGE_KEY = 'demoStartups';

export const getStartups = (): Startup[] => {
  if (typeof window !== 'undefined') {
    const storedStartups = localStorage.getItem(STARTUPS_STORAGE_KEY);
    if (storedStartups) {
      try {
        const startups: Startup[] = JSON.parse(storedStartups);
        // Ensure photoUrls is an array
        return startups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }));
      } catch (e) {
        console.error("Failed to parse startups from localStorage", e);
        localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }))));
        return JSON.parse(JSON.stringify(initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }))));
      }
    } else {
      localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }))));
      return JSON.parse(JSON.stringify(initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }))));
    }
  }
  return JSON.parse(JSON.stringify(initialSampleStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : [] }))));
};

export const saveStartups = (updatedStartups: Startup[]): void => {
  if (typeof window !== 'undefined') {
    const startupsToSave = updatedStartups.map(s => ({...s, photoUrls: Array.isArray(s.photoUrls) ? s.photoUrls : []}));
    localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(startupsToSave));
    window.dispatchEvent(new CustomEvent('startupsUpdated'));
  }
  console.log("Startups saved (simulated):", updatedStartups);
};

export const addStartup = (
  startupData: Pick<Startup, 'name' | 'description' | 'founderName' | 'founderEmail' | 'website'>
): Startup => {
  const currentStartups = getStartups();
  const newStartup: Startup = {
    id: String(Date.now()) + Math.random().toString(36).substring(2, 7),
    name: startupData.name,
    founderName: startupData.founderName,
    founderEmail: startupData.founderEmail,
    description: startupData.description || '',
    website: startupData.website || '',
    photoUrls: [],
    status: 'pending_approval',
    submittedAt: new Date().toISOString(),
  };
  const updatedStartups = [...currentStartups, newStartup];
  saveStartups(updatedStartups);

  // Update the user who created this startup with the startupId and affiliation name
  const users = getUsers();
  const userIndex = users.findIndex(u => u.email === newStartup.founderEmail);
  if (userIndex !== -1) {
    users[userIndex].startupId = newStartup.id;
    users[userIndex].startupAffiliation = newStartup.name; // Ensure affiliation name matches
    saveUsers(users);
  }
  
  return newStartup;
};

export const getStartupById = (id: string): Startup | undefined => {
  const startups = getStartups();
  const startup = startups.find(s => s.id === id);
  if (startup) {
    return {...startup, photoUrls: Array.isArray(startup.photoUrls) ? startup.photoUrls : []};
  }
  return undefined;
};

export const getStartupByName = (name: string): Startup | undefined => {
  const startups = getStartups();
  const startup = startups.find(s => s.name.toLowerCase() === name.toLowerCase());
   if (startup) {
    return {...startup, photoUrls: Array.isArray(startup.photoUrls) ? startup.photoUrls : []};
  }
  return undefined;
};

export const updateStartup = (startupId: string, updatedDetails: Partial<Pick<Startup, 'description' | 'website' | 'photoUrls' | 'name'>>): Startup | undefined => {
  const startups = getStartups();
  const startupIndex = startups.findIndex(s => s.id === startupId);
  if (startupIndex === -1) {
    return undefined;
  }
  
  const originalStartup = startups[startupIndex];
  // Ensure photoUrls is always an array
  const newPhotoUrls = Array.isArray(updatedDetails.photoUrls) ? updatedDetails.photoUrls : (originalStartup.photoUrls || []);

  startups[startupIndex] = {
    ...originalStartup,
    ...updatedDetails,
    photoUrls: newPhotoUrls,
  };

  // If name changed, update user affiliation for the founder
  if (updatedDetails.name && updatedDetails.name !== originalStartup.name) {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.startupId === startupId && u.email === originalStartup.founderEmail);
    if (userIndex !== -1) {
        users[userIndex].startupAffiliation = updatedDetails.name;
        saveUsers(users);
    }
  }

  saveStartups(startups);
  return startups[startupIndex];
};
