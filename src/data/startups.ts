
import type { Startup, ChangeLogEntry } from '@/types';
export type { Startup as DeepTechStartup, StartupPriority, StartupStatus } from './deeptech-startups';
export { STARTUPS } from './deeptech-startups';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type StartupCreationData = {
    name: string;
    description: string;
    website?: string;
    photoUrls?: { value: string }[];
    department: string;
    projectType: 'classic' | 'startup';
    studentIds: string[];
    teacherIds: string[];
};

export const getStartups = async (): Promise<Startup[]> => {
    const startupsCollectionRef = collection(firestore, 'startups');
    const querySnapshot = await getDocs(startupsCollectionRef);
    const startups: Startup[] = [];
    querySnapshot.forEach((doc) => {
        startups.push({ id: doc.id, ...doc.data() } as Startup);
    });
    return startups;
};

export const getStartupById = async (id: string): Promise<Startup | undefined> => {
    if (!id) return undefined;
    const docRef = doc(firestore, 'startups', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Startup : undefined;
};

export const getStartupByName = async (name: string): Promise<Startup | undefined> => {
    const startupsRef = collection(firestore, 'startups');
    const q = query(startupsRef, where("name", "==", name));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() } as Startup;
    }
    return undefined;
};

export const addStartup = async (startupData: StartupCreationData): Promise<Startup> => {
    const newStartup = {
        name: startupData.name,
        description: startupData.description,
        website: startupData.website || '',
        photoUrls: (startupData.photoUrls || []).map(p => p.value).filter(Boolean),
        status: 'pending_approval' as const,
        submittedAt: serverTimestamp(),
        studentIds: startupData.studentIds,
        teacherIds: startupData.teacherIds,
        department: startupData.department,
        projectType: startupData.projectType,
        changeLog: [],
    };

    const docRef = await addDocumentNonBlocking(collection(firestore, 'startups'), newStartup);
    return { id: docRef.id, ...newStartup, submittedAt: new Date().toISOString() };
};

export const updateStartup = async (startupId: string, updatedDetails: Partial<Startup>, userId: string): Promise<Startup> => {
    const startupRef = doc(firestore, 'startups', startupId);
    
    const originalDoc = await getDoc(startupRef);
    const originalData = originalDoc.data() as Startup;

    const changeLogEntry: ChangeLogEntry = {
        userId,
        timestamp: new Date().toISOString(),
        changes: {}
    };

    for (const key in updatedDetails) {
        const typedKey = key as keyof Startup;
        if (originalData[typedKey] !== updatedDetails[typedKey]) {
            changeLogEntry.changes[typedKey] = {
                from: originalData[typedKey],
                to: updatedDetails[typedKey]
            };
        }
    }
    
    const newChangeLog = [...(originalData.changeLog || []), changeLogEntry];

    await updateDocumentNonBlocking(startupRef, { ...updatedDetails, changeLog: newChangeLog });

    return { ...originalData, ...updatedDetails, id: startupId, changeLog: newChangeLog };
};

export const saveStartups = async (updatedStartups: Startup[]): Promise<void> => {
  // This is inefficient for Firestore. Prefer updating docs individually.
  // This function can be kept for bulk operations if necessary, but with caution.
  console.warn("saveStartups is a potentially inefficient operation. Update documents individually where possible.");
  const batch = [];
  for (const startup of updatedStartups) {
    const startupRef = doc(firestore, 'startups', startup.id);
    batch.push(updateDoc(startupRef, { ...startup }));
  }
  await Promise.all(batch);
  window.dispatchEvent(new CustomEvent('startupsUpdated'));
};
