
import type { Startup } from '@/types';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/config'; // Direct import for this module is complex, assuming a way to get db instance
import { getUsers, saveUsers } from './users';


// This file is being deprecated for data storage.
// Data will be fetched and managed via Firestore hooks in the components.
// These functions are kept for reference or one-off scripts but are not actively used by the UI anymore.

export const getStartups = (): Promise<Startup[]> => {
  console.warn("getStartups from mock data is deprecated. Data is now fetched from Firestore.");
  return Promise.resolve([]);
};

export const saveStartups = (updatedStartups: Startup[]): Promise<void> => {
  console.warn("saveStartups to mock data is deprecated. Data is now managed in Firestore.");
  return Promise.resolve();
};

type StartupCreationData = {
    name: string;
    description: string;
    website?: string;
    photoUrls?: string[];
    founderName: string;
    founderEmail: string;
};

export const addStartup = async (
  startupData: StartupCreationData
): Promise<Startup> => {
  console.warn("addStartup to mock data is deprecated. Data is now managed in Firestore.");
  // This function would now use addDoc with a collection reference to 'startups'
  const newStartup: Omit<Startup, 'id'> = {
    name: startupData.name,
    description: startupData.description || '',
    website: startupData.website || '',
    photoUrls: startupData.photoUrls || [],
    status: 'pending_approval',
    submittedAt: new Date().toISOString(),
    studentIds: [startupData.founderEmail],
    teacherIds: [],
  };
  // In a real scenario:
  // const docRef = await addDoc(collection(firestore, 'startups'), newStartup);
  // return { id: docRef.id, ...newStartup };
  
  // For now, return a mock object
  return { id: String(Date.now()), ...newStartup };
};

export const getStartupById = async (id: string): Promise<Startup | undefined> => {
    console.warn("getStartupById from mock data is deprecated. Data is now fetched from Firestore.");
    return undefined;
};

export const getStartupByName = async (name: string): Promise<Startup | undefined> => {
    console.warn("getStartupByName from mock data is deprecated. Data is now fetched from Firestore.");
    return undefined;
};

export const updateStartup = async (startupId: string, updatedDetails: Partial<Pick<Startup, 'description' | 'website' | 'photoUrls' | 'name'>>): Promise<Startup | undefined> => {
    console.warn("updateStartup in mock data is deprecated. Data is now managed in Firestore.");
    return undefined;
};
