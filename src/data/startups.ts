
import type { Startup } from '@/types';

const initialSampleStartups: Startup[] = [
  {
    id: 'startup1',
    name: 'GreenTech Solutions',
    founderName: 'Aisha Khadraoui',
    founderEmail: 'aisha.k@example.com',
    description: 'Developing sustainable agricultural technology for arid climates.',
    website: 'https://greentech.example.com',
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
    status: 'pending_approval',
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
  },
  {
    id: 'startup3',
    name: 'LocalCraft Marketplace',
    founderName: 'Sara Bennani',
    founderEmail: 'sara.b@example.com',
    description: 'Connecting local artisans with a wider market through an e-commerce platform.',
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
        return JSON.parse(storedStartups);
      } catch (e) {
        console.error("Failed to parse startups from localStorage", e);
        localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(initialSampleStartups));
        return JSON.parse(JSON.stringify(initialSampleStartups));
      }
    } else {
      localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(initialSampleStartups));
      return JSON.parse(JSON.stringify(initialSampleStartups));
    }
  }
  return JSON.parse(JSON.stringify(initialSampleStartups));
};

export const saveStartups = (updatedStartups: Startup[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STARTUPS_STORAGE_KEY, JSON.stringify(updatedStartups));
    window.dispatchEvent(new CustomEvent('startupsUpdated'));
  }
  console.log("Startups saved (simulated):", updatedStartups);
};
