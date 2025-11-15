
import type { Contract, Offer, AppUser } from '@/types';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, query, where, getDocs } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';


export const getContracts = async (userId: string): Promise<Contract[]> => {
  const contractsRef = collection(firestore, 'contracts');
  const q = query(contractsRef, where('studentId', '==', userId));
  const q2 = query(contractsRef, where('enterpriseId', '==', userId));
  
  const [studentContractsSnap, enterpriseContractsSnap] = await Promise.all([
    getDocs(q),
    getDocs(q2)
  ]);
  
  const contracts: Contract[] = [];
  studentContractsSnap.forEach(doc => contracts.push({ id: doc.id, ...doc.data() } as Contract));
  enterpriseContractsSnap.forEach(doc => contracts.push({ id: doc.id, ...doc.data() } as Contract));
  
  return contracts.sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
};

export const getContractById = async (id: string): Promise<Contract | undefined> => {
    const docRef = doc(firestore, 'contracts', id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Contract : undefined;
};

export const createContractFromOffer = async (offer: Offer, enterprise: AppUser): Promise<Contract> => {
    const now = serverTimestamp();
    const newContractData = {
        studentId: offer.authorId,
        enterpriseId: enterprise.email,
        studentName: offer.authorName,
        enterpriseName: enterprise.startupAffiliation || enterprise.name,
        title: offer.title,
        requestDetails: offer.description,
        price: offer.price,
        status: 'pending_enterprise_fill' as const,
        createdAt: now,
        updatedAt: now,
    };
    const docRef = await addDocumentNonBlocking(collection(firestore, 'contracts'), newContractData);
    return { id: docRef.id, ...newContractData, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
};

export const updateContract = async (id: string, updates: Partial<Omit<Contract, 'id' | 'createdAt'>>): Promise<void> => {
    const docRef = doc(firestore, 'contracts', id);
    const dataToUpdate = { ...updates, updatedAt: serverTimestamp() };
    return updateDocumentNonBlocking(docRef, dataToUpdate);
};

    