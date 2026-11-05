
import type { AppUser, Startup } from '@/types';
import { UserRole } from '@/types';
import { addNotification } from './notifications'; // Import notification helper
import { collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/config';

const DEFAULT_PASSWORD = "Password123!";

export const getUsers = async (): Promise<AppUser[]> => {
    const usersCollectionRef = collection(firestore, 'users');
    const querySnapshot = await getDocs(usersCollectionRef);
    const users: AppUser[] = [];
    querySnapshot.forEach((doc) => {
        users.push({ id: doc.id, ...doc.data() } as AppUser);
    });
    return users;
};

export const getUserById = async (id: string): Promise<AppUser | undefined> => {
    const docRef = doc(firestore, 'users', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as AppUser : undefined;
}


export const saveUsers = async (updatedUsers: AppUser[]): Promise<void> => {
  // This is inefficient for Firestore. Prefer updating docs individually.
  // This function can be kept for bulk operations if necessary, but with caution.
  console.warn("saveUsers is a potentially inefficient operation. Update documents individually where possible.");
  const batch = [];
  for (const user of updatedUsers) {
    const userRef = doc(firestore, 'users', user.id);
    // Spreading password is a security risk if it ever exists on the object.
    const { password, ...userData } = user;
    batch.push(setDoc(userRef, userData, { merge: true }));
  }
  await Promise.all(batch);
  window.dispatchEvent(new CustomEvent('usersUpdated'));
};

export const findUserByEmail = async (email: string): Promise<AppUser | undefined> => {
    const users = await getUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
};

export const updateUser = async (userId: string, updates: Partial<AppUser>): Promise<void> => {
    const userRef = doc(firestore, 'users', userId);
    await updateDoc(userRef, updates);
    window.dispatchEvent(new CustomEvent('usersUpdated'));
};
